import { describe, it, expect, beforeEach, vi } from 'vitest';
import { cartApi, orderApi, courseProgressApi } from '@/services/order.api';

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

describe('Cart API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getCart', () => {
    it('should fetch user shopping cart', async () => {
      const mockCart = {
        data: {
          items: [
            {
              id: '1',
              course: {
                id: '1',
                title: 'React Course',
                price: 99.99,
                thumbnail: 'https://example.com/course.jpg',
                instructor: 'John Doe'
              }
            }
          ],
          total_items: 1,
          total_price: 99.99
        }
      };

      mockApi.api.get.mockResolvedValueOnce(mockCart);

      const result = await cartApi.getCart();

      expect(mockApi.api.get).toHaveBeenCalledWith('/cart');
    });

    it('should handle cart fetch error', async () => {
      mockApi.api.get.mockRejectedValueOnce(new Error('Unauthorized'));

      await expect(cartApi.getCart()).rejects.toThrow('Unauthorized');
    });
  });

  describe('addToCart', () => {
    it('should add course to cart with string ID', async () => {
      mockApi.api.post.mockResolvedValueOnce({ data: { message: 'Added' } });

      await cartApi.addToCart('course-123');

      expect(mockApi.api.post).toHaveBeenCalledWith('/cart', { course_id: 'course-123' });
    });

    it('should add course to cart with number ID', async () => {
      mockApi.api.post.mockResolvedValueOnce({ data: { message: 'Added' } });

      await cartApi.addToCart(123);

      expect(mockApi.api.post).toHaveBeenCalledWith('/cart', { course_id: 123 });
    });

    it('should handle duplicate course error', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Course already in cart'));

      await expect(cartApi.addToCart('1')).rejects.toThrow('Course already in cart');
    });
  });

  describe('removeFromCart', () => {
    it('should remove item from cart with string ID', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: { message: 'Removed' } });

      await cartApi.removeFromCart('item-123');

      expect(mockApi.api.delete).toHaveBeenCalledWith('/cart/item-123');
    });

    it('should remove item from cart with number ID', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: { message: 'Removed' } });

      await cartApi.removeFromCart(123);

      expect(mockApi.api.delete).toHaveBeenCalledWith('/cart/123');
    });

    it('should handle item not found error', async () => {
      mockApi.api.delete.mockRejectedValueOnce(new Error('Item not found'));

      await expect(cartApi.removeFromCart('999')).rejects.toThrow('Item not found');
    });
  });

  describe('clearCart', () => {
    it('should clear entire cart', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: { message: 'Cart cleared' } });

      await cartApi.clearCart();

      expect(mockApi.api.delete).toHaveBeenCalledWith('/cart');
    });
  });
});

