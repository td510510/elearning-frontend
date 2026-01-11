import { create } from 'zustand';
import type { Course } from '@/types';

interface CartState {
    items: Course[];
    addItem: (course: Course) => void;
    removeItem: (courseId: string) => void;
    clearCart: () => void;
}

// kho lưu trữ trạng thái giỏ hàng của user
export const useCartStore = create<CartState>((set) => ({
    // Khởi tạo giỏ hàng trống; các khóa học sẽ được thêm từ UI
    items: [],

    addItem: (course) => set((state) => {
        // Prevent duplicates
        if (state.items.some(item => item.id === course.id)) {
            return state;
        }
        return { items: [...state.items, course] };
    }),

    removeItem: (courseId) => set((state) => ({
        items: state.items.filter((item) => item.id !== courseId),
    })),

    clearCart: () => set({ items: [] }),
}));
