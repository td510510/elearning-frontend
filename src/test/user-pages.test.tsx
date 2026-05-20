import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Courses } from '@/features/user/Courses';
import { Cart } from '@/features/user/Cart';
import { Checkout } from '@/features/user/Checkout';
import { ActivateCourse } from '@/features/user/ActivateCourse';
import { VerificationPage } from '@/features/user/VerificationPage';

const mockNavigate = vi.fn();
let mockParams: Record<string, string | undefined> = {};

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    useParams: () => mockParams,
    Link: ({ to, children }: any) => <a href={to}>{children}</a>,
  };
});

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  })
}));

vi.mock('@/components/layout/Navbar', () => ({
  Navbar: () => <nav data-testid="navbar" />,
}));

vi.mock('@/components/common/CourseCard', () => ({
  CourseCard: ({ course }: any) => <div data-testid="course-card">{course?.title}</div>
}));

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
    items: [] as any[],
    totalPrice: 0,
    isLoading: false,
    fetchCart: vi.fn(),
    removeItem: vi.fn(),
  }
}));

vi.mock('@/services/course.api', () => ({
  courseApi: {
    getCourses: vi.fn(),
    getCategories: vi.fn(),
    getEnrolledCourses: vi.fn(),
    searchCourses: vi.fn(),
  },
}));

vi.mock('@/services/order.api', () => ({
  cartApi: {
    getCart: vi.fn(),
  },
  orderApi: {
    createOrder: vi.fn(),
    markAsPaid: vi.fn(),
  },
  courseProgressApi: {
    activateCourse: vi.fn(),
  },
}));

vi.mock('@/store/authStore', () => ({
  useAuthStore: (selector?: any) => selector ? selector(authState.current) : authState.current,
}));

vi.mock('@/store/cartStore', () => ({
  useCartStore: (selector?: any) => selector ? selector(cartState.current) : cartState.current,
}));

import { courseApi } from '@/services/course.api';
import { cartApi, orderApi, courseProgressApi } from '@/services/order.api';

describe('User pages', () => {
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
      items: [],
      totalPrice: 0,
      isLoading: false,
      fetchCart: vi.fn(),
      removeItem: vi.fn(),
    };
  });

  describe('Courses', () => {
    it('loads courses and renders course cards', async () => {
      vi.mocked(courseApi.getEnrolledCourses).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCategories).mockResolvedValueOnce({ data: [] });
      vi.mocked(courseApi.getCourses).mockResolvedValueOnce({
        data: [{ id: '1', title: 'React Basics' }],
        pagination: { current_page: 1, per_page: 10, total: 1, last_page: 1 }
      });

      render(
        <MemoryRouter>
          <Courses />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(courseApi.getCourses).toHaveBeenCalled();
      });

      expect(screen.getByTestId('course-card')).toHaveTextContent('React Basics');
    });
  });

  describe('Cart', () => {
    it('redirects to login when user is missing', () => {
      render(
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('shows empty cart state', () => {
      authState.current.user = { email: 'user@example.com' };
      cartState.current.items = [];
      cartState.current.isLoading = false;

      render(
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      );

      expect(screen.getByText('cart.emptyTitle')).toBeInTheDocument();
    });

    it('removes an item from cart', async () => {
      authState.current.user = { email: 'user@example.com' };
      cartState.current.items = [{
        id: '1',
        course: { title: 'React Basics', instructor: 'Test', price: 10, thumbnail: 'x' }
      }];
      cartState.current.isLoading = false;
      cartState.current.removeItem.mockResolvedValueOnce({ success: true, message: 'Removed' });

      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      render(
        <MemoryRouter>
          <Cart />
        </MemoryRouter>
      );

      fireEvent.click(screen.getByText('cart.remove'));

      await waitFor(() => {
        expect(cartState.current.removeItem).toHaveBeenCalledWith('1');
      });

      alertSpy.mockRestore();
    });
  });

  describe('Checkout', () => {
    it('redirects to login when user is missing', () => {
      render(
        <MemoryRouter>
          <Checkout />
        </MemoryRouter>
      );

      expect(mockNavigate).toHaveBeenCalledWith('/login');
    });

    it('submits purchase and marks order as paid', async () => {
      authState.current.user = { email: 'user@example.com' };
      cartState.current.fetchCart = vi.fn().mockResolvedValueOnce(undefined);

      vi.mocked(cartApi.getCart).mockResolvedValueOnce({
        data: {
          items: [{
            id: '1',
            course: { title: 'React Basics', price: 100, thumbnail: 'x', instructor: 'Test' }
          }],
          total_price: 100,
        }
      });

      vi.mocked(orderApi.createOrder).mockResolvedValueOnce({
        message: 'Order created',
        data: { order_id: '1', total_amount: 110, total_courses: 1, status: 'PAID', payment_method: 'COD' }
      });

      vi.mocked(orderApi.markAsPaid).mockResolvedValueOnce({ data: {} });

      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      render(
        <MemoryRouter>
          <Checkout />
        </MemoryRouter>
      );

      await waitFor(() => {
        expect(cartApi.getCart).toHaveBeenCalled();
      });

      fireEvent.click(screen.getByRole('button', { name: /checkout.buyNow/i }));

      await waitFor(() => {
        expect(orderApi.createOrder).toHaveBeenCalled();
      });

      expect(orderApi.markAsPaid).toHaveBeenCalledWith('1');
      expect(cartState.current.fetchCart).toHaveBeenCalled();

      alertSpy.mockRestore();
    });
  });

  describe('ActivateCourse', () => {
    it('shows validation error when code is empty', async () => {
      mockParams = { courseId: '1' };

      render(
        <MemoryRouter>
          <ActivateCourse />
        </MemoryRouter>
      );

      const form = document.querySelector('form') as HTMLFormElement;
      fireEvent.submit(form);

      expect(await screen.findByText('activate.codeRequired')).toBeInTheDocument();

      expect(courseProgressApi.activateCourse).not.toHaveBeenCalled();
    });

    it('activates course and redirects to learning', async () => {
      mockParams = { courseId: '1' };
      vi.mocked(courseProgressApi.activateCourse).mockResolvedValueOnce({
        data: { message: 'Activated', data: { course_title: 'React Basics' } }
      });

      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => {});

      vi.useFakeTimers();

      render(
        <MemoryRouter>
          <ActivateCourse />
        </MemoryRouter>
      );

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'code123' } });
      fireEvent.click(screen.getByRole('button', { name: /activate.activate/i }));

      expect(courseProgressApi.activateCourse).toHaveBeenCalledWith('1', 'CODE123');

      await vi.runAllTimersAsync();

      expect(mockNavigate).toHaveBeenCalledWith('/learning/1');

      vi.useRealTimers();
      alertSpy.mockRestore();
    });
  });

  describe('VerificationPage', () => {
    it('renders certificate when found', async () => {
      mockParams = { certificateId: 'CERT-WD-2024-001' };

      vi.useFakeTimers();

      render(
        <MemoryRouter>
          <VerificationPage />
        </MemoryRouter>
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(900);
      });
      expect(screen.getByText('Complete Web Development Bootcamp')).toBeInTheDocument();

      vi.useRealTimers();
    });

    it('renders not found state when certificate is missing', async () => {
      mockParams = { certificateId: 'unknown' };

      vi.useFakeTimers();

      render(
        <MemoryRouter>
          <VerificationPage />
        </MemoryRouter>
      );

      await act(async () => {
        await vi.advanceTimersByTimeAsync(900);
      });
      expect(screen.getByText('certificates.notFound')).toBeInTheDocument();

      vi.useRealTimers();
    });
  });
});
