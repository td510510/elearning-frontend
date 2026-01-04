import type { Course } from '@/types';
import { api } from './api';

// Course API endpoints
export interface CourseData {
  [key: string]: string | number | boolean | object | null;
}

export const courseApi = {
  /**
   * Get all courses with pagination and filtering
   */
  getCourses: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    sortBy?: string;
  }): Promise<{ data: Course[] }> => api.get('/courses', { params }),

  /**
   * Get single course by ID
   */
  getCourseById: (courseId: string) => api.get(`/courses/${courseId}`),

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
