import { Navigate, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function ProtectedLayout(props: { isLoggedIn: boolean; isAdmin: boolean; handleLogout: () => void }) {
  const { isLoggedIn, isAdmin, handleLogout } = props;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (isAdmin) return <Navigate to="/admin/dashboard" replace />;
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar isAdmin={isAdmin} onLogout={handleLogout} />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
