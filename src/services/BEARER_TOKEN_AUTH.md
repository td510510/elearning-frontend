# Bearer Token Authentication Guide

## Overview

The API service has been refactored to use **Bearer Token Authentication** with axios. This provides:

- **Automatic token injection** in all authenticated requests
- **Secure token storage** in localStorage
- **Simple token management** for single-token authentication
- **Seamless 401 error handling** with redirect to login

## Key Features

### 1. Token Management

The API service provides utility functions for token management:

```typescript
// Store access token after login
setAccessToken(token: string): void

// Retrieve current access token
getAccessToken(): string | null

// Clear token on logout
clearTokens(): void
```

### 2. Bearer Token Header Injection

All requests automatically include the `Authorization: Bearer <token>` header:

```typescript
// Request interceptor automatically adds:
// Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

### 3. Simple 401 Error Handling

When a 401 Unauthorized response is received:

1. Token is cleared from localStorage
2. User is redirected to login page
3. Toast notification is shown

```typescript
// 401 Response handler
if (response?.status === 401) {
  clearTokens();
  window.location.href = '/login';
  toast.error('Session expired. Please login again.');
}
```

## Usage in Components

### Login Example

```typescript
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/store/authStore';

export const Login = () => {
  const { login } = useAuthStore();

  const handleLogin = async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password });

      // Token is automatically stored by authApi.login()
      // Update Zustand store
      login(response.access_token, false);

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (error) {
      // Error handling
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleLogin(email, password);
      }}
    >
      {/* form fields */}
    </form>
  );
};
```

### Protected API Requests

```typescript
import { api } from '@/services/api';

// All subsequent requests automatically include Bearer token
const response = await api.get<User>('/user/profile');

// No need to manually add Authorization header
// The request interceptor handles it automatically
```

### Logout Example

```typescript
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/store/authStore';

export const handleLogout = async () => {
  const { logout } = useAuthStore();

  try {
    await authApi.logout();
  } finally {
    // Clear token and update store
    logout();
    // Redirect to login
    navigate('/login');
  }
};
```

## API Service Methods

### GET Request

```typescript
const user = await api.get<User>('/user/profile');
```

### POST Request

```typescript
const result = await api.post<Response>('/order/create', {
  courseId: 123,
  quantity: 1,
});
```

### PUT Request

```typescript
const updated = await api.put<User>('/user/profile', {
  fullName: 'New Name',
});
```

### PATCH Request

```typescript
const patched = await api.patch<User>('/user/email', {
  email: 'new@email.com',
});
```

### DELETE Request

```typescript
await api.delete('/course/123');
```

## Configuration

### Environment Variables

```env
# .env or .env.local
VITE_API_BASE_URL=http://localhost:3000/api
```

### Timeout Configuration

Default request timeout: **10 seconds** (10000ms)

To change:

```typescript
// In src/services/api.ts
const API_TIMEOUT = 10000; // Change this value
```

## Error Handling

The response interceptor handles various HTTP status codes:

| Status        | Action                                                 |
| ------------- | ------------------------------------------------------ |
| 401           | Attempt token refresh, redirect to login if failed     |
| 403           | Show permission error toast                            |
| 404           | Show resource not found toast                          |
| 422           | Show validation error toast                            |
| 500           | Show server error toast                                |
| Timeout       | Show timeout error, retry up to 3 times                |
| Network Error | Automatic retry up to 3 times with exponential backoff |

## Response Format

API responses should follow this format:

```typescript
{
  "success": true,
  "data": { /* actual data */ },
  "message": "Success message",
  "statusCode": 200
}
```

The `api` helper methods automatically extract the `data` field:

```typescript
// Full response
const fullResponse = await apiClient.get('/endpoint');
// { success: true, data: {...}, message: "...", statusCode: 200 }

// Using helper - returns only data
const data = await api.get('/endpoint');
// {...} (just the data field)
```

## Token Storage

Tokens are stored in localStorage with this key:

- `auth-token` - Access token for API requests

## Security Considerations

1. **HTTPS Only**: Always use HTTPS in production
2. **Token Expiry**: Set appropriate token expiry times on backend
3. **Token Security**:
   - Consider using httpOnly cookies in production for enhanced security
   - Store sensitive data securely

## Migration from Sanctum SPA

If migrating from Laravel Sanctum SPA authentication:

### Before (CSRF-based)

```typescript
// No manual token management needed
// Relied on httpOnly session cookies
```

### After (Bearer Token)

```typescript
// Login stores token automatically
const response = await authApi.login({ email, password });

// Logout clears token
await authApi.logout();

// 401 responses redirect to login
```

## Troubleshooting

### Tokens not persisting after page refresh

Check that localStorage is not blocked:

```typescript
// Test localStorage access
try {
  localStorage.setItem('test', 'value');
  localStorage.removeItem('test');
} catch (e) {
  console.error('localStorage not available');
}
```

### 401 errors not triggering refresh

Ensure your API returns proper 401 responses and has `/auth/refresh` endpoint implemented.

### Bearer token not being sent

Check browser DevTools > Network tab for Authorization header in requests.

## Related Files

- [api.ts](./api.ts) - Core API configuration and interceptors
- [auth.api.ts](./auth.api.ts) - Authentication API endpoints
- [authStore.ts](../store/authStore.ts) - Zustand auth state management
