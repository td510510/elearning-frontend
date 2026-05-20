import { describe, it, expect, beforeEach } from 'vitest';
import { useUserStore } from '@/store/userStore';

describe('userStore', () => {
  beforeEach(() => {
    // Reset to initial state
    useUserStore.setState({ name: null });
  });

  describe('initial state', () => {
    it('should have null name on initialization', () => {
      const store = useUserStore.getState();
      expect(store.name).toBeNull();
    });
  });

  describe('setName', () => {
    it('should set user name', () => {
      const store = useUserStore.getState();
      store.setName('John Doe');

      const state = useUserStore.getState();
      expect(state.name).toBe('John Doe');
    });

    it('should update existing name', () => {
      const store = useUserStore.getState();
      store.setName('John Doe');
      store.setName('Jane Doe');

      const state = useUserStore.getState();
      expect(state.name).toBe('Jane Doe');
    });

    it('should handle empty string', () => {
      const store = useUserStore.getState();
      store.setName('');

      const state = useUserStore.getState();
      expect(state.name).toBe('');
    });

    it('should handle special characters in name', () => {
      const specialName = "O'Connor-Smith";
      const store = useUserStore.getState();
      store.setName(specialName);

      const state = useUserStore.getState();
      expect(state.name).toBe(specialName);
    });

    it('should handle unicode characters', () => {
      const unicodeName = '李明 (Li Ming)';
      const store = useUserStore.getState();
      store.setName(unicodeName);

      const state = useUserStore.getState();
      expect(state.name).toBe(unicodeName);
    });

    it('should handle whitespace', () => {
      const store = useUserStore.getState();
      store.setName('  John Doe  ');

      const state = useUserStore.getState();
      expect(state.name).toBe('  John Doe  ');
    });

    it('should clear name with null', () => {
      const store = useUserStore.getState();
      store.setName('John Doe');
      store.setName(null);

      const state = useUserStore.getState();
      expect(state.name).toBeNull();
    });

    it('should handle very long names', () => {
      const longName = 'A'.repeat(255);
      const store = useUserStore.getState();
      store.setName(longName);

      const state = useUserStore.getState();
      expect(state.name).toBe(longName);
    });

    it('should preserve name type as string', () => {
      const store = useUserStore.getState();
      store.setName('Test User');

      const state = useUserStore.getState();
      expect(typeof state.name).toBe('string');
    });

    it('should preserve null type as null', () => {
      const store = useUserStore.getState();
      store.setName(null);

      const state = useUserStore.getState();
      expect(state.name).toBeNull();
    });
  });

  describe('state subscriptions', () => {
    it('should notify subscribers on name change', () => {
      const callback = vi.fn();
      const unsubscribe = useUserStore.subscribe((state) => callback(state.name));

      const store = useUserStore.getState();
      store.setName('John Doe');

      expect(callback).toHaveBeenCalledWith('John Doe');
      unsubscribe();
    });

    it('should allow multiple subscribers', () => {
      const callback1 = vi.fn();
      const callback2 = vi.fn();

      const unsub1 = useUserStore.subscribe((state) => callback1(state.name));
      const unsub2 = useUserStore.subscribe((state) => callback2(state.name));

      const store = useUserStore.getState();
      store.setName('John Doe');

      expect(callback1).toHaveBeenCalledWith('John Doe');
      expect(callback2).toHaveBeenCalledWith('John Doe');

      unsub1();
      unsub2();
    });
  });

  describe('integration scenarios', () => {
    it('should maintain state across multiple operations', () => {
      const store = useUserStore.getState();

      store.setName('John Doe');
      let state = useUserStore.getState();
      expect(state.name).toBe('John Doe');

      store.setName('Jane Doe');
      state = useUserStore.getState();
      expect(state.name).toBe('Jane Doe');

      store.setName(null);
      state = useUserStore.getState();
      expect(state.name).toBeNull();
    });

    it('should handle rapid state changes', () => {
      const store = useUserStore.getState();

      store.setName('User1');
      store.setName('User2');
      store.setName('User3');
      store.setName('User4');

      const state = useUserStore.getState();
      expect(state.name).toBe('User4');
    });
  });
});

// Import vi for the test
import { vi } from 'vitest';
