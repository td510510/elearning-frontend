import { describe, it, expect, beforeEach, vi } from 'vitest';
import { courseApi } from '@/services/course.api';
import type { Course } from '@/types';

// Mock the api module
vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }
}));

import * as apiModule from '@/services/api';

describe('Course API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getCategories', () => {
    it('should fetch all categories', async () => {
      const mockResponse = {
        data: [
          { id: 1, name: 'Web Development' },
          { id: 2, name: 'Mobile Development' }
        ]
      };

      mockApi.api.get.mockResolvedValueOnce(mockResponse);

      const result = await courseApi.getCategories();

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.get).toHaveBeenCalledWith('/categories');
    });

    it('should handle categories fetch error', async () => {
      mockApi.api.get.mockRejectedValueOnce(new Error('Network error'));

      await expect(courseApi.getCategories()).rejects.toThrow('Network error');
    });
  });

  describe('getCourses', () => {
    it('should fetch courses without parameters', async () => {
      const mockResponse = {
        data: [
          { id: '1', title: 'React Basics', price: 99.99 }
        ],
        pagination: { page: 1, per_page: 10 }
      };

      mockApi.api.get.mockResolvedValueOnce(mockResponse);

      const result = await courseApi.getCourses();

      expect(result).toEqual(mockResponse);
      expect(mockApi.api.get).toHaveBeenCalledWith('/courses', { params: undefined });
    });

    it('should fetch courses with pagination', async () => {
      const mockResponse = {
        data: [{ id: '1', title: 'Course 1' }],
        pagination: { page: 2, per_page: 5 }
      };

      mockApi.api.get.mockResolvedValueOnce(mockResponse);

      await courseApi.getCourses({ page: 2, per_page: 5 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses', {
        params: { page: 2, per_page: 5 }
      });
    });

    it('should fetch courses with level filter', async () => {
      mockApi.api.get.mockResolvedValueOnce({
        data: [],
        pagination: {}
      });

      await courseApi.getCourses({ level: 'BEGINNER' });

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses', {
        params: { level: 'BEGINNER' }
      });
    });

    it('should fetch courses with category filter', async () => {
      mockApi.api.get.mockResolvedValueOnce({
        data: [],
        pagination: {}
      });

      await courseApi.getCourses({ category_id: 1 });

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses', {
        params: { category_id: 1 }
      });
    });

    it('should handle multiple filters', async () => {
      mockApi.api.get.mockResolvedValueOnce({
        data: [],
        pagination: {}
      });

      await courseApi.getCourses({
        page: 1,
        per_page: 10,
        level: 'INTERMEDIATE',
        category_id: '2'
      });

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses', {
        params: {
          page: 1,
          per_page: 10,
          level: 'INTERMEDIATE',
          category_id: '2'
        }
      });
    });
  });

  describe('searchCourses', () => {
    it('should search courses by query', async () => {
      const mockResponse = {
        data: [{ id: '1', title: 'React Course' }],
        pagination: {}
      };

      mockApi.api.get.mockResolvedValueOnce(mockResponse);

      await courseApi.searchCourses('React');

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses/search', {
        params: { q: 'React' }
      });
    });

    it('should search with additional filters', async () => {
      mockApi.api.get.mockResolvedValueOnce({
        data: [],
        pagination: {}
      });

      await courseApi.searchCourses('Python', {
        level: 'ADVANCED',
        category_id: 3
      });

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses/search', {
        params: { q: 'Python', level: 'ADVANCED', category_id: 3 }
      });
    });
  });

  describe('getCourseById', () => {
    it('should fetch course by ID', async () => {
      const mockCourse: Course = {
        id: '1',
        title: 'React Basics',
        description: 'Learn React',
        price: 99.99,
        thumbnail: 'https://example.com/course.jpg',
        level: 'BEGINNER',
        rating: 4.5,
        duration: 20,
        lessons: 10,
        category: { id: '1', name: 'Web' },
        is_activated: false,
        instructor: 'John Doe'
      };

      mockApi.api.get.mockResolvedValueOnce({ data: mockCourse });

      const result = await courseApi.getCourseById('1');

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses/1');
    });

    it('should handle non-existent course', async () => {
      mockApi.api.get.mockRejectedValueOnce(new Error('Course not found'));

      await expect(courseApi.getCourseById('999')).rejects.toThrow('Course not found');
    });
  });

  describe('getLesson', () => {
    it('should fetch lesson by course and lesson ID', async () => {
      const mockLesson = {
        id: '1',
        title: 'Introduction',
        videoUrl: 'https://example.com/video.mp4'
      };

      mockApi.api.get.mockResolvedValueOnce({ data: mockLesson });

      await courseApi.getLesson('1', 'lesson-1');

      expect(mockApi.api.get).toHaveBeenCalledWith('/courses/1/lessons/lesson-1');
    });
  });

  describe('completeLesson', () => {
    it('should mark lesson as completed', async () => {
      const mockResponse = { data: { message: 'Lesson completed' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      const result = await courseApi.completeLesson('1', 'lesson-1');

      expect(mockApi.api.post).toHaveBeenCalledWith(
        '/courses/1/lessons/lesson-1/complete',
        {}
      );
    });
  });

  describe('createCourse', () => {
    it('should create new course (admin)', async () => {
      const courseData = {
        title: 'New Course',
        description: 'Course description',
        price: 99.99
      };

      const mockResponse = { data: { id: '1', ...courseData } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      await courseApi.createCourse(courseData);

      expect(mockApi.api.post).toHaveBeenCalledWith('/courses', courseData);
    });
  });

  describe('updateCourse', () => {
    it('should update course (admin)', async () => {
      const courseData = { title: 'Updated Course' };
      const mockResponse = { data: { id: '1', ...courseData } };
      mockApi.api.put.mockResolvedValueOnce(mockResponse);

      await courseApi.updateCourse('1', courseData);

      expect(mockApi.api.put).toHaveBeenCalledWith('/courses/1', courseData);
    });
  });

  describe('deleteCourse', () => {
    it('should delete course (admin)', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: { message: 'Deleted' } });

      await courseApi.deleteCourse('1');

      expect(mockApi.api.delete).toHaveBeenCalledWith('/courses/1');
    });
  });

  describe('enrollCourse', () => {
    it('should enroll in course', async () => {
      const mockResponse = { data: { message: 'Enrolled successfully' } };
      mockApi.api.post.mockResolvedValueOnce(mockResponse);

      await courseApi.enrollCourse('1');

      expect(mockApi.api.post).toHaveBeenCalledWith('/courses/1/enroll', {});
    });

    it('should handle enrollment error', async () => {
      mockApi.api.post.mockRejectedValueOnce(new Error('Already enrolled'));

      await expect(courseApi.enrollCourse('1')).rejects.toThrow('Already enrolled');
    });
  });

  describe('getEnrolledCourses', () => {
    it('should fetch enrolled courses', async () => {
      const mockResponse = {
        data: [{ id: '1', title: 'Enrolled Course' }]
      };

      mockApi.api.get.mockResolvedValueOnce(mockResponse);

      await courseApi.getEnrolledCourses();

      expect(mockApi.api.get).toHaveBeenCalledWith('/auth/course-progress');
    });
  });
});
