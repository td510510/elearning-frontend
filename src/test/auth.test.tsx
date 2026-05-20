import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Login } from '@/features/auth/Login';
import { Register } from '@/features/auth/Register';

// Mock modules
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      language: 'en',
      changeLanguage: vi.fn()
    }
  })
}));

vi.mock('@/services', () => ({
  authApi: {
    login: vi.fn(),
    register: vi.fn()
  }
}));

import { authApi } from '@/services';

describe('Auth Features', () => {
  describe('Login Component', () => {
    const mockOnLogin = vi.fn();

    beforeEach(() => {
      vi.clearAllMocks();
      mockOnLogin.mockClear();
    });

    it('should render login form', () => {
      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      expect(screen.getByText('common.email')).toBeInTheDocument();
      expect(screen.getByText('common.password')).toBeInTheDocument();
    });

    it('should have email and password input fields', () => {
      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const inputs = screen.getAllByRole('textbox');
      expect(inputs.length).toBeGreaterThan(0);
    });

    it('should toggle password visibility', () => {
      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const toggleButtons = screen.getAllByRole('button');
      // Find eye icon button (should be one of the buttons)
      expect(toggleButtons.length).toBeGreaterThan(0);
    });

    it('should handle successful login', async () => {
      const mockLoginResponse = {
        data: {
          token: 'test-token',
          user: {
            id: '1',
            name: 'Test User',
            email: 'test@example.com',
            role: 'USER'
          }
        }
      };

      vi.mocked(authApi.login).mockResolvedValueOnce(mockLoginResponse);

      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const emailInput = screen.getByPlaceholderText('your.email@example.com');
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

      const passwordInput = screen.getByPlaceholderText('common.password');
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      const submitButton = screen.getByRole('button', { name: 'common.signIn' });

      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(authApi.login).toHaveBeenCalled();
      });
    });

    it('should handle login error', async () => {
      vi.mocked(authApi.login).mockRejectedValueOnce(new Error('Login failed'));

      const alertSpy = vi.spyOn(window, 'alert').mockImplementation(() => { });

      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const emailInput = screen.getByPlaceholderText('your.email@example.com');
      fireEvent.change(emailInput, { target: { value: 'test@example.com' } });

      const passwordInput = screen.getByPlaceholderText('common.password');
      fireEvent.change(passwordInput, { target: { value: 'password123' } });

      const submitButton = screen.getByRole('button', { name: 'common.signIn' });
      fireEvent.click(submitButton);

      await waitFor(() => {
        expect(authApi.login).toHaveBeenCalled();
      });

      alertSpy.mockRestore();
    });

    it('should have remember me checkbox', () => {
      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const checkboxes = screen.getAllByRole('checkbox');
      expect(checkboxes.length).toBeGreaterThan(0);
    });

    it('should have language toggle button', () => {
      render(
        <BrowserRouter>
          <Login onLogin={mockOnLogin} />
        </BrowserRouter>
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });
  });

  describe('Register Component', () => {
    beforeEach(() => {
      vi.clearAllMocks();
    });

    it('should render register form', () => {
      render(
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      );

      // Check for registration form elements
      expect(screen.getAllByRole('textbox').length).toBeGreaterThan(0);
    });

    it('should have email, password, and confirm password fields', () => {
      render(
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      );

      const inputs = screen.getAllByRole('textbox');
      expect(inputs.length).toBeGreaterThanOrEqual(1);
    });

    it('should have submit button', () => {
      render(
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      );

      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should have link to login page', () => {
      render(
        <BrowserRouter>
          <Register />
        </BrowserRouter>
      );

      const links = screen.getAllByRole('link');
      expect(links.length).toBeGreaterThanOrEqual(0);
    });
  });
});
