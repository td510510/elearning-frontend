import { describe, it, expect, beforeEach, vi } from 'vitest';
import { authApi } from '@/services/auth.api';
import * as apiModule from '@/services/api';

// Mock the api module
vi.mock('@/services/api', () => ({
  api: {
    post: vi.fn(),
  },
  setAccessToken: vi.fn(),
  clearTokens: vi.fn(),
}));

describe('Auth API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('login', () => {
    it('should send login credentials and return response', async () => {
      const mockResponse = {
        data: {
          token: 'jwt-token-123',
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User'
          },
          message: 'Login successful'
        }
      };

      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.login({
        email: 'test@example.com',
        password: 'password123'
      });

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password123'
      });
      expect(apiModule.setAccessToken).toHaveBeenCalledWith('jwt-token-123');
    });

    it('should handle login error', async () => {
      const mockError = new Error('Invalid credentials');
      mockApi.api.post.mockRejectedValueOnce(mockError);

      await expect(
        authApi.login({
          email: 'test@example.com',
          password: 'wrong-password'
        })
      ).rejects.toThrow('Invalid credentials');
    });

    it('should handle missing token in response', async () => {
      const mockResponse = {
        data: {
          message: 'Login failed'
        }
      };

      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.login({
        email: 'test@example.com',
        password: 'password123'
      });

      expect(result).toEqual(mockResponse);
      expect(apiModule.setAccessToken).not.toHaveBeenCalled();
    });
  });

  describe('register', () => {
    it('should send registration data', async () => {
      const mockResponse = { data: { message: 'Registration successful' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.register({
        email: 'newuser@example.com',
        password: 'password123',
        fullName: 'New User',
        confirmPassword: 'password123'
      });

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.post).toHaveBeenCalledWith('/auth/register', {
        email: 'newuser@example.com',
        name: 'New User',
        password: 'password123',
        password_confirmation: 'password123'
      });
    });

    it('should handle registration error', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Email already exists'));

      await expect(
        authApi.register({
          email: 'existing@example.com',
          password: 'password123',
          fullName: 'User',
          confirmPassword: 'password123'
        })
      ).rejects.toThrow('Email already exists');
    });
  });

  describe('logout', () => {
    it('should call logout endpoint and clear tokens', async () => {
      mockApi.api.post.mockResolvedValueOnce({ data: { message: 'Logout successful' } });

      await authApi.logout();

      expect(mockApi.api.post).toHaveBeenCalledWith('/logout', {});
      expect(apiModule.clearTokens).toHaveBeenCalled();
    });

    it('should clear tokens even if logout endpoint fails', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Network error'));

      await expect(authApi.logout()).rejects.toThrow();
      expect(apiModule.clearTokens).toHaveBeenCalled();
    });
  });

  describe('verifyEmail', () => {
    it('should send verification token', async () => {
      const mockResponse = { data: { message: 'Email verified' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.verifyEmail('verify-token-123');

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.post).toHaveBeenCalledWith('/auth/verify-email', {
        token: 'verify-token-123'
      });
    });

    it('should handle invalid verification token', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Invalid token'));

      await expect(authApi.verifyEmail('invalid-token')).rejects.toThrow('Invalid token');
    });
  });

  describe('requestPasswordReset', () => {
    it('should send password reset request', async () => {
      const mockResponse = { data: { message: 'Reset email sent' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.requestPasswordReset('test@example.com');

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.post).toHaveBeenCalledWith('/auth/forgot-password', {
        email: 'test@example.com'
      });
    });

    it('should handle non-existent email', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Email not found'));

      await expect(
        authApi.requestPasswordReset('nonexistent@example.com')
      ).rejects.toThrow('Email not found');
    });
  });

  describe('resetPassword', () => {
    it('should reset password with token', async () => {
      const mockResponse = { data: { message: 'Password reset successful' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await authApi.resetPassword('reset-token-123', 'newpassword123');

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.post).toHaveBeenCalledWith('/auth/reset-password', {
        token: 'reset-token-123',
        newPassword: 'newpassword123'
      });
    });

    it('should handle expired reset token', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Token expired'));

      await expect(
        authApi.resetPassword('expired-token', 'newpassword')
      ).rejects.toThrow('Token expired');
    });
  });
});
