# API Helper Documentation

## Overview

The API helper is built with **Axios** and includes comprehensive middleware with request/response interceptors for handling authentication, error management, retries, and toast notifications.

**Configured for Laravel Sanctum** - Uses token-based authentication with secure in-memory storage.

## Installation

Axios is already added to `package.json`. Install dependencies:

```bash
npm install
```

## Architecture

### 1. **Core API Module** (`src/services/api.ts`)

The main API configuration with interceptors:

- **Request Interceptor**: Adds authorization tokens, sets retry counters
- **Response Interceptor**: Handles success/error responses, retries failed requests, shows toast notifications
- **HTTP Methods**: `get`, `post`, `put`, `patch`, `delete`

### 2. **Feature-Specific API Services**

Organized by domain:

- `auth.api.ts` - Authentication (login, register, password reset)
- `course.api.ts` - Course management (CRUD, enrollment, progress)
- `user.api.ts` - User operations (profile, certificates, settings)
- `order.api.ts` - Shopping cart and orders
- `admin.api.ts` - Admin operations (dashboard, categories, videos)

## Features

### ✨ Request Interceptor

```typescript
- Automatically adds Bearer token from in-memory auth store (Zustand)
- Configured with `withCredentials: true` for Laravel Sanctum CSRF protection
- Sets up retry mechanism for network failures
- Adds Accept: application/json header for Laravel API responses
```

### ⚙️ Response Interceptor

Handles:

- **401 Unauthorized**: Logs out user and redirects to login (token expired/invalid)
- **403 Forbidden**: Shows permission error
- **404 Not Found**: Shows not found error
- **422 Validation Error**: Shows form validation errors from Laravel
- **500 Server Error**: Shows generic server error
- **Network Errors**: Auto-retries up to 3 times with exponential backoff
- **Timeout**: Shows timeout error (default 10s)

### 🔄 Auto-Retry Logic

Failed network requests are automatically retried:

- Up to 3 attempts
- 1 second delay between attempts
- Exponential backoff: 1s → 2s → 3s

## Usage Examples

### Basic GET Request

```typescript
import { courseApi } from '@/services';

// Get all courses
const courses = await courseApi.getCourses({ page: 1, limit: 10 });
```

### POST Request with Data

```typescript
import { authApi } from '@/services';

// Login
const response = await authApi.login({
  email: 'user@example.com',
  password: 'password123',
});
```

### File Upload

```typescript
import { userApi } from '@/services';

// Upload avatar
const file = fileInputElement.files[0];
const response = await userApi.uploadAvatar(file);
```

### Custom Configuration

```typescript
import { api } from '@/services';

// Use custom headers
const response = await api.get('/protected-route', {
  headers: {
    'Custom-Header': 'value',
  },
});
```

## Environment Configuration

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

Default: `http://localhost:3000/api`

## Error Handling

### Automatic Toast Notifications

Errors are automatically shown as toast notifications from `sonner`:

```typescript
// User sees automatic error messages without extra handling
try {
  await authApi.login(credentials);
} catch (error) {
  // Toast already shown by interceptor
  // Handle specific logic if needed
}
```

### Manual Error Handling

```typescript
try {
  const data = await courseApi.getCourses();
} catch (error) {
  if (error.response?.status === 422) {
    // Handle validation errors
  }
}
```

## Token Management

### Laravel Sanctum Token (In-Memory)

Laravel Sanctum returns a plain token on login that should be stored in memory and used for all authenticated requests.

```typescript
// After successful login
import { useAuthStore } from '@/store/authStore';

const response = await authApi.login({ email, password });
// Laravel Sanctum typically returns: { token: "..." } or { data: { token: "..." } }
useAuthStore.getState().setAccessToken(response.token);

// Token is kept in memory and automatically added to all requests
```

### CSRF Protection

Laravel Sanctum uses cookie-based CSRF protection for SPAs:

- Ensure your app domain matches your API domain (or subdomain)
- Call `/sanctum/csrf-cookie` endpoint before login if needed
- Axios is configured with `withCredentials: true` to send CSRF cookies

### Logout

```typescript
// Logout - revokes token on backend and clears local state
await authApi.logout();
useAuthStore.getState().logout();

// On 401 error, user is automatically logged out and redirected to /login
```

## API Endpoints Reference

### Authentication

```typescript
authApi.login(credentials); // POST /auth/login
authApi.register(userData); // POST /auth/register
authApi.logout(); // POST /auth/logout
authApi.verifyEmail(token); // POST /auth/verify-email
authApi.requestPasswordReset(email); // POST /auth/forgot-password
authApi.resetPassword(token, password); // POST /auth/reset-password
```

### Courses

```typescript
courseApi.getCourses(params); // GET /courses?page=1&limit=10
courseApi.getCourseById(id); // GET /courses/:id
courseApi.createCourse(data); // POST /courses
courseApi.updateCourse(id, data); // PUT /courses/:id
courseApi.deleteCourse(id); // DELETE /courses/:id
courseApi.enrollCourse(id); // POST /courses/:id/enroll
courseApi.getEnrolledCourses(); // GET /courses/enrolled
courseApi.getCourseLectures(id); // GET /courses/:id/lectures
courseApi.getCourseReviews(id, params); // GET /courses/:id/reviews
courseApi.createReview(id, data); // POST /courses/:id/reviews
courseApi.updateProgress(courseId, lectureId); // POST /courses/:id/lectures/:id/progress
```

