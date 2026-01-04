import { create } from 'zustand';
// import type { Course } from '@/data/mockData';
import { courses } from '@/data/mockData';
import type { Course } from '@/types';

interface CartState { // define cấu trúc của trạng thái giỏ hàng của user
    items: Course[]; // item là mảng
    addItem: (course: Course) => void; // các hàm xử lý của cái item
    removeItem: (courseId: string) => void;
    clearCart: () => void;
}

// kho lưu trữ trạng thái giỏ hàng của user
export const useCartStore = create<CartState>((set) => ({
    // Tự động lấy tất cả các khóa học chưa đăng ký (isEnrolled = false) từ mock data đưa vào giỏ
    items: courses.filter(c => !c.isEnrolled),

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
