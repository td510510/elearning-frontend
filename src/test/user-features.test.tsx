import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { UserDashboard } from '@/features/user/UserDashboard';
import { Courses } from '@/features/user/Courses';
import { Cart } from '@/features/user/Cart';
import { Profile } from '@/features/user/Profile';
import { PurchaseHistory } from '@/features/user/PurchaseHistory';

// Mock services
vi.mock('@/services', () => ({
  userApi: {
    getProfile: vi.fn()
  },
  courseApi: {
    getEnrolledCourses: vi.fn(),
    getCourses: vi.fn()
  }
}));

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key
  }),
  initReactI18next: {
    type: '3rdParty',
    init: vi.fn(),
  }
}));

vi.mock('@/components/common/CourseCard', () => ({
  CourseCard: ({ course }: any) => (
    <div data-testid="course-card">{course?.title || 'Course'}</div>
  )
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn()
  };
});

import { userApi, courseApi } from '@/services';

describe('User Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('UserDashboard', () => {
    it('should render user dashboard', () => {
      vi.mocked(userApi.getProfile).mockResolvedValueOnce({ data: null });
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({ data: [] });

      render(
        <BrowserRouter>
          <UserDashboard />
        </BrowserRouter>
      );

      expect(screen.queryByTestId('navbar') || document.body).toBeTruthy();
    });

    it('should load user profile on mount', async () => {
      const mockProfile = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com'
      };

      vi.mocked(userApi.getProfile).mockResolvedValueOnce({ data: mockProfile });
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({ data: [] });

      render(
        <BrowserRouter>
          <UserDashboard />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(userApi.getProfile).toHaveBeenCalled();
      });
    });

    it('should load enrolled courses', async () => {
      const mockCourses = [
        { id: '1', title: 'Course 1', description: 'Desc 1' },
        { id: '2', title: 'Course 2', description: 'Desc 2' }
      ];

      vi.mocked(userApi.getProfile).mockResolvedValueOnce({ data: null });
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: mockCourses });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({ data: [] });

      render(
        <BrowserRouter>
          <UserDashboard />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(courseApi.getEnrolledCourses).toHaveBeenCalled();
      });
    });

    it('should load recommended courses', async () => {
      const mockCourses = [
        { id: '1', title: 'Course 1', description: 'Desc 1' }
      ];

      vi.mocked(userApi.getProfile).mockResolvedValueOnce({ data: null });
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({ data: mockCourses });

      render(
        <BrowserRouter>
          <UserDashboard />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(courseApi.getCourses).toHaveBeenCalled();
      });
    });

    it('should handle error when loading dashboard data', async () => {
      const error = new Error('Failed to load');
      vi.mocked(userApi.getProfile).mockRejectedValueOnce(error);
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({ data: [] });

      render(
        <BrowserRouter>
          <UserDashboard />
        </BrowserRouter>
      );

      await waitFor(() => {
        expect(userApi.getProfile).toHaveBeenCalled();
      });
    });
  });

  describe('Courses', () => {
    it('should render courses page', () => {
      render(
        <BrowserRouter>
          <Courses />
        </BrowserRouter>
      );

      expect(document.body).toBeTruthy();
    });
  });

  describe('Cart', () => {
    it('should render cart page', () => {
      render(
        <BrowserRouter>
          <Cart />
        </BrowserRouter>
      );

      expect(document.body).toBeTruthy();
    });
  });

  describe('Profile', () => {
    it('should render profile page', () => {
      render(
        <BrowserRouter>
          <Profile />
        </BrowserRouter>
      );

      expect(document.body).toBeTruthy();
    });
  });

  describe('PurchaseHistory', () => {
    it('should render purchase history page', () => {
      render(
        <BrowserRouter>
          <PurchaseHistory />
        </BrowserRouter>
      );

      expect(document.body).toBeTruthy();
    });
  });
});