### Users

```typescript
userApi.getProfile(); // GET /users/profile
userApi.updateProfile(data); // PUT /users/profile
userApi.uploadAvatar(file); // POST /users/avatar (multipart)
userApi.getPurchaseHistory(params); // GET /users/purchase-history
userApi.getCertificates(); // GET /users/certificates
userApi.getCertificateById(id); // GET /users/certificates/:id
userApi.changePassword(passwords); // POST /users/change-password
userApi.getSettings(); // GET /users/settings
userApi.updateSettings(data); // PUT /users/settings
userApi.getAllUsers(params); // GET /users (admin)
userApi.getUserById(id); // GET /users/:id (admin)
userApi.deleteUser(id); // DELETE /users/:id (admin)
userApi.updateUserStatus(id, status); // PATCH /users/:id/status (admin)
```

### Orders

```typescript
orderApi.getCart(); // GET /orders/cart
orderApi.addToCart(courseId); // POST /orders/cart
orderApi.removeFromCart(courseId); // DELETE /orders/cart/:id
orderApi.clearCart(); // DELETE /orders/cart
orderApi.checkout(data); // POST /orders/checkout
orderApi.getOrder(id); // GET /orders/:id
orderApi.getOrders(params); // GET /orders
orderApi.cancelOrder(id); // POST /orders/:id/cancel
orderApi.requestRefund(id, reason); // POST /orders/:id/refund
orderApi.getAllOrders(params); // GET /admin/orders (admin)
orderApi.updateOrderStatus(id, status); // PATCH /admin/orders/:id/status (admin)
```

### Admin

```typescript
adminApi.getDashboardStats(); // GET /admin/dashboard/stats
adminApi.getRevenueData(params); // GET /admin/dashboard/revenue
adminApi.getUserStats(); // GET /admin/dashboard/users
adminApi.getCategories(params); // GET /admin/categories
adminApi.createCategory(data); // POST /admin/categories
adminApi.updateCategory(id, data); // PUT /admin/categories/:id
adminApi.deleteCategory(id); // DELETE /admin/categories/:id
adminApi.getLectures(params); // GET /admin/lectures
adminApi.getLectureById(id); // GET /admin/lectures/:id
adminApi.createLecture(data); // POST /admin/lectures
adminApi.updateLecture(id, data); // PUT /admin/lectures/:id
adminApi.deleteLecture(id); // DELETE /admin/lectures/:id
adminApi.getVideos(params); // GET /admin/videos
adminApi.uploadVideo(file, metadata); // POST /admin/videos/upload (multipart)
adminApi.deleteVideo(id); // DELETE /admin/videos/:id
adminApi.getLogs(params); // GET /admin/logs
adminApi.getSystemSettings(); // GET /admin/settings
adminApi.updateSystemSettings(data); // PUT /admin/settings
```

## Best Practices

### 1. **Use Specific Endpoints**

```typescript
// ✅ Good
import { courseApi } from '@/services';
await courseApi.getCourses();

// ❌ Avoid
import { api } from '@/services';
await api.get('/courses');
```

### 2. **Handle Loading States**

```typescript
const [loading, setLoading] = useState(false);

const fetchCourses = async () => {
  try {
    setLoading(true);
    const data = await courseApi.getCourses();
  } finally {
    setLoading(false);
  }
};
```

### 3. **Type Your Responses**

```typescript
interface Course {
  id: string;
  title: string;
  price: number;
}

const courses = (await courseApi.getCourses()) as Course[];
```

### 4. **Error Boundaries**

```typescript
try {
  await userApi.uploadAvatar(file);
} catch (error) {
  // Toast already shown by interceptor
  // Handle specific business logic
  if (error.response?.status === 422) {
    // Handle validation
  }
}
```

## Customization

### Change API Base URL

Update `VITE_API_BASE_URL` in your `.env` file.

### Modify Timeout

Edit `API_TIMEOUT` in `src/services/api.ts` (currently 10000ms).

### Add Custom Interceptor Logic

Modify the interceptors in `src/services/api.ts`:

```typescript
apiClient.interceptors.request.use((config) => {
  // Add custom logic
  return config;
});
```

### Add New Service Module

Create a new file in `src/services/`:

```typescript
// src/services/payment.api.ts
import { api } from './api';

export const paymentApi = {
  processPayment: (data: any) => api.post('/payments/process', data),
  // ... other endpoints
};
```

Then export it from `src/services/index.ts`.

## Troubleshooting

### Token Not Being Sent

- Ensure access token is set via `useAuthStore.getState().setAccessToken(token)`
- Check that token is returned from Laravel Sanctum login endpoint
- Verify `Authorization: Bearer {token}` header in network requests (DevTools → Network)

### CSRF Token Issues

- Ensure your frontend and backend are on the same domain or proper subdomain
- For local development, set `SANCTUM_STATEFUL_DOMAINS` in Laravel `.env`
- If needed, call `/sanctum/csrf-cookie` before making authenticated requests

### Endless Redirect Loop

- Check that your login endpoint doesn't return 401
- Ensure token is being saved properly after login

### CORS Errors

- Configure CORS on backend
- Check `VITE_API_BASE_URL` environment variable

### Request Timeout

- Increase `API_TIMEOUT` value if needed
- Check network tab in DevTools for slow requests

---

**Last Updated:** December 27, 2025
