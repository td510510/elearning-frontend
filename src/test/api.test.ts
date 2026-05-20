import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getAccessToken, setAccessToken, clearTokens } from '@/services/api';

// Mock axios
vi.mock('axios', () => {
  const mockInstance = {
    interceptors: {
      request: { use: vi.fn() },
      response: { use: vi.fn() },
    },
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  };

  return {
    default: {
      create: vi.fn(() => mockInstance),
    },
    create: vi.fn(() => mockInstance),
  };
});

describe('API Core Functions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('getAccessToken', () => {
    it('should retrieve token from localStorage', () => {
      const testToken = 'test-token-123';
      localStorage.setItem('auth-token', testToken);

      const token = getAccessToken();
      expect(token).toBe(testToken);
    });

    it('should return null if no token exists', () => {
      const token = getAccessToken();
      expect(token).toBeNull();
    });

    it('should handle localStorage errors gracefully', () => {
      const getItemSpy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      const token = getAccessToken();
      expect(token).toBeNull();

      getItemSpy.mockRestore();
    });
  });

  describe('setAccessToken', () => {
    it('should store token in localStorage', () => {
      const testToken = 'new-token-456';
      setAccessToken(testToken);

      const stored = localStorage.getItem('auth-token');
      expect(stored).toBe(testToken);
    });

    it('should overwrite existing token', () => {
      localStorage.setItem('auth-token', 'old-token');
      setAccessToken('new-token');

      const stored = localStorage.getItem('auth-token');
      expect(stored).toBe('new-token');
    });

    it('should handle localStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => { });
      const setItemSpy = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
        throw new Error('Storage full');
      });

      expect(() => setAccessToken('token')).not.toThrow();
      expect(consoleSpy).toHaveBeenCalled();

      setItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });

  describe('clearTokens', () => {
    it('should remove token from localStorage', () => {
      localStorage.setItem('auth-token', 'token-to-remove');
      clearTokens();

      const token = localStorage.getItem('auth-token');
      expect(token).toBeNull();
    });

    it('should not throw if token does not exist', () => {
      expect(() => clearTokens()).not.toThrow();
    });

    it('should handle localStorage errors gracefully', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => { });
      const removeItemSpy = vi.spyOn(window.localStorage, 'removeItem').mockImplementation(() => {
        throw new Error('Storage error');
      });

      expect(() => clearTokens()).not.toThrow();
      expect(consoleSpy).toHaveBeenCalled();

      removeItemSpy.mockRestore();
      consoleSpy.mockRestore();
    });
  });
});
