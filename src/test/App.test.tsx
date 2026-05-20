import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';
import { MemoryRouter, Navigate, Outlet } from 'react-router-dom';
import App from '@/App';
import { useAuthStore } from '@/store/authStore';

// Mock the components to avoid rendering complex nested components
vi.mock('@/features/auth/Login', () => ({
  Login: () => <div data-testid="login">Login Component</div>
}));

vi.mock('@/features/auth/Register', () => ({
  Register: () => <div data-testid="register">Register Component</div>
}));

vi.mock('@/features/user/UserDashboard', () => ({
  UserDashboard: () => <div data-testid="user-dashboard">User Dashboard</div>
}));

vi.mock('@/features/admin/AdminDashboard', () => ({
  AdminDashboard: () => <div data-testid="admin-dashboard">Admin Dashboard</div>
}));

vi.mock('@/components/layout/ProtectedLayout', () => ({
  ProtectedLayout: ({ isLoggedIn, isAdmin }: any) => {
    if (!isLoggedIn) return <Navigate to="/login" replace />;
    if (isAdmin) return <Navigate to="/admin/dashboard" replace />;
    return (
      <div data-testid="protected-layout">
        <Outlet />
      </div>
    );
  }
}));

vi.mock('@/components/layout/AdminLayout', () => ({
  AdminLayout: ({ isLoggedIn, isAdmin }: any) => {
    if (!isLoggedIn) return <Navigate to="/login" replace />;
    if (!isAdmin) return <Navigate to="/home" replace />;
    return (
      <div data-testid="admin-layout">
        <Outlet />
      </div>
    );
  }
}));

// Mock other user components
vi.mock('@/features/user/Courses', () => ({
  Courses: () => <div data-testid="courses">Courses</div>
}));

vi.mock('@/features/user/CourseDetail', () => ({
  CourseDetail: () => <div data-testid="course-detail">CourseDetail</div>
}));

vi.mock('@/features/user/Learning', () => ({
  Learning: () => <div data-testid="learning">Learning</div>
}));

vi.mock('@/features/user/Profile', () => ({
  Profile: () => <div data-testid="profile">Profile</div>
}));

vi.mock('@/features/user/PurchaseHistory', () => ({
  PurchaseHistory: () => <div data-testid="purchase-history">PurchaseHistory</div>
}));

vi.mock('@/features/user/Cart', () => ({
  Cart: () => <div data-testid="cart">Cart</div>
}));

vi.mock('@/features/user/Checkout', () => ({
  Checkout: () => <div data-testid="checkout">Checkout</div>
}));

vi.mock('@/features/user/ActivateCourse', () => ({
  ActivateCourse: () => <div data-testid="activate-course">ActivateCourse</div>
}));

vi.mock('@/features/user/Certificates', () => ({
  Certificates: () => <div data-testid="certificates">Certificates</div>
}));

vi.mock('@/features/user/VerificationPage', () => ({
  VerificationPage: () => <div data-testid="verification-page">VerificationPage</div>
}));

vi.mock('@/features/admin/CourseManagement', () => ({
  CourseManagement: () => <div data-testid="course-management">CourseManagement</div>
}));

vi.mock('@/features/admin/UserManagement', () => ({
  UserManagement: () => <div data-testid="user-management">UserManagement</div>
}));

vi.mock('@/features/admin/CategoryManagement', () => ({
  CategoryManagement: () => <div data-testid="category-management">CategoryManagement</div>
}));

vi.mock('@/features/admin/LectureManagement', () => ({
  LectureManagement: () => <div data-testid="lecture-management">LectureManagement</div>
}));

vi.mock('@/features/admin/OrderManagement', () => ({
  OrderManagement: () => <div data-testid="order-management">OrderManagement</div>
}));

describe('App Component', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const renderApp = (initialEntries: string[] = ['/']) => {
    return render(
      <MemoryRouter initialEntries={initialEntries}>
        <App />
      </MemoryRouter>
    );
  };

  it('renders the app without crashing', () => {
    renderApp();
    expect(document.body).toBeTruthy();
  });

  it('redirects to login when not logged in', () => {
    useAuthStore.setState({ isLoggedIn: false, isAdmin: false });
    renderApp();
    // Should navigate to /login, which would show the Login component
    expect(screen.getByTestId('login')).toBeInTheDocument();
  });

  it('redirects to user dashboard when logged in as user', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: false,
      user: { name: 'Test User', email: 'test@example.com', role: 'user' }
    });
    renderApp(['/home']);
    expect(await screen.findByTestId('user-dashboard')).toBeInTheDocument();
  });

  it('redirects to admin dashboard when logged in as admin', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: true,
      user: { name: 'Admin User', email: 'admin@example.com', role: 'admin' }
    });
    renderApp(['/admin/dashboard']);
    expect(await screen.findByTestId('admin-dashboard')).toBeInTheDocument();
  });

  it('redirects logged-in users away from login page', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: false,
      user: { name: 'Test User', email: 'test@example.com', role: 'user' }
    });
    // Navigate to /login
    renderApp(['/login']);
    // Should redirect away from login
    expect(await screen.findByTestId('user-dashboard')).toBeInTheDocument();
  });

  it('redirects logged-in users away from register page', async () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: false,
      user: { name: 'Test User', email: 'test@example.com', role: 'user' }
    });
    renderApp(['/register']);
    expect(await screen.findByTestId('user-dashboard')).toBeInTheDocument();
  });

  it('handles logout by redirecting to login', async () => {
    const { rerender } = renderApp(['/home']);

    // Start logged in
    act(() => {
      useAuthStore.setState({
        isLoggedIn: true,
        isAdmin: false,
        user: { name: 'Test User', email: 'test@example.com', role: 'user' }
      });
    });
    rerender(
      <MemoryRouter initialEntries={['/home']}>
        <App />
      </MemoryRouter>
    );

    // Then logout
    act(() => {
      useAuthStore.setState({
        isLoggedIn: false,
        isAdmin: false,
        user: null
      });
    });
    rerender(
      <MemoryRouter initialEntries={['/home']}>
        <App />
      </MemoryRouter>
    );

    expect(await screen.findByTestId('login')).toBeInTheDocument();
  });

  it('renders protected layout for user routes', () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: false,
      user: { name: 'Test User', email: 'test@example.com', role: 'user' }
    });
    renderApp(['/home']);
    expect(screen.getByTestId('protected-layout')).toBeInTheDocument();
  });

  it('renders admin layout for admin routes', () => {
    useAuthStore.setState({
      isLoggedIn: true,
      isAdmin: true,
      user: { name: 'Admin User', email: 'admin@example.com', role: 'admin' }
    });
    renderApp(['/admin/dashboard']);
    expect(screen.getByTestId('admin-layout')).toBeInTheDocument();
  });
});
