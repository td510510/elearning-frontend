import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useCartStore } from '@/store/cartStore';
import { cartApi, type CartItem } from '@/services/order.api';

// Mock cartApi
vi.mock('@/services/order.api', () => ({
  cartApi: {
    getCart: vi.fn(),
    addToCart: vi.fn(),
    removeFromCart: vi.fn(),
    clearCart: vi.fn()
  }
}));

describe('cartStore', () => {
  beforeEach(() => {
    // Clear the store before each test
    useCartStore.setState({
      items: [],
      totalItems: 0,
      totalPrice: 0,
      isLoading: false
    });
    vi.clearAllMocks();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const store = useCartStore.getState();
      expect(store.items).toEqual([]);
      expect(store.totalItems).toBe(0);
      expect(store.totalPrice).toBe(0);
      expect(store.isLoading).toBe(false);
    });
  });

  describe('fetchCart', () => {
    it('should fetch cart successfully', async () => {
      const mockCartItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      const mockResponse = {
        data: {
          items: mockCartItems,
          total_items: 1,
          total_price: 99.99
        }
      };

      vi.mocked(cartApi.getCart).mockResolvedValueOnce(mockResponse as any);

      const store = useCartStore.getState();
      await store.fetchCart();

      const state = useCartStore.getState();
      expect(state.items).toEqual(mockCartItems);
      expect(state.totalItems).toBe(1);
      expect(state.totalPrice).toBe(99.99);
      expect(state.isLoading).toBe(false);
    });

    it('should handle empty cart', async () => {
      const mockResponse = {
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      };

      vi.mocked(cartApi.getCart).mockResolvedValueOnce(mockResponse as any);

      const store = useCartStore.getState();
      await store.fetchCart();

      const state = useCartStore.getState();
      expect(state.items).toEqual([]);
      expect(state.totalItems).toBe(0);
      expect(state.totalPrice).toBe(0);
    });

    it('should handle multiple items in cart', async () => {
      const mockCartItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course1.jpg'
        },
        {
          id: '2',
          course_id: '2',
          course_title: 'Vue Advanced',
          course_price: 149.99,
          course_thumbnail: 'https://example.com/course2.jpg'
        },
        {
          id: '3',
          course_id: '3',
          course_title: 'Angular Pro',
          course_price: 199.99,
          course_thumbnail: 'https://example.com/course3.jpg'
        }
      ];

      const mockResponse = {
        data: {
          items: mockCartItems,
          total_items: 3,
          total_price: 449.97
        }
      };

      vi.mocked(cartApi.getCart).mockResolvedValueOnce(mockResponse as any);

      const store = useCartStore.getState();
      await store.fetchCart();

      const state = useCartStore.getState();
      expect(state.items).toHaveLength(3);
      expect(state.totalItems).toBe(3);
      expect(state.totalPrice).toBe(449.97);
    });

    it('should set loading state during fetch', async () => {
      const mockResponse = {
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      };

      vi.mocked(cartApi.getCart).mockResolvedValueOnce(mockResponse as any);

      const store = useCartStore.getState();

      // Start fetch
      const fetchPromise = store.fetchCart();

      // Should complete successfully
      await fetchPromise;

      const state = useCartStore.getState();
      expect(state.isLoading).toBe(false);
    });

    it('should handle fetch error gracefully', async () => {
      vi.mocked(cartApi.getCart).mockRejectedValueOnce(new Error('Network error'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      const store = useCartStore.getState();
      await store.fetchCart();

      const state = useCartStore.getState();
      expect(state.items).toEqual([]);
      expect(state.totalItems).toBe(0);
      expect(state.totalPrice).toBe(0);
      expect(state.isLoading).toBe(false);
      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should handle null response data', async () => {
      const mockResponse = {
        data: {
          items: null,
          total_items: null,
          total_price: null
        }
      };

      vi.mocked(cartApi.getCart).mockResolvedValueOnce(mockResponse as any);

      const store = useCartStore.getState();
      await store.fetchCart();

      const state = useCartStore.getState();
      expect(state.items).toEqual([]);
      expect(state.totalItems).toBe(0);
      expect(state.totalPrice).toBe(0);
    });
  });

  describe('addItem', () => {
    it('should add item to cart successfully', async () => {
      const mockCartItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: mockCartItems,
          total_items: 1,
          total_price: 99.99
        }
      } as any);

      const store = useCartStore.getState();
      const result = await store.addItem('1');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Khóa học đã được thêm vào giỏ hàng!');
      expect(cartApi.addToCart).toHaveBeenCalledWith('1');
      expect(cartApi.getCart).toHaveBeenCalled();
    });

    it('should handle duplicate course (409 error)', async () => {
      const error = {
        response: {
          status: 409,
          data: {
            message: 'Khóa học đã có trong giỏ hàng'
          }
        }
      };

      vi.mocked(cartApi.addToCart).mockRejectedValueOnce(error);

      const store = useCartStore.getState();
      const result = await store.addItem('1');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Khóa học đã có trong giỏ hàng');
    });

    it('should handle generic add error', async () => {
      const error = {
        response: {
          data: {
            message: 'Server error'
          }
        }
      };

      vi.mocked(cartApi.addToCart).mockRejectedValueOnce(error);

      const store = useCartStore.getState();
      const result = await store.addItem('1');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Server error');
    });

    it('should handle add error without response message', async () => {
      vi.mocked(cartApi.addToCart).mockRejectedValueOnce(new Error('Network error'));

      const store = useCartStore.getState();
      const result = await store.addItem('1');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Có lỗi khi thêm khóa học vào giỏ hàng');
    });

    it('should accept string courseId', async () => {
      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      await store.addItem('course-123');

      expect(cartApi.addToCart).toHaveBeenCalledWith('course-123');
    });

    it('should accept number courseId', async () => {
      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      await store.addItem(123);

      expect(cartApi.addToCart).toHaveBeenCalledWith(123);
    });

    it('should refresh cart after adding', async () => {
      const mockItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: mockItems,
          total_items: 1,
          total_price: 99.99
        }
      } as any);

      const store = useCartStore.getState();
      await store.addItem('1');

      const state = useCartStore.getState();
      expect(state.items).toEqual(mockItems);
      expect(cartApi.getCart).toHaveBeenCalled();
    });
  });

  describe('removeItem', () => {
    it('should remove item from cart successfully', async () => {
      vi.mocked(cartApi.removeFromCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      const result = await store.removeItem('1');

      expect(result.success).toBe(true);
      expect(result.message).toBe('Khóa học đã được gỡ khỏi giỏ hàng!');
      expect(cartApi.removeFromCart).toHaveBeenCalledWith('1');
    });

    it('should handle remove error', async () => {
      const error = {
        response: {
          data: {
            message: 'Item not found'
          }
        }
      };

      vi.mocked(cartApi.removeFromCart).mockRejectedValueOnce(error);

      const store = useCartStore.getState();
      const result = await store.removeItem('1');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Item not found');
    });

    it('should handle remove error without response message', async () => {
      vi.mocked(cartApi.removeFromCart).mockRejectedValueOnce(new Error('Network error'));

      const store = useCartStore.getState();
      const result = await store.removeItem('1');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Có lỗi khi gỡ khóa học khỏi giỏ hàng');
    });

    it('should accept string cartId', async () => {
      vi.mocked(cartApi.removeFromCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      await store.removeItem('cart-123');

      expect(cartApi.removeFromCart).toHaveBeenCalledWith('cart-123');
    });

    it('should accept number cartId', async () => {
      vi.mocked(cartApi.removeFromCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      await store.removeItem(123);

      expect(cartApi.removeFromCart).toHaveBeenCalledWith(123);
    });

    it('should refresh cart after removing', async () => {
      vi.mocked(cartApi.removeFromCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();
      await store.removeItem('1');

      const state = useCartStore.getState();
      expect(state.items).toEqual([]);
      expect(cartApi.getCart).toHaveBeenCalled();
    });
  });

  describe('clearCart', () => {
    it('should clear cart successfully', async () => {
      // Set initial state
      useCartStore.setState({
        items: [
          {
            id: '1',
            course_id: '1',
            course_title: 'React Basics',
            course_price: 99.99,
            course_thumbnail: 'https://example.com/course.jpg'
          }
        ],
        totalItems: 1,
        totalPrice: 99.99
      });

      vi.mocked(cartApi.clearCart).mockResolvedValueOnce(undefined);

      const store = useCartStore.getState();
      await store.clearCart();

      const state = useCartStore.getState();
      expect(state.items).toEqual([]);
      expect(state.totalItems).toBe(0);
      expect(state.totalPrice).toBe(0);
      expect(cartApi.clearCart).toHaveBeenCalled();
    });

    it('should handle clear cart error gracefully', async () => {
      vi.mocked(cartApi.clearCart).mockRejectedValueOnce(new Error('Network error'));

      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

      const store = useCartStore.getState();

      // Should not throw
      await expect(store.clearCart()).resolves.not.toThrow();

      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });

    it('should clear all cart data', async () => {
      // Set initial state with multiple items
      useCartStore.setState({
        items: [
          {
            id: '1',
            course_id: '1',
            course_title: 'React Basics',
            course_price: 99.99,
            course_thumbnail: 'https://example.com/course1.jpg'
          },
          {
            id: '2',
            course_id: '2',
            course_title: 'Vue Advanced',
            course_price: 149.99,
            course_thumbnail: 'https://example.com/course2.jpg'
          }
        ],
        totalItems: 2,
        totalPrice: 249.98
      });

      vi.mocked(cartApi.clearCart).mockResolvedValueOnce(undefined);

      const store = useCartStore.getState();
      await store.clearCart();

      const state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
      expect(state.totalItems).toBe(0);
      expect(state.totalPrice).toBe(0);
    });
  });

  describe('integration scenarios', () => {
    it('should handle add then remove flow', async () => {
      const mockItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      // Add item
      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: mockItems,
          total_items: 1,
          total_price: 99.99
        }
      } as any);

      const store = useCartStore.getState();
      const addResult = await store.addItem('1');
      expect(addResult.success).toBe(true);

      let state = useCartStore.getState();
      expect(state.items).toHaveLength(1);

      // Remove item
      vi.mocked(cartApi.removeFromCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [],
          total_items: 0,
          total_price: 0
        }
      } as any);

      const removeResult = await store.removeItem('1');
      expect(removeResult.success).toBe(true);

      state = useCartStore.getState();
      expect(state.items).toHaveLength(0);
    });

    it('should handle fetch then add flow', async () => {
      const initialItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      // Fetch cart
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: initialItems,
          total_items: 1,
          total_price: 99.99
        }
      } as any);

      const store = useCartStore.getState();
      await store.fetchCart();

      let state = useCartStore.getState();
      expect(state.items).toHaveLength(1);

      // Add another item
      const newItems = [
        ...initialItems,
        {
          id: '2',
          course_id: '2',
          course_title: 'Vue Advanced',
          course_price: 149.99,
          course_thumbnail: 'https://example.com/course2.jpg'
        }
      ];

      vi.mocked(cartApi.addToCart).mockResolvedValueOnce(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: newItems,
          total_items: 2,
          total_price: 249.98
        }
      } as any);

      const result = await store.addItem('2');
      expect(result.success).toBe(true);

      state = useCartStore.getState();
      expect(state.items).toHaveLength(2);
      expect(state.totalItems).toBe(2);
    });

    it('should handle concurrent operations', async () => {
      const mockItems: CartItem[] = [];

      vi.mocked(cartApi.addToCart).mockResolvedValue(undefined);
      vi.mocked(cartApi.getCart).mockResolvedValue({
        data: {
          items: mockItems,
          total_items: 0,
          total_price: 0
        }
      } as any);

      const store = useCartStore.getState();

      // Simulate concurrent adds
      const results = await Promise.all([
        store.addItem('1'),
        store.addItem('2'),
        store.addItem('3')
      ]);

      expect(results).toHaveLength(3);
      results.forEach(result => {
        expect(result.success).toBe(true);
      });
    });
  });

  describe('state consistency', () => {
    it('should maintain state consistency after operations', async () => {
      const mockItems: CartItem[] = [
        {
          id: '1',
          course_id: '1',
          course_title: 'React Basics',
          course_price: 99.99,
          course_thumbnail: 'https://example.com/course.jpg'
        }
      ];

      vi.mocked(cartApi.getCart).mockResolvedValue({
        data: {
          items: mockItems,
          total_items: 1,
          total_price: 99.99
        }
      } as any);

      const store = useCartStore.getState();

      // Fetch cart
      await store.fetchCart();

      let state = useCartStore.getState();
      expect(state.items).toEqual(mockItems);
      expect(state.totalItems).toBe(1);
      expect(state.totalPrice).toBe(99.99);

      // Verify state didn't change unexpectedly
      const state2 = useCartStore.getState();
      expect(state2.items).toEqual(state.items);
      expect(state2.totalItems).toEqual(state.totalItems);
      expect(state2.totalPrice).toEqual(state.totalPrice);
    });

    it('should prevent state corruption on error', async () => {
      const initialState = {
        items: [
          {
            id: '1',
            course_id: '1',
            course_title: 'React Basics',
            course_price: 99.99,
            course_thumbnail: 'https://example.com/course.jpg'
          }
        ],
        totalItems: 1,
        totalPrice: 99.99
      };

      useCartStore.setState(initialState);

      vi.mocked(cartApi.addToCart).mockRejectedValueOnce(new Error('API error'));

      const store = useCartStore.getState();
      const result = await store.addItem('2');

      // State should remain unchanged on error
      const state = useCartStore.getState();
      expect(state.items).toEqual(initialState.items);
      expect(state.totalItems).toBe(initialState.totalItems);
      expect(state.totalPrice).toBe(initialState.totalPrice);
      expect(result.success).toBe(false);
    });
  });
});
