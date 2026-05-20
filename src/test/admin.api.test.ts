import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  dashboardApi,
  categoryApi,
  userApi,
  lessonApi,
  courseAdminApi,
  orderAdminApi,
} from '@/services/admin.api';

vi.mock('@/services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  }
}));

import * as apiModule from '@/services/api';

describe('Admin API', () => {
  const mockApi = apiModule as any;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('dashboardApi', () => {
    it('gets dashboard statistics', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: {} });

      await dashboardApi.getStatistics();

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/dashboard/statistics');
    });

    it('gets course popularity with params', async () => {
      const params = { range: '30d' };
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await dashboardApi.getCoursePopularity(params);

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/dashboard/course-popularity', { params });
    });

    it('gets KPI metrics', async () => {
      mockApi.api.get.mockResolvedValueOnce({ data: {} });

      await dashboardApi.getKPIMetrics();

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/dashboard/kpi-metrics');
    });
  });

  describe('categoryApi', () => {
    it('fetches categories with params', async () => {
      const params = { page: 1, per_page: 10 };
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await categoryApi.getCategories(params);

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/categories', { params });
    });

    it('creates a category', async () => {
      const payload = { name: 'Web', code: 'WEB' };
      mockApi.api.post.mockResolvedValueOnce({ data: {} });

      await categoryApi.createCategory(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/admin/categories', payload);
    });

    it('updates a category', async () => {
      const payload = { name: 'Web Dev' };
      mockApi.api.put.mockResolvedValueOnce({ data: {} });

      await categoryApi.updateCategory(10, payload);

      expect(mockApi.api.put).toHaveBeenCalledWith('/admin/categories/10', payload);
    });

    it('deletes a category', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: {} });

      await categoryApi.deleteCategory('cat-1');

      expect(mockApi.api.delete).toHaveBeenCalledWith('/admin/categories/cat-1');
    });
  });

  describe('userApi', () => {
    it('gets users with params', async () => {
      const params = { page: 2, per_page: 20, role: 'ADMIN' };
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await userApi.getUsers(params);

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/users', { params });
    });

    it('updates user status', async () => {
      mockApi.api.put.mockResolvedValueOnce({ data: {} });

      await userApi.updateUserStatus(5, 'BANNED');

      expect(mockApi.api.put).toHaveBeenCalledWith('/admin/users/5/status', { status: 'BANNED' });
    });
  });

  describe('lessonApi', () => {
    it('creates a lesson', async () => {
      const payload = { title: 'Intro', course_id: 1 };
      mockApi.api.post.mockResolvedValueOnce({ data: {} });

      await lessonApi.createLesson(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/admin/lessons', payload);
    });

    it('updates a lesson', async () => {
      const payload = { title: 'Updated' };
      mockApi.api.put.mockResolvedValueOnce({ data: {} });

      await lessonApi.updateLesson('lesson-1', payload);

      expect(mockApi.api.put).toHaveBeenCalledWith('/admin/lessons/lesson-1', payload);
    });

    it('deletes a lesson', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: {} });

      await lessonApi.deleteLesson(3);

      expect(mockApi.api.delete).toHaveBeenCalledWith('/admin/lessons/3');
    });
  });

  describe('courseAdminApi', () => {
    it('gets courses with params', async () => {
      const params = { page: 1, per_page: 10, status: 'ACTIVE' };
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await courseAdminApi.getCourses(params);

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/courses', { params });
    });

    it('creates a course', async () => {
      const payload = { title: 'React', category_id: 1 };
      mockApi.api.post.mockResolvedValueOnce({ data: {} });

      await courseAdminApi.createCourse(payload);

      expect(mockApi.api.post).toHaveBeenCalledWith('/admin/courses', payload);
    });

    it('updates a course', async () => {
      const payload = { title: 'React Advanced' };
      mockApi.api.put.mockResolvedValueOnce({ data: {} });

      await courseAdminApi.updateCourse(10, payload);

      expect(mockApi.api.put).toHaveBeenCalledWith('/admin/courses/10', payload);
    });

    it('deletes a course', async () => {
      mockApi.api.delete.mockResolvedValueOnce({ data: {} });

      await courseAdminApi.deleteCourse('course-1');

      expect(mockApi.api.delete).toHaveBeenCalledWith('/admin/courses/course-1');
    });
  });

  describe('orderAdminApi', () => {
    it('gets orders with params', async () => {
      const params = { page: 1, status: 'PAID' };
      mockApi.api.get.mockResolvedValueOnce({ data: [] });

      await orderAdminApi.getOrders(params);

      expect(mockApi.api.get).toHaveBeenCalledWith('/admin/orders', { params });
    });

    it('updates order status', async () => {
      mockApi.api.put.mockResolvedValueOnce({ data: {} });

      await orderAdminApi.updateOrderStatus(99, 'PAID');

      expect(mockApi.api.put).toHaveBeenCalledWith('/admin/orders/99/status', { status: 'PAID' });
    });
  });
});
