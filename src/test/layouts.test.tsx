import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ProtectedLayout } from '@/components/layout/ProtectedLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';

// Mock Navbar component
vi.mock('@/components/layout/Navbar', () => ({
  Navbar: ({ isAdmin, onLogout }: any) => (
    <nav data-testid="navbar">
      <button onClick={onLogout} data-testid="logout-btn">
        Logout
      </button>
      <span data-testid="admin-indicator">{isAdmin ? 'Admin' : 'User'}</span>
    </nav>
  )
}));

describe('Layout Components', () => {
  describe('ProtectedLayout', () => {
    it('should render navbar and outlet when logged in as user', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<ProtectedLayout isLoggedIn={true} isAdmin={false} handleLogout={vi.fn()} />}
            >
              <Route index element={<div data-testid="child-route">Child Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByTestId('navbar')).toBeInTheDocument();
    });

    it('should redirect to login when not logged in', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<ProtectedLayout isLoggedIn={false} isAdmin={false} handleLogout={vi.fn()} />}
            />
            <Route path="/login" element={<div data-testid="login-page">Login</div>} />
          </Routes>
        </MemoryRouter>
      );

      // The Navigate component redirects
      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    });

    it('should redirect to admin dashboard when user is admin', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<ProtectedLayout isLoggedIn={true} isAdmin={true} handleLogout={vi.fn()} />}
            />
            <Route path="/admin/dashboard" element={<div data-testid="admin-dashboard">Admin</div>} />
          </Routes>
        </MemoryRouter>
      );

      // Should redirect away, so navbar shouldn't be visible
      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    });

    it('should call handleLogout when logout button is clicked', async () => {
      const handleLogout = vi.fn();
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<ProtectedLayout isLoggedIn={true} isAdmin={false} handleLogout={handleLogout} />}
            >
              <Route index element={<div>Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      const logoutBtn = screen.getByTestId('logout-btn');
      expect(logoutBtn).toBeInTheDocument();
      fireEvent.click(logoutBtn);
      expect(handleLogout).toHaveBeenCalled();
    });

    it('should indicate user role in navbar', () => {
      render(
        <MemoryRouter initialEntries={['/']}>
          <Routes>
            <Route
              path="/"
              element={<ProtectedLayout isLoggedIn={true} isAdmin={false} handleLogout={vi.fn()} />}
            >
              <Route index element={<div>Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByTestId('admin-indicator')).toHaveTextContent('User');
    });
  });

  describe('AdminLayout', () => {
    it('should render navbar and outlet when logged in as admin', () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={<AdminLayout isLoggedIn={true} isAdmin={true} handleLogout={vi.fn()} />}
            >
              <Route index element={<div data-testid="admin-content">Admin Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByTestId('navbar')).toBeInTheDocument();
    });

    it('should redirect to login when not logged in', () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={<AdminLayout isLoggedIn={false} isAdmin={false} handleLogout={vi.fn()} />}
            />
            <Route path="/login" element={<div data-testid="login-page">Login</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    });

    it('should redirect when user is not admin', () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={<AdminLayout isLoggedIn={true} isAdmin={false} handleLogout={vi.fn()} />}
            />
            <Route path="/home" element={<div data-testid="home-page">Home</div>} />
          </Routes>
        </MemoryRouter>
      );

      expect(screen.queryByTestId('navbar')).not.toBeInTheDocument();
    });

    it('should indicate admin role in navbar', () => {
      render(
        <MemoryRouter initialEntries={['/admin']}>
          <Routes>
            <Route
              path="/admin"
              element={<AdminLayout isLoggedIn={true} isAdmin={true} handleLogout={vi.fn()} />}
            >
              <Route index element={<div>Content</div>} />
            </Route>
          </Routes>
        </MemoryRouter>
      );

      expect(screen.getByTestId('admin-indicator')).toHaveTextContent('Admin');
    });
  });
});