describe('Order API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('createOrder', () => {
    it('should create order with COD payment', async () => {
      const payload = { payment_method: 'COD' as const };
      const mockResponse = { data: { id: '1', status: 'pending' } };

      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      await orderApi.createOrder(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/orders', payload);
    });

    it('should create order with CARD payment', async () => {
      const payload = { payment_method: 'CARD' as const };

      mockApi.api.post.mockResolvedValueOnce({ data: { id: '1' } });

      await orderApi.createOrder(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/orders', payload);
    });

    it('should create order with BANK_TRANSFER payment', async () => {
      const payload = { payment_method: 'BANK_TRANSFER' as const };

      mockApi.api.post.mockResolvedValueOnce({ data: { id: '1' } });

      await orderApi.createOrder(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/orders', payload);
    });

    it('should handle order creation error', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Cart is empty'));

      await expect(
        orderApi.createOrder({ payment_method: 'COD' })
      ).rejects.toThrow('Cart is empty');
    });
  });

  describe('markAsPaid', () => {
    it('should mark order as paid with string ID', async () => {
      mockApi.api.put.mockResolvedValueOnce({ data: { status: 'paid' } });

      await orderApi.markAsPaid('order-123');

      expect(mockApi.api.put).toHaveBeenCalledWith('/orders/order-123/paid');
    });

    it('should mark order as paid with number ID', async () => {
      mockApi.api.put.mockResolvedValueOnce({ data: { status: 'paid' } });

      await orderApi.markAsPaid(123);

      expect(mockApi.api.put).toHaveBeenCalledWith('/orders/123/paid');
    });

    it('should handle order not found', async () => {
      mockApi.api.put.mockRejectedValueOnce(new Error('Order not found'));

      await expect(orderApi.markAsPaid('999')).rejects.toThrow('Order not found');
    });
  });

  describe('getOrder', () => {
    it('should fetch order details', async () => {
      const mockOrder = {
        data: {
          id: '1',
          status: 'completed',
          total: 99.99,
          items: []
        }
      };

      mockApi.api.get.mockResolvedValueOnce(mockOrder);

      await orderApi.getOrder('1');

      expect(mockApi.api.get).toHaveBeenCalledWith('/orders/1');
    });
  });

  describe('getOrders', () => {
    it('should fetch user orders', async () => {
      const mockOrders = {
        data: [
          { id: '1', status: 'completed', total: 99.99 }
        ]
      };

      mockApi.api.get.mockResolvedValueOnce(mockOrders);

      await orderApi.getOrders();

      expect(mockApi.api.get).toHaveBeenCalledWith('/orders', { params: undefined });
    });

    it('should fetch orders with pagination', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await orderApi.getOrders({ page: 2, per_page: 10 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/orders', {
        params: { page: 2, per_page: 10 }
      });
    });

    it('should fetch orders with status filter', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await orderApi.getOrders({ status: 'pending' });

      expect(mockApi.api.get).toHaveBeenCalledWith('/orders', {
        params: { status: 'pending' }
      });
    });
  });

  describe('getAllOrders', () => {
    it('should fetch all orders (admin)', async () => {
      const mockOrders = { data: [] };

      mockApi.api.get.mockResolvedValueOnce(mockOrders);

      await orderApi.getAllOrders();

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/orders', { params: undefined });
    });

    it('should fetch orders with filters', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await orderApi.getAllOrders({ status: 'pending', page: 1 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/orders', {
        params: { status: 'pending', page: 1 }
      });
    });
  });

  describe('updateOrderStatus', () => {
    it('should update order status (admin)', async () => {
      mockApi.api.patch.mockResolvedValueOnce({ data: { status: 'shipped' } });

      await orderApi.updateOrderStatus('1', 'shipped');

      expect(mockApi.api.patch).toHaveBeenCalledWith(
        '/admin/orders/1/status',
        { status: 'shipped' }
      );
    });

    it('should handle invalid status', async () => {
      mockApi.api.patch.mockRejectedValueOnce(new Error('Invalid status'));

      await expect(
        orderApi.updateOrderStatus('1', 'invalid')
      ).rejects.toThrow('Invalid status');
    });
  });
});

describe('Course Progress API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('activateCourse', () => {
    it('should activate course with code', async () => {
      mockApi.api.put.mockResolvedValueOnce({
        data: { message: 'Course activated' }
      });

      await courseProgressApi.activateCourse('1', 'CODE123');

      expect(mockApi.api.put).toHaveBeenCalledWith(
        '/course-progress/activate',
        { course_id: '1', code: 'CODE123' }
      );
    });

    it('should activate course with number ID', async () => {
      mockApi.api.put.mockResolvedValueOnce({ data: { message: 'Activated' } });

      await courseProgressApi.activateCourse(123, 'CODE123');

      expect(mockApi.api.put).toHaveBeenCalledWith(
        '/course-progress/activate',
        { course_id: 123, code: 'CODE123' }
      );
    });

    it('should handle invalid activation code', async () => {
      mockApi.api.put.mockRejectedValueOnce(new Error('Invalid activation code'));

      await expect(
        courseProgressApi.activateCourse('1', 'INVALID')
      ).rejects.toThrow('Invalid activation code');
    });

    it('should handle already activated course', async () => {
      mockApi.api.put.mockRejectedValueOnce(new Error('Course already activated'));

      await expect(
        courseProgressApi.activateCourse('1', 'CODE123')
      ).rejects.toThrow('Course already activated');
    });
  });
});
