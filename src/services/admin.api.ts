import { api } from './api';

// Admin API endpoints
export const adminApi = {
  /**
   * Get dashboard statistics
   */
  getDashboardStats: () => api.get('/admin/dashboard/stats'),

  /**
   * Get revenue data
   */
  getRevenueData: (params?: Record<string, string | number | boolean>) =>
    api.get('/admin/dashboard/revenue', { params }),

  /**
   * Get user statistics
   */
  getUserStats: () => api.get('/admin/dashboard/users'),

  /**
   * Get category management data
   */
  getCategories: (params?: Record<string, string | number | boolean>) => api.get('/admin/categories', { params }),

  /**
   * Create category
   */
  createCategory: (categoryData: Record<string, unknown>) =>
    api.post('/admin/categories', categoryData),

  /**
   * Update category
   */
  updateCategory: (categoryId: string, categoryData: Record<string, unknown>) =>
    api.put(`/admin/categories/${categoryId}`, categoryData),

  /**
   * Delete category
   */
  deleteCategory: (categoryId: string) =>
    api.delete(`/admin/categories/${categoryId}`),

  /**
   * Get all lectures
   */
  getLectures: (params?: Record<string, string | number | boolean>) => api.get('/admin/lectures', { params }),

  /**
   * Get lecture by ID
   */
  getLectureById: (lectureId: string) =>
    api.get(`/admin/lectures/${lectureId}`),

  /**
   * Create lecture
   */
  createLecture: (lectureData: Record<string, unknown>) =>
    api.post('/admin/lectures', lectureData),

  /**
   * Update lecture
   */
  updateLecture: (lectureId: string, lectureData: Record<string, unknown>) =>
    api.put(`/admin/lectures/${lectureId}`, lectureData),

  /**
   * Delete lecture
   */
  deleteLecture: (lectureId: string) =>
    api.delete(`/admin/lectures/${lectureId}`),

  /**
   * Get all videos
   */
  getVideos: (params?: Record<string, string | number | boolean>) => api.get('/admin/videos', { params }),

  /**
   * Upload video
   */
  uploadVideo: (file: File, metadata?: Record<string, unknown>) => {
    const formData = new FormData();
    formData.append('video', file);
    if (metadata) {
      formData.append('metadata', JSON.stringify(metadata));
    }
    return api.post('/admin/videos/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Delete video
   */
  deleteVideo: (videoId: string) =>
    api.delete(`/admin/videos/${videoId}`),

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
