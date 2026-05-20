import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { CourseDetail } from '@/features/user/CourseDetail';
import { Learning } from '@/features/user/Learning';
import { Certificates } from '@/features/user/Certificates';
import { PurchaseHistory } from '@/features/user/PurchaseHistory';

const mockNavigate = vi.fn();
let mockParams: Record<string, string | undefined> = {};

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  })
}));

vi.mock('@/services/course.api', () => ({
  courseApi: {
    getCourseById: vi.fn(),
    getLesson: vi.fn(),
    completeLesson: vi.fn(),
  },
}));

vi.mock('@/services/order.api', () => ({
  orderApi: {
    getOrders: vi.fn(),
  },
}));

vi.mock('@/services/auth.api', () => ({
  authApi: {
    getCourseProgress: vi.fn(),
  },
}));

vi.mock('@/utils/formatDate', () => ({
  formatDate: vi.fn(() => 'formatted-date'),
}));

vi.mock('html2canvas', () => ({
  default: vi.fn(async () => ({
    width: 100,
    height: 100,
    toDataURL: () => 'data:image/jpeg;base64,abc',
  })),
}));

const mockJsPdfInstance = {
  internal: {
    pageSize: {
      getWidth: () => 100,
      getHeight: () => 100,
    },
  },
  addImage: vi.fn(),
  save: vi.fn(),
};

vi.mock('jspdf', () => {
  const JsPdfMock = function () {
    return mockJsPdfInstance;
  } as unknown as { new (): typeof mockJsPdfInstance };

  return {
    default: JsPdfMock,
    __esModule: true,
  };
});

const authState = vi.hoisted(() => ({
  current: {
    user: null as null | { email: string; name?: string },
    isLoggedIn: false,
    isAdmin: false,
    logout: vi.fn(),
  }
}));

const cartState = vi.hoisted(() => ({
  current: {
    addItem: vi.fn(),
  }
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector?: any) => selector ? selector(authState.current) : authState.current,
}));

vi.mock('@/store/cartStore', () => ({
  useCartStore: (selector?: any) => selector ? selector(cartState.current) : cartState.current,
}));

import { courseApi } from '@/services/course.api';
import { orderApi } from '@/services/order.api';
import { authApi } from '@/services/auth.api';

