import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore, type User } from '@/store/authStore';

describe('authStore', () => {
  beforeEach(() => {
    // Clear the store and localStorage before each test
    localStorage.clear();
    useAuthStore.setState({
      isLoggedIn: false,
      isAdmin: false,
      accessToken: null,
      user: null,
    });
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const store = useAuthStore.getState();
      expect(store.isLoggedIn).toBe(false);
      expect(store.isAdmin).toBe(false);
      expect(store.accessToken).toBeNull();
      expect(store.user).toBeNull();
    });
  });

  describe('login', () => {
    it('should set user as logged in when calling login', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      useAuthStore.getState().login({
        token: 'test-token',
        asAdmin: false,
        user: testUser
      });

      const state = useAuthStore.getState();
      expect(state.isLoggedIn).toBe(true);
      expect(state.isAdmin).toBe(false);
      expect(state.user).toEqual(testUser);
      expect(state.accessToken).toBe('test-token');
    });

    it('should set admin flag when logging in as admin', () => {
      const adminUser: User = {
        name: 'Admin User',
        email: 'admin@example.com',
        role: 'admin'
      };

      useAuthStore.getState().login({
        token: 'admin-token',
        asAdmin: true,
        user: adminUser
      });

      const state = useAuthStore.getState();
      expect(state.isLoggedIn).toBe(true);
      expect(state.isAdmin).toBe(true);
      expect(state.user).toEqual(adminUser);
    });

    it('should handle login without token', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      useAuthStore.getState().login({
        asAdmin: false,
        user: testUser
      });

      const state = useAuthStore.getState();
      expect(state.isLoggedIn).toBe(true);
      expect(state.user).toEqual(testUser);
      expect(state.accessToken).toBeNull();
    });

    it('should handle login without user', () => {
      useAuthStore.getState().login({
        token: 'test-token',
        asAdmin: false
      });

      const state = useAuthStore.getState();
      expect(state.isLoggedIn).toBe(true);
      expect(state.user).toBeNull();
      expect(state.accessToken).toBe('test-token');
    });

    it('should persist login state to localStorage', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      useAuthStore.getState().login({
        token: 'test-token',
        asAdmin: false,
        user: testUser
      });

      const stored = localStorage.getItem('auth-state');
      expect(stored).toBeDefined();
      const parsed = JSON.parse(stored!);
      expect(parsed.isLoggedIn).toBe(true);
      expect(parsed.user).toEqual(testUser);
    });
  });

  describe('logout', () => {
    it('should clear auth state when logging out', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      // First login
      useAuthStore.getState().login({
        token: 'test-token',
        asAdmin: false,
        user: testUser
      });

      // Then logout
      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.isLoggedIn).toBe(false);
      expect(state.isAdmin).toBe(false);
      expect(state.user).toBeNull();
      expect(state.accessToken).toBeNull();
    });

    it('should clear logout state from localStorage', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      // Login first
      useAuthStore.getState().login({
        token: 'test-token',
        asAdmin: false,
        user: testUser
      });

      // Then logout
      useAuthStore.getState().logout();

      const stored = localStorage.getItem('auth-state');
      if (stored) {
        const parsed = JSON.parse(stored);
        expect(parsed.isLoggedIn).toBe(false);
        expect(parsed.user).toBeNull();
      }
    });
  });

  describe('setAccessToken', () => {
    it('should set access token', () => {
      useAuthStore.getState().setAccessToken('new-token');
      expect(useAuthStore.getState().accessToken).toBe('new-token');
    });

    it('should clear access token', () => {
      useAuthStore.getState().setAccessToken('token');
      useAuthStore.getState().setAccessToken(null);
      expect(useAuthStore.getState().accessToken).toBeNull();
    });
  });

  describe('setUser', () => {
    it('should set user', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      useAuthStore.getState().setUser(testUser);
      expect(useAuthStore.getState().user).toEqual(testUser);
    });

    it('should clear user', () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      useAuthStore.getState().setUser(testUser);
      useAuthStore.getState().setUser(null);
      expect(useAuthStore.getState().user).toBeNull();
    });
  });

  describe('persistence', () => {
    it('should load persisted state on initialization', async () => {
      const testUser: User = {
        name: 'John Doe',
        email: 'john@example.com',
        role: 'user'
      };

      // Save state to localStorage
      localStorage.setItem('auth-state', JSON.stringify({
        isLoggedIn: true,
        isAdmin: false,
        user: testUser
      }));

      vi.resetModules();
      const { useAuthStore: freshStore } = await import('@/store/authStore');
      const newStore = freshStore.getState();
      expect(newStore.isLoggedIn).toBe(true);
      expect(newStore.user).toEqual(testUser);
    });

    it('should handle invalid localStorage data gracefully', async () => {
      localStorage.setItem('auth-state', 'invalid-json');

      vi.resetModules();
      const { useAuthStore: freshStore } = await import('@/store/authStore');
      const state = freshStore.getState();
      expect(state.isLoggedIn).toBe(false);
      expect(state.user).toBeNull();
    });
  });
});
