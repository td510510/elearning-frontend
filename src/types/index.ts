import type { CourseData } from "@/services/course.api";

// Global TypeScript types & interfaces
export interface AuthUser {
  role?: string;
  email?: string;
}

export interface LoginResponse {
  data: {
    user?: AuthUser | null;
    token?: string | null;
    message?: string;
  };
}

export interface Course extends CourseData {
  id: string;
  title: string;
  description: string;
  instructor: string;
  instructorTitle: string;
  instructorBio: string;
  thumbnail: string;
  category: {
    id: string;
    name: string;
  };
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  duration: string;
  lessons: number;
  enrolled: number;
  rating: number;
  price: number;
  learnPoints: string[];
  completed: string;
  // isEnrolled?: boolean;
  // hasSample?: boolean;
  // progress?: number;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  duration: string;
  type: 'video' | 'reading' | 'quiz';
  completed: boolean;
  content?: string;
  isSample?: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  enrolledCourses: number;
  completedCourses: number;
  totalHours: number;
  joinDate: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'inactive';
}

export interface Category {
  id: string;
  name: string;
  description: string;
  courseCount: number;
  icon: string;
  status: 'active' | 'inactive';
}

export interface Video {
  id: string;
  title: string;
  courseId: string;
  lessonId: string;
  duration: string;
  size: string;
  format: string;
  uploadDate: string;
  status: 'processing' | 'ready' | 'error';
  views: number;
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  courses: { id: string; title: string; price: number }[];
  total: number;
  status: 'pending' | 'completed' | 'cancelled' | 'refunded';
  paymentMethod: string;
  orderDate: string;
}

export interface CartItem {
  courseId: string;
  course: Course;
}

export interface PurchasedCourse {
  id: number;
  order_id: number;
  course_id: number;
  price: string;
  created_at: string;
  updated_at: string;
  user_id: number;
  total_amount: string;
  total_courses: number;
  status: string;
  payment_method: string;
  category_id: number;
  title: string;
  code: string;
  description: string;
  instructor: string;
  duration: string;
  thumbnail: string;
  level: string;
  is_free: number;
}

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  image: string | null;
  created_at: string;
  updated_at: string;
  cart_count: number;
  purchased_courses: {
    count: number;
    courses: PurchasedCourse[];
  };
}