describe('Extended user features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockNavigate.mockClear();
    mockParams = {};
    authState.current = {
      user: null,
      isLoggedIn: false,
      isAdmin: false,
      logout: vi.fn(),
    };
    cartState.current = {
      addItem: vi.fn(),
    };
    vi.mocked(authApi.getCourseProgress).mockResolvedValue({ data: [] });
  });

  describe('CourseDetail', () => {
    it('redirects to login when buy now without user', async () => {
      mockParams = { courseId: '1' };
      vi.mocked(courseApi.getCourseById).mockResolvedValueOnce({
        data: {
          id: '1',
          title: 'React Basics',
          description: 'Desc',
          instructor: 'Test',
          thumbnail: 'x',
          category: { id: '1', name: 'Web' },
          rating: 4.5,
          duration: 10,
          lessons: [],
          price: 100,
        }
      });

      render(
        <MemoryRouter>
          <CourseDetail />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('React Basics')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /courseDetail.buyNow/i }));

      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('shows error when course load fails', async () => {
      mockParams = { courseId: '1' };
      vi.mocked(courseApi.getCourseById).mockRejectedValueOnce({
        response: { data: { message: 'Not found' } }
      });

      render(
        <MemoryRouter>
          <CourseDetail />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('Not found')).toBeInTheDocument();
      });
    });
  });

  describe('Learning', () => {
    it('loads course and first lesson', async () => {
      mockParams = { courseId: '1' };
      vi.mocked(courseApi.getCourseById).mockResolvedValueOnce({
        data: {
          id: '1',
          title: 'React Basics',
          lessons: [{
            id: 'l1',
            title: 'Intro',
            chapter: '1',
            duration: '5m',
            is_trial: true,
            is_completed: false,
          }],
        }
      });
      vi.mocked(courseApi.getLesson).mockResolvedValueOnce({
        data: {
          id: 'l1',
          title: 'Intro',
          chapter: '1',
          duration: '5m',
          is_trial: true,
          is_completed: false,
          video_link: 'https://example.com/video.mp4',
        }
      });

      render(
        <MemoryRouter>
          <Learning />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('React Basics')).toBeInTheDocument();
      });

      expect(courseApi.getLesson).toHaveBeenCalledWith('1', 'l1');
    });

    it('completes current lesson', async () => {
      mockParams = { courseId: '1' };
      vi.mocked(courseApi.getCourseById).mockResolvedValueOnce({
        data: {
          id: '1',
          title: 'React Basics',
          lessons: [{
            id: 'l1',
            title: 'Intro',
            chapter: '1',
            duration: '5m',
            is_trial: true,
            is_completed: false,
          }],
        }
      });
      vi.mocked(courseApi.getLesson).mockResolvedValueOnce({
        data: {
          id: 'l1',
          title: 'Intro',
          chapter: '1',
          duration: '5m',
          is_trial: true,
          is_completed: false,
          video_link: 'https://example.com/video.mp4',
        }
      });
      vi.mocked(courseApi.completeLesson).mockResolvedValueOnce({
        data: {
          completed_lessons: 1,
          total_lessons: 1,
          completed_percentage: 100,
          course_completed: true,
        }
      });

      render(
        <MemoryRouter>
          <Learning />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('React Basics')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByRole('button', { name: /learning.markComplete/i }));

      await waitFor(() => {
        expect(courseApi.completeLesson).toHaveBeenCalledWith('1', 'l1');
      });
    });
  });

  describe('Certificates', () => {
    it('renders empty state when no certificates', async () => {
      vi.mocked(authApi.getCourseProgress).mockResolvedValue({ data: [] });

      render(
        <MemoryRouter>
          <Certificates />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('certificates.noCertificates')).toBeInTheDocument();
      });
    });

    it('downloads certificate pdf', async () => {
      authState.current.user = { email: 'user@example.com', name: 'Test User' };
      vi.mocked(authApi.getCourseProgress).mockResolvedValue({
        data: [{
          id: '1',
          course_id: '1',
          user_id: '1',
          is_activated: true,
          completed_percentage: 100,
          activated_code: 'ABC123',
          created_at: '2026-01-01',
          updated_at: '2026-01-01',
          title: 'React Basics',
          description: 'Desc',
          price: 100,
          thumbnail: 'x',
          level: 'Beginner',
          status: 'ACTIVE',
          instructor: 'Test',
          duration: '10h',
        }]
      });

      render(
        <MemoryRouter>
          <Certificates />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('React Basics')).toBeInTheDocument();
      });

      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      fireEvent.click(screen.getByRole('button', { name: /certificates.downloadCertificate/i }));

      await waitFor(() => {
        expect(mockJsPdfInstance.save).toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });
  });

  describe('PurchaseHistory', () => {
    it('renders empty state when no purchases', async () => {
      vi.mocked(orderApi.getOrders).mockResolvedValueOnce({
        data: [],
        pagination: { current_page: 1, per_page: 10, total: 0, last_page: 1 },
      });

      render(
        <MemoryRouter>
          <PurchaseHistory />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('purchaseHistory.noPurchases')).toBeInTheDocument();
      });
    });

    it('renders purchases table', async () => {
      vi.mocked(orderApi.getOrders).mockResolvedValueOnce({
        data: [{
          id: '1',
          total_amount: 100,
          total_courses: 1,
          status: 'PAID',
          payment_method: 'COD',
          created_at: '2026-01-01',
          updated_at: '2026-01-01',
          details: [{
            course: { id: 'c1', title: 'React Basics', price: '100' }
          }]
        }],
        pagination: { current_page: 1, per_page: 10, total: 1, last_page: 1 },
      });

      render(
        <MemoryRouter>
          <PurchaseHistory />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(screen.getByText('React Basics')).toBeInTheDocument();
      });

      expect(screen.getByText('formatted-date')).toBeInTheDocument();
    });
  });
});
