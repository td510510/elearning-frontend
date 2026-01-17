import { useAuthStore, type User } from '@/store/authStore';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '@/features/auth/Login';
import { Register } from '@/features/auth/Register';
import { UserDashboard } from '@/features/user/UserDashboard';
import { Courses } from '@/features/user/Courses';
import { CourseDetail } from '@/features/user/CourseDetail';
import { Learning } from '@/features/user/Learning';
import { Profile } from '@/features/user/Profile';
import { PurchaseHistory } from '@/features/user/PurchaseHistory';
import { Cart } from '@/features/user/Cart';
import { Checkout } from '@/features/user/Checkout';
import { ActivateCourse } from '@/features/user/ActivateCourse';
import { Certificates } from '@/features/user/Certificates';
import { VerificationPage } from '@/features/user/VerificationPage';
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { CourseManagement } from '@/features/admin/CourseManagement';
import { UserManagement } from '@/features/admin/UserManagement';
import { CategoryManagement } from '@/features/admin/CategoryManagement';
import { LectureManagement } from '@/features/admin/LectureManagement';
import { VideoManagement } from '@/features/admin/VideoManagement';
import { OrderManagement } from '@/features/admin/OrderManagement';
import { ProtectedLayout } from '@/components/layout/ProtectedLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import type { AuthUser } from './types';

// Layouts are now in components/layout

export default function App() {
  const { isLoggedIn, isAdmin, login, logout } = useAuthStore();

  const handleLogin = ({ token, asAdmin, user }: { token?: string | null; asAdmin?: boolean; user?: AuthUser | null }) => login({ token, asAdmin, user: user as User | undefined });
  const handleLogout = () => logout();

  const handleNavigate = (isLoggedIn: boolean, isAdmin: boolean) => {
    if (isLoggedIn) {
      return isAdmin ? '/admin/dashboard' : '/home';
    } else {
      return '/login';
    }
  };

  return (
    <Routes>
      {/* Root redirect based on auth */}
      <Route
        path="/"
        element={<Navigate to={handleNavigate(isLoggedIn, isAdmin)} replace />}
      />

      {/* Auth routes */}
      <Route path="/login" element={
        isLoggedIn ? <Navigate to={handleNavigate(isLoggedIn, isAdmin)} replace /> : <Login onLogin={handleLogin} />
      } />
      <Route path="/register" element={
        isLoggedIn ? <Navigate to={handleNavigate(isLoggedIn, isAdmin)} replace /> : <Register />
      } />

      {/* User protected routes */}
      <Route element={<ProtectedLayout isLoggedIn={isLoggedIn} isAdmin={isAdmin} handleLogout={handleLogout} />}>
        <Route path="/home" element={<UserDashboard />} />
        <Route path="/courses" element={<Courses />} />
        <Route path="/courses/:courseId" element={<CourseDetail />} />
        <Route path="/learning/:courseId" element={<Learning />} />
        <Route path="/activate/:courseId" element={<ActivateCourse />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/purchase-history" element={<PurchaseHistory />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/certificates" element={<Certificates />} />
      </Route>

      {/* Public routes */}
      <Route path="/verify/:certificateId" element={<VerificationPage />} />

      {/* Admin protected routes */}
      <Route path="/admin" element={<AdminLayout isLoggedIn={isLoggedIn} isAdmin={isAdmin} handleLogout={handleLogout} />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="courses" element={<CourseManagement />} />
        <Route path="users" element={<UserManagement />} />
        <Route path="categories" element={<CategoryManagement />} />
        <Route path="lectures" element={<LectureManagement />} />
        <Route path="videos" element={<VideoManagement />} />
        <Route path="orders" element={<OrderManagement />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to={handleNavigate(isLoggedIn, isAdmin)} replace />} />
    </Routes>
  );
}
