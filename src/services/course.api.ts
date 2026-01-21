import type { Course } from '@/types';
import { api } from './api';

// Course API endpoints
export interface CourseData {
  [key: string]: string | number | boolean | object | null;
}

export const courseApi = {
  /**
   * Get all categories
   */
  getCategories: () => api.get('/categories'),

  /**
   * Get all courses with pagination and filtering
   */
  getCourses: (params?: {
    page?: number;
    per_page?: number;
    level?: string;
    category_id?: number | string;
  }): Promise<{ data: Course[]; pagination: any }> => api.get('/courses', { params }),

  /**
   * Search courses with pagination and filters
   */
  searchCourses: (query: string, params?: {
    page?: number;
    per_page?: number;
    level?: string;
    category_id?: number | string;
  }) =>
    api.get('/courses/search', { params: { q: query, ...params } }),

  /**
   * Get single course by ID
   */
  getCourseById: (courseId: string) => api.get(`/courses/${courseId}`),

  /**
   * Get lesson video
   */
  getLesson: (courseId: string, lessonId: string) =>
    api.get(`/courses/${courseId}/lessons/${lessonId}`),

  /**
   * Mark lesson as completed
   */
  completeLesson: (courseId: string, lessonId: string) =>
    api.post(`/courses/${courseId}/lessons/${lessonId}/complete`, {}),

  /**
   * Create new course (admin only)
   */
  createCourse: (courseData: CourseData) => api.post('/courses', courseData),

  /**
   * Update course (admin only)
   */
  updateCourse: (courseId: string, courseData: CourseData) =>
    api.put(`/courses/${courseId}`, courseData),

  /**
   * Delete course (admin only)
   */
  deleteCourse: (courseId: string) => api.delete(`/courses/${courseId}`),

  /**
   * Enroll in course
   */
  enrollCourse: (courseId: string) =>
    api.post(`/courses/${courseId}/enroll`, {}),

  /**
   * Get user's enrolled courses
   */
  getEnrolledCourses: () => api.get('/auth/course-progress'),

  /**
   * Get course lectures
   */
  getCourseLectures: (courseId: string) =>
    api.get(`/courses/${courseId}/lectures`),

  /**
   * Get course reviews
   */
  getCourseReviews: (courseId: string, params?: CourseData) =>
    api.get(`/courses/${courseId}/reviews`, { params }),

  /**
   * Create course review
   */
  createReview: (courseId: string, reviewData: CourseData) =>
    api.post(`/courses/${courseId}/reviews`, reviewData),

  /**
   * Update progress
   */
  updateProgress: (courseId: string, lectureId: string) =>
    api.post(`/courses/${courseId}/lectures/${lectureId}/progress`, {}),
};
