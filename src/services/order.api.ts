import { api } from './api';

export interface CreateOrderPayload {
  payment_method: 'COD' | 'CARD' | 'BANK_TRANSFER';
}

export interface CartItem {
  id: string | number;
  course: {
    id: string | number;
    title: string;
    price: number;
    thumbnail: string;
    instructor: string;
  };
}

export interface CartResponse {
  items: CartItem[];
  total_items: number;
  total_price: number;
}

// Cart API endpoints (protected)
export const cartApi = {
  /**
   * Get user's shopping cart
   */
  getCart: () => api.get<{ data: CartResponse }>('/cart'),

  /**
   * Add course to cart
   */
  addToCart: (courseId: string | number) =>
    api.post('/cart', { course_id: courseId }),

  /**
   * Remove course from cart by cart item id
   */
  removeFromCart: (cartId: string | number) =>
    api.delete(`/cart/${cartId}`),

  /**
   * Clear entire cart
   */
  clearCart: () => api.delete('/cart'),
};

// Order API endpoints (protected)
export const orderApi = {
  /**
   * Create a new order for the authenticated user
   */
  createOrder: (payload: CreateOrderPayload) => api.post('/orders', payload),

  /**
   * Mark an order as paid
   */
  markAsPaid: (orderId: string | number) => api.put(`/orders/${orderId}/paid`),

  /**
   * Get order details
   */
  getOrder: (orderId: string | number) => api.get(`/orders/${orderId}`),

  /**
   * Get all orders for the authenticated user
   */
  getOrders: (params?: Record<string, unknown>) => api.get('/orders', { params }),

  /**
   * Admin: get all orders
   */
  getAllOrders: (params?: Record<string, unknown>) => api.get('/admin/orders', { params }),

  /**
   * Admin: update order status
   */
  updateOrderStatus: (orderId: string | number, status: string) =>
    api.patch(`/admin/orders/${orderId}/status`, { status }),
};

// Course Progress API endpoints (protected)
export const courseProgressApi = {
  /**
   * Activate a course with activation code
   */
  activateCourse: (courseId: string | number, code: string) =>
    api.put('/course-progress/activate', {
      course_id: courseId,
      code
    }),
};
