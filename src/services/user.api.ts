import { api } from './api';
import type { UserProfile } from '@/types';

// User API endpoints
export const userApi = {
  /**
   * Get current user profile from auth/me endpoint
   */
  getProfile: (): Promise<{ data: UserProfile }> => api.get('/auth/me'),

  /**
   * Update user profile
   */
  updateProfile: (userData: any) => api.put('/users/profile', userData),

  /**
   * Upload profile picture
   */
  uploadAvatar: (file: File) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  /**
   * Get user purchase history
   */
  getPurchaseHistory: (params?: any) =>
    api.get('/users/purchase-history', { params }),

  /**
   * Get user certificates
   */
  getCertificates: () => api.get('/users/certificates'),

  /**
   * Get certificate by ID
   */
  getCertificateById: (certificateId: string) =>
    api.get(`/users/certificates/${certificateId}`),

  /**
   * Change password
   */
  changePassword: (passwords: {
    currentPassword: string;
    newPassword: string;
  }) => api.post('/users/change-password', passwords),

  /**
   * Get user settings
   */
  getSettings: () => api.get('/users/settings'),

  /**
   * Update user settings
   */
  updateSettings: (settings: any) => api.put('/users/settings', settings),

  /**
   * Get all users (admin only)
   */
  getAllUsers: (params?: any) => api.get('/users', { params }),

  /**
   * Get user by ID (admin only)
   */
  getUserById: (userId: string) => api.get(`/users/${userId}`),

  /**
   * Delete user (admin only)
   */
  deleteUser: (userId: string) => api.delete(`/users/${userId}`),

  /**
   * Ban/unban user (admin only)
   */
  updateUserStatus: (userId: string, status: string) =>
    api.patch(`/users/${userId}/status`, { status }),
};
