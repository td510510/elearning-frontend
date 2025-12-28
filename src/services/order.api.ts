import { api } from './api';

// Order/Cart API endpoints
export const orderApi = {
  /**
   * Get user's cart items
   */
  getCart: () => api.get('/orders/cart'),

  /**
   * Add course to cart
   */
  addToCart: (courseId: string) =>
    api.post('/orders/cart', { courseId }),

  /**
   * Remove course from cart
   */
  removeFromCart: (courseId: string) =>
    api.delete(`/orders/cart/${courseId}`),

  /**
   * Clear entire cart
   */
  clearCart: () => api.delete('/orders/cart'),

  /**
   * Checkout - create order
   */
  checkout: (checkoutData: any) => api.post('/orders/checkout', checkoutData),

  /**
   * Get order details
   */
  getOrder: (orderId: string) => api.get(`/orders/${orderId}`),

  /**
   * Get all user orders
   */
  getOrders: (params?: any) => api.get('/orders', { params }),

  /**
   * Cancel order
   */
  cancelOrder: (orderId: string) =>
    api.post(`/orders/${orderId}/cancel`, {}),

  /**
   * Request refund
   */
  requestRefund: (orderId: string, reason: string) =>
    api.post(`/orders/${orderId}/refund`, { reason }),

  /**
   * Get all orders (admin only)
   */
  getAllOrders: (params?: any) => api.get('/admin/orders', { params }),

  /**
   * Update order status (admin only)
   */
  updateOrderStatus: (orderId: string, status: string) =>
    api.patch(`/admin/orders/${orderId}/status`, { status }),
};
