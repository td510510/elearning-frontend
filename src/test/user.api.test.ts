import { describe, it, expect, beforeEach, vi } from 'vitest';
import { userApi } from '@/services/user.api';
import type { UserProfile } from '@/types';

// Mock the api module
vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  }
}));

import * as apiModule from '@/services/api';

describe('User API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getProfile', () => {
    it('should fetch user profile', async () => {
      const mockProfile: UserProfile = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        avatar: 'https://example.com/avatar.jpg'
      };

      mockApi.api.get.mockResolvedValueOnce({ data: mockProfile });

      const result = await userApi.getProfile();

      expect(result).toEqual({ data: mockProfile });
      expect(mockApi.api.get).toHaveBeenCalledWith('/auth/me');
    });

    it('should handle profile fetch error', async () => {
      mockApi.api.get.mockRejectedValueOnce(new Error('Unauthorized'));

      await expect(userApi.getProfile()).rejects.toThrow('Unauthorized');
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const userData = { name: 'Updated Name', email: 'new@example.com' };
      const mockResponse = { data: { ...userData } };

      mockApi.api.put.mockResolvedValueOnce(mockResponse);

      await userApi.updateProfile(userData);

      expect(mockApi.api.put).toHaveBeenCalledWith('/users/profile', userData);
    });

    it('should handle profile update error', async () => {
      mockApi.api.put.mockRejectedValueOnce(new Error('Email already exists'));

      await expect(
        userApi.updateProfile({ email: 'existing@example.com' })
      ).rejects.toThrow('Email already exists');
    });
  });

  describe('uploadAvatar', () => {
    it('should upload avatar file', async () => {
      const mockFile = new File(['test'], 'avatar.jpg', { type: 'image/jpeg' });
      const mockResponse = { data: { avatar: 'https://example.com/new-avatar.jpg' } };

      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      await userApi.uploadAvatar(mockFile);

      expect(mockApi.api.post).toHaveBeenCalled();
      const callArgs = mockApi.api.post.mock.calls[0];
      expect(callArgs[0]).toBe('/users/avatar');
      expect(callArgs[1] instanceof FormData).toBe(true);
      expect(callArgs[2]).toEqual({
        headers: {
          'Content-Type': 'multipart/form-data',
        }
      });
    });

    it('should handle avatar upload error', async () => {
      const mockFile = new File(['test'], 'avatar.jpg');
      mockApi.api.post.mockRejectedValueOnce(new Error('File too large'));

      await expect(userApi.uploadAvatar(mockFile)).rejects.toThrow('File too large');
    });
  });

  describe('getPurchaseHistory', () => {
    it('should fetch purchase history', async () => {
      const mockHistory = [
        { id: '1', course: 'React Course', price: 99.99, date: '2026-01-01' }
      ];

      mockApi.api.get.mockResolvedValueOnce({ data: mockHistory });

      await userApi.getPurchaseHistory();

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/purchase-history', { params: undefined });
    });

    it('should fetch purchase history with pagination', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await userApi.getPurchaseHistory({ page: 2, per_page: 10 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/purchase-history', {
        params: { page: 2, per_page: 10 }
      });
    });
  });

  describe('getCertificates', () => {
    it('should fetch user certificates', async () => {
      const mockCertificates = [
        { id: '1', course: 'React Basics', issueDate: '2026-01-01' }
      ];

      mockApi.api.get.mockResolvedValueOnce({ data: mockCertificates });

      await userApi.getCertificates();

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/certificates');
    });
  });

  describe('getCertificateById', () => {
    it('should fetch certificate by ID', async () => {
      const mockCertificate = {
        id: '1',
        course: 'React Basics',
        issueDate: '2026-01-01'
      };

      mockApi.api.get.mockResolvedValueOnce({ data: mockCertificate });

      await userApi.getCertificateById('1');

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/certificates/1');
    });

    it('should handle non-existent certificate', async () => {
      mockApi.api.get.mockRejectedValueOnce(new Error('Certificate not found'));

      await expect(userApi.getCertificateById('999')).rejects.toThrow('Certificate not found');
    });
  });

  describe('changePassword', () => {
    it('should change user password', async () => {
      const passwords = {
        currentPassword: 'old-password',
        newPassword: 'new-password'
      };

      mockApi.api.post.mockResolvedValueOnce({ data: { message: 'Password changed' } });

      await userApi.changePassword(passwords);

      expect(mockApi.api.post).toHaveBeenCalledWith('/users/change-password', passwords);
    });

    it('should handle incorrect current password', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Current password is incorrect'));

      await expect(
        userApi.changePassword({
          currentPassword: 'wrong-password',
          newPassword: 'new-password'
        })
      ).rejects.toThrow('Current password is incorrect');
    });
  });

  describe('getSettings', () => {
    it('should fetch user settings', async () => {
      const mockSettings = { theme: 'dark', language: 'en' };

      mockApi.api.get.mockResolvedValueOnce({ data: mockSettings });

      await userApi.getSettings();

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/settings');
    });
  });

  describe('updateSettings', () => {
    it('should update user settings', async () => {
      const settings = { theme: 'light', language: 'vi' };

      mockApi.api.put.mockResolvedValueOnce({ data: settings });

      await userApi.updateSettings(settings);

      expect(mockApi.api.put).toHaveBeenCalledWith('/users/settings', settings);
    });
  });

  describe('getAllUsers', () => {
    it('should fetch all users (admin)', async () => {
      const mockUsers = [
        { id: '1', name: 'User 1', email: 'user1@example.com' },
        { id: '2', name: 'User 2', email: 'user2@example.com' }
      ];

      mockApi.api.get.mockResolvedValueOnce({ data: mockUsers });

      await userApi.getAllUsers();

      expect(mockApi.api.get).toHaveBeenCalledWith('/users', { params: undefined });
    });

    it('should fetch users with pagination', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await userApi.getAllUsers({ page: 1, per_page: 20 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/users', {
        params: { page: 1, per_page: 20 }
      });
    });
  });

  describe('getUserById', () => {
    it('should fetch user by ID (admin)', async () => {
      const mockUser = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com'
      };

      mockApi.api.get.mockResolvedValueOnce({ data: mockUser });

      await userApi.getUserById('1');

      expect(mockApi.api.get).toHaveBeenCalledWith('/users/1');
    });
  });

  describe('deleteUser', () => {
    it('should delete user (admin)', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: { message: 'User deleted' } });

      await userApi.deleteUser('1');

      expect(mockApi.api.delete).toHaveBeenCalledWith('/users/1');
    });
  });

  describe('updateUserStatus', () => {
    it('should update user status (admin)', async () => {
      mockApi.api.patch.mockResolvedValueOnce({ data: { status: 'banned' } });

      await userApi.updateUserStatus('1', 'banned');

      expect(mockApi.api.patch).toHaveBeenCalledWith('/users/1/status', { status: 'banned' });
    });

    it('should handle invalid status', async () => {
      mockApi.api.patch.mockRejectedValueOnce(new Error('Invalid status'));

      await expect(userApi.updateUserStatus('1', 'invalid')).rejects.toThrow('Invalid status');
    });
  });
});
