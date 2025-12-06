import { Navigate, Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';

export function AdminLayout(props: { isLoggedIn: boolean; isAdmin: boolean; toggleUserMode: () => void; handleLogout: () => void }) {
  const { isLoggedIn, isAdmin, toggleUserMode, handleLogout } = props;
  if (!isLoggedIn) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar isAdmin={isAdmin} onToggleUserMode={toggleUserMode} onLogout={handleLogout} />
      <main>
        <Outlet />
      </main>
    </div>
  );
}
