import axios, {
  type AxiosInstance,
  AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
  type AxiosRequestConfig,
} from 'axios';
import { toast } from 'sonner';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
const API_TIMEOUT = 10000; // 10 seconds
const TOKEN_STORAGE_KEY = 'auth-token';

// Request Interceptor Types
interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  retry?: number;
}

// Response Types
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  statusCode?: number;
}

interface ApiError extends AxiosError {
  config: CustomAxiosRequestConfig;
}

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// ==================== TOKEN MANAGEMENT ====================

/**
 * Get access token from localStorage
 */
export const getAccessToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

/**
 * Set access token in localStorage
 */
export const setAccessToken = (token: string): void => {
  try {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } catch (error) {
    console.warn('Failed to store access token:', error);
  }
};

/**
 * Clear authentication token
 */
export const clearTokens = (): void => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  } catch (error) {
    console.warn('Failed to clear token:', error);
  }
};

// ==================== REQUEST INTERCEPTOR ====================
apiClient.interceptors.request.use(
  (config: CustomAxiosRequestConfig) => {
    // Add bearer token to Authorization header if available
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Set retry count
    if (!config.retry) {
      config.retry = 0;
    }

    return config;
  },
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ==================== RESPONSE INTERCEPTOR ====================
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // Success response handler
    return response;
  },
  async (error: ApiError) => {
    const { config, response, code } = error as AxiosError & {
      config: CustomAxiosRequestConfig;
    };

    // Handle timeout
    if (code === 'ECONNABORTED') {
      toast.error('Request timeout. Please try again.');
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized - redirect to login
    if (response?.status === 401) {
      clearTokens();
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
      return Promise.reject(error);
    }

    if (response?.status === 403) {
      // Forbidden - user doesn't have permission
      toast.error('You do not have permission to access this resource.');
      return Promise.reject(error);
    }

    if (response?.status === 404) {
      // Not Found
      toast.error('Resource not found.');
      return Promise.reject(error);
    }

    if (response?.status === 422) {
      // Validation error
      const errorData = response?.data as ApiResponse<unknown> | undefined;
      const validationMessage =
        errorData?.message || 'Validation error. Please check your input.';
      toast.error(validationMessage);
      return Promise.reject(error);
    }

    if (response?.status === 500) {
      // Server error
      toast.error('Server error. Please try again later.');
      return Promise.reject(error);
    }

    // Retry logic for network errors
    if (!response && config && (config.retry ?? 0) < 3) {
      config.retry = (config.retry ?? 0) + 1;
      await new Promise((resolve) => setTimeout(resolve, 1000 * (config.retry ?? 1)));
      return apiClient(config);
    }

    // Generic error message
    const errorMessage =
      (response?.data as ApiResponse<unknown>)?.message ||
      (error as AxiosError).message ||
      'An error occurred. Please try again.';
    toast.error(errorMessage);

    return Promise.reject(error);
  }
);

// ==================== API HELPER METHODS ====================

/**
 * GET request
 */
const get = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiClient.get<ApiResponse<T>>(url, config);
  return response.data.data as T;
};

/**
 * POST request
 */
const post = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiClient.post<ApiResponse<T>>(url, data, config);
  return response.data.data as T;
};

/**
 * PUT request
 */
const put = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiClient.put<ApiResponse<T>>(url, data, config);
  return response.data.data as T;
};

/**
 * PATCH request
 */
const patch = async <T = unknown>(
  url: string,
  data?: unknown,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiClient.patch<ApiResponse<T>>(url, data, config);
  return response.data.data as T;
};

/**
 * DELETE request
 */
const del = async <T = unknown>(
  url: string,
  config?: AxiosRequestConfig
): Promise<T> => {
  const response = await apiClient.delete<ApiResponse<T>>(url, config);
  return response.data.data as T;
};

export { apiClient, API_BASE_URL };
export const api = { get, post, put, patch, delete: del };
