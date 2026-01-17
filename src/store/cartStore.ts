import { create } from 'zustand';
import { cartApi, type CartItem } from '@/services/order.api';

interface CartState {
    items: CartItem[];
    totalItems: number;
    totalPrice: number;
    isLoading: boolean;
    fetchCart: () => Promise<void>;
    addItem: (courseId: string | number) => Promise<{ success: boolean; message: string }>;
    removeItem: (cartId: string | number) => Promise<{ success: boolean; message: string }>;
    clearCart: () => Promise<void>;
}

// Cart store with API integration
export const useCartStore = create<CartState>((set, get) => ({
    items: [],
    totalItems: 0,
    totalPrice: 0,
    isLoading: false,

    fetchCart: async () => {
        try {
            set({ isLoading: true });
            const response = await cartApi.getCart() as { data: { items: CartItem[]; total_items: number; total_price: number } };
            set({
                items: response.data.items || [],
                totalItems: response.data.total_items || 0,
                totalPrice: response.data.total_price || 0,
                isLoading: false,
            });
        } catch (err) {
            console.error('Lỗi khi tải giỏ hàng:', err);
            set({ items: [], totalItems: 0, totalPrice: 0, isLoading: false });
        }
    },

    addItem: async (courseId: string | number) => {
        try {
            await cartApi.addToCart(courseId);
            await get().fetchCart(); // Refresh cart after adding
            return { success: true, message: 'Khóa học đã được thêm vào giỏ hàng!' };
        } catch (err: any) {
            console.error('Lỗi khi thêm vào giỏ hàng:', err);
            let message = 'Có lỗi khi thêm khóa học vào giỏ hàng';
            if (err.response?.status === 409) {
                message = err.response?.data?.message || 'Khóa học đã có trong giỏ hàng của bạn';
            } else {
                message = err.response?.data?.message || message;
            }
            return { success: false, message };
        }
    },

    removeItem: async (cartId: string | number) => {
        try {
            await cartApi.removeFromCart(cartId);
            await get().fetchCart(); // Refresh cart after removing
            return { success: true, message: 'Khóa học đã được gỡ khỏi giỏ hàng!' };
        } catch (err: any) {
            console.error('Lỗi khi gỡ khỏi giỏ hàng:', err);
            const message = err.response?.data?.message || 'Có lỗi khi gỡ khóa học khỏi giỏ hàng';
            return { success: false, message };
        }
    },

    clearCart: async () => {
        try {
            await cartApi.clearCart();
            set({ items: [], totalItems: 0, totalPrice: 0 });
        } catch (err) {
            console.error('Lỗi khi xóa giỏ hàng:', err);
        }
    },
}));
