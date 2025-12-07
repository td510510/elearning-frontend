import { BookOpen, LayoutDashboard, GraduationCap, User, Settings, Menu, X, ShoppingCart, Award, LogOut, Globe } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCartStore } from '@/store/cartStore';
import { appConfig } from '@/config/app.config';

interface NavbarProps {
  isAdmin?: boolean;
  onToggleUserMode?: () => void;
  onLogout?: () => void;
  isLoggedIn?: boolean;
}

export function Navbar({ isAdmin = false, onToggleUserMode, onLogout, isLoggedIn = true }: NavbarProps) {
  const { t, i18n } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const cartItemsCount = items.length;

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLang);
  };

  const userNavItems = [
    { to: '/dashboard', label: t('common.dashboard'), icon: LayoutDashboard },
    { to: '/courses', label: t('common.courses'), icon: BookOpen },
    { to: '/certificates', label: t('common.certificates'), icon: Award },
    { to: '/profile', label: t('common.profile'), icon: User },
  ];

  const adminNavItems = [
    { to: '/admin', label: t('common.dashboard'), icon: LayoutDashboard },
    { to: '/admin/courses', label: t('common.courses'), icon: BookOpen },
    { to: '/admin/lectures', label: t('common.lectures'), icon: BookOpen },
    { to: '/admin/videos', label: t('common.videos'), icon: BookOpen },
    { to: '/admin/categories', label: t('common.categories'), icon: LayoutDashboard },
    { to: '/admin/users', label: t('common.users'), icon: User },
    { to: '/admin/orders', label: t('common.orders'), icon: ShoppingCart },
  ];

  const navItems = isLoggedIn ? (isAdmin ? adminNavItems : userNavItems) : [];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link to={isLoggedIn ? (isAdmin ? '/admin' : '/dashboard') : '/'} className="flex items-center gap-2">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-blue-600">{isAdmin ? t('common.adminPanel') : appConfig.appName}</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.slice(0, 4).map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/admin' || item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              title="Switch Language"
            >
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium">{i18n.language === 'en' ? 'VI' : 'EN'}</span>
            </button>

            {isLoggedIn && !isAdmin && (
              <Link
                to="/cart"
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ShoppingCart className="w-6 h-6 text-gray-600" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            )}

            {isLoggedIn && onToggleUserMode && (
              <button
                onClick={onToggleUserMode}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              >
                <Settings className="w-4 h-4" />
                <span>{isAdmin ? t('common.switchToUser') : t('common.switchToAdmin')}</span>
              </button>
            )}

            {isLoggedIn && onLogout && (
              <button
                onClick={onLogout}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>{t('common.logout')}</span>
              </button>
            )}

            {!isLoggedIn && (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <User className="w-4 h-4" />
                <span>{t('common.login')}</span>
              </Link>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/admin' || item.to === '/dashboard'}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`
                  }
                >
                  <Icon className="w-5 h-5" />
                  {item.label}
                </NavLink>
              );
            })}
            <button
              onClick={() => {
                toggleLanguage();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <Globe className="w-5 h-5" />
              Switch Language ({i18n.language === 'en' ? 'Tiếng Việt' : 'English'})
            </button>
            {isLoggedIn && onToggleUserMode && (
              <button
                onClick={() => {
                  onToggleUserMode();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <Settings className="w-5 h-5" />
                {isAdmin ? t('common.switchToUser') : t('common.switchToAdmin')}
              </button>
            )}
            {isLoggedIn && onLogout && (
              <button
                onClick={() => {
                  onLogout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <LogOut className="w-5 h-5" />
                {t('common.logout')}
              </button>
            )}
            {!isLoggedIn && (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <User className="w-5 h-5" />
                {t('common.login')}
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
