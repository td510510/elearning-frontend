import { api } from './api';

// ==================== DASHBOARD ====================
export const dashboardApi = {
  /**
   * Get dashboard statistics
   */
  getStatistics: () => api.get('/admin/dashboard/statistics'),

  /**
   * Get course popularity
   */
  getCoursePopularity: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/course-popularity', { params }),

  /**
   * Get revenue trend
   */
  getRevenueTrend: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/revenue-trend', { params }),

  /**
   * Get user growth
   */
  getUserGrowth: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/user-growth', { params }),

  /**
   * Get category distribution
   */
  getCategoryDistribution: () => api.get('/admin/dashboard/category-distribution'),

  /**
   * Get recent orders
   */
  getRecentOrders: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/recent-orders', { params }),

  /**
   * Get top students
   */
  getTopStudents: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/top-students', { params }),

  /**
   * Get comprehensive analytics
   */
  getAnalytics: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/analytics', { params }),

  /**
   * Get KPI metrics
   */
  getKPIMetrics: () => api.get('/admin/dashboard/kpi-metrics'),

  /**
   * Get learner progress analytics
   */
  getLearnerProgress: () => api.get('/admin/dashboard/learner-progress'),

  /**
   * Get cohort analysis
   */
  getCohortAnalysis: () => api.get('/admin/dashboard/cohort-analysis'),

  /**
   * Get comparison analytics
   */
  getComparisonAnalytics: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/comparison', { params }),

  /**
   * Get segment analytics
   */
  getSegmentAnalytics: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/segment', { params }),
};

// ==================== CATEGORIES ====================
export const categoryApi = {
  /**
   * Get all categories with pagination
   */
  getCategories: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/categories', { params }),

  /**
   * Get category by ID
   */
  getCategoryById: (categoryId: string | number) =>
    api.get(`/admin/categories/${categoryId}`),

  /**
   * Create category
   */
  createCategory: (categoryData: Record<string, unknown>) =>
    api.post('/admin/categories', categoryData),

  /**
   * Update category
   */
  updateCategory: (categoryId: string | number, categoryData: Record<string, unknown>) =>
    api.put(`/admin/categories/${categoryId}`, categoryData),

  /**
   * Delete category
   */
  deleteCategory: (categoryId: string | number) =>
    api.delete(`/admin/categories/${categoryId}`),
};

// ==================== USERS ====================
export const userApi = {
  /**
   * Get all users with pagination
   */
  getUsers: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/users', { params }),

  /**
   * Get user by ID
   */
  getUserById: (userId: string | number) =>
    api.get(`/admin/users/${userId}`),

  /**
   * Update user
   */
  updateUser: (userId: string | number, userData: Record<string, unknown>) =>
    api.put(`/admin/users/${userId}`, userData),

  /**
   * Ban/unban user
   */
  updateUserStatus: (userId: string | number, status: 'ACTIVE' | 'BANNED') =>
    api.put(`/admin/users/${userId}/status`, { status }),

  /**
   * Delete user
   */
  deleteUser: (userId: string | number) =>
    api.delete(`/admin/users/${userId}`),
};

// ==================== LESSONS ====================
export const lessonApi = {
  /**
   * Get all lessons with pagination
   */
  getLessons: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/lessons', { params }),

  /**
   * Get lesson by ID
   */
  getLessonById: (lessonId: string | number) =>
    api.get(`/admin/lessons/${lessonId}`),

  /**
   * Create lesson
   */
  createLesson: (lessonData: Record<string, unknown>) =>
    api.post('/admin/lessons', lessonData),

  /**
   * Update lesson
   */
  updateLesson: (lessonId: string | number, lessonData: Record<string, unknown>) =>
    api.put(`/admin/lessons/${lessonId}`, lessonData),

  /**
   * Delete lesson
   */
  deleteLesson: (lessonId: string | number) =>
    api.delete(`/admin/lessons/${lessonId}`),
};

// ==================== COURSES ====================
export const courseAdminApi = {
  /**
   * Get all courses (admin view - includes inactive)
   */
  getCourses: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/courses', { params }),

  /**
   * Create course
   */
  createCourse: (courseData: Record<string, unknown>) =>
    api.post('/admin/courses', courseData),

  /**
   * Update course
   */
  updateCourse: (courseId: string | number, courseData: Record<string, unknown>) =>
    api.put(`/admin/courses/${courseId}`, courseData),

  /**
   * Delete course
   */
  deleteCourse: (courseId: string | number) =>
    api.delete(`/admin/courses/${courseId}`),
};

// ==================== ORDERS ====================
export const orderAdminApi = {
  /**
   * Get all orders (admin view)
   */
  getOrders: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/orders', { params }),

  /**
   * Get order by ID
   */
  getOrderById: (orderId: string | number) =>
    api.get(`/admin/orders/${orderId}`),

  /**
   * Update order status
   */
  updateOrderStatus: (orderId: string | number, status: 'PENDING' | 'PAID' | 'CANCELLED') =>
    api.put(`/admin/orders/${orderId}/status`, { status }),
};

// ==================== Legacy exports for backward compatibility ====================
export const adminApi = {
  // Dashboard
  getDashboardStats: () => dashboardApi.getStatistics(),
  getRevenueData: (params?: Record<string, string | number | boolean>) =>
    dashboardApi.getRevenueTrend(params),
  getUserStats: () => dashboardApi.getStatistics(),

  // Categories
  getCategories: (params?: Record<string, string | number | boolean>) =>
    categoryApi.getCategories(params),
  createCategory: (data: Record<string, unknown>) =>
    categoryApi.createCategory(data),
  updateCategory: (id: string, data: Record<string, unknown>) =>
    categoryApi.updateCategory(id, data),
  deleteCategory: (id: string) => categoryApi.deleteCategory(id),

  // Lectures
  getLectures: (params?: Record<string, string | number | boolean>) =>
    lessonApi.getLessons(params),
  getLectureById: (id: string) => lessonApi.getLessonById(id),
  createLecture: (data: Record<string, unknown>) => lessonApi.createLesson(data),
  updateLecture: (id: string, data: Record<string, unknown>) =>
    lessonApi.updateLesson(id, data),
  deleteLecture: (id: string) => lessonApi.deleteLesson(id),

  /**
   * Get system logs
   */
  getLogs: (params?: Record<string, string | number | boolean>) => api.get('/admin/logs', { params }),

  /**
   * Get system settings
   */
  getSystemSettings: () => api.get('/admin/settings'),

  /**
   * Update system settings
   */
  updateSystemSettings: (settings: Record<string, unknown>) =>
    api.put('/admin/settings', settings),
};
