import { api, setAccessToken, clearTokens } from './api';

interface LoginResponse {
  token: string;
  data: { [key: string]: string | number | null };
  message?: string;
  [key: string]: string | number | null | { [key: string]: string | number | null } | undefined;
}

// Auth API endpoints
export const authApi = {
  /**
   * User login with bearer token authentication
   * Stores access token for subsequent authenticated requests
   * @param credentials - Email and password
   */
  login: async (credentials: { email: string; password: string }): Promise<LoginResponse & { data: { [key: string]: string | null | number }; message?: string }> => {
    const response = await api.post<LoginResponse>('/auth/login', credentials);

    // Extract token from response and store it
    if (response?.data?.token) {
      setAccessToken(String(response.data.token));
    }

    return response;
  },

  /**
   * User registration
   * @param userData - User registration data
   */
  register: (userData: {
    email: string;
    password: string;
    fullName: string;
    confirmPassword: string;
  }) => api.post('/auth/register', {
    email: userData.email,
    name: userData.fullName,
    password: userData.password,
    password_confirmation: userData.confirmPassword,
  }),

  /**
   * Logout user (clears tokens)
   */
  logout: async () => {
    try {
      await api.post('/logout', {});
    } finally {
      clearTokens();
    }
  },

  /**
   * Verify email
   * @param token - Verification token
   */
  verifyEmail: (token: string) =>
    api.post('/auth/verify-email', { token }),

  /**
   * Request password reset
   * @param email - User email
   */
  requestPasswordReset: (email: string) =>
    api.post('/auth/forgot-password', { email }),

  /**
   * Reset password
   * @param token - Reset token
   * @param newPassword - New password
   */
  resetPassword: (token: string, newPassword: string) =>
    api.post('/auth/reset-password', { token, newPassword }),

  /**
   * Get user's course progress and certificates
   */
  getCourseProgress: () =>
    api.get('/auth/course-progress'),
};
