import { BookOpen, LayoutDashboard, GraduationCap, User, Settings, Menu, X, ShoppingCart, Award, LogOut, Globe, CreditCard, ChevronDown, type LucideIcon } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/store/authStore';
import { cartApi } from '@/services/order.api';
import { appConfig } from '@/config/app.config';

interface NavbarProps {
  isAdmin?: boolean;
  onToggleUserMode?: () => void;
  onLogout?: () => void;
  isLoggedIn?: boolean;
}

interface NavItem {
  to?: string;
  label: string;
  icon: LucideIcon;
  children?: NavItem[];
}

export function Navbar({ isAdmin = false, onToggleUserMode, onLogout, isLoggedIn = true }: NavbarProps) {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const { user } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdown(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Fetch cart count from API when user is logged in
  useEffect(() => {
    if (!user || !isLoggedIn || isAdmin) return;

    const fetchCartCount = async () => {
      try {
        const response = await cartApi.getCart() as { data: { total_items: number } };
        setCartItemsCount(response.data.total_items || 0);
      } catch (err) {
        console.error('Error fetching cart count:', err);
        setCartItemsCount(0);
      }
    };

    fetchCartCount();
  }, [user, isLoggedIn, isAdmin]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLang);
  };

  const toggleDropdown = (label: string) => {
    setOpenDropdown(prev => (prev === label ? null : label));
  };

  // ... (items definitions) ...

  const userNavItems: NavItem[] = [
    { to: '/home', label: t('common.dashboard'), icon: LayoutDashboard },
    { to: '/courses', label: t('common.courses'), icon: BookOpen },
    {
      label: t('common.account'),
      icon: User,
      children: [
        { to: '/profile', label: t('common.profile'), icon: User },
        { to: '/certificates', label: t('common.certificates'), icon: Award },
        { to: '/purchase-history', label: t('common.purchaseHistory'), icon: CreditCard },
      ]
    },
  ];

  const adminNavItems: NavItem[] = [
    { to: '/admin/dashboard', label: t('common.dashboard'), icon: LayoutDashboard },
    {
      label: t('common.courseManagement'),
      icon: BookOpen,
      children: [
        { to: '/admin/courses', label: t('common.courses'), icon: BookOpen },
        { to: '/admin/categories', label: t('common.categories'), icon: LayoutDashboard },
        { to: '/admin/lectures', label: t('common.lectures'), icon: BookOpen },
        { to: '/admin/videos', label: t('common.videos'), icon: BookOpen },
      ]
    },
    { to: '/admin/users', label: t('common.users'), icon: User },
    { to: '/admin/orders', label: t('common.orders'), icon: ShoppingCart },
  ];

  const navItems = isLoggedIn ? (isAdmin ? adminNavItems : userNavItems) : [];

  const handleToggleMobileMenu = () => setMobileMenuOpen(prev => !prev);
  const handleCloseMobileMenu = () => setMobileMenuOpen(false);

  const handleMobileExpand = (label: string) => {
    setMobileExpanded(prev => (prev === label ? null : label));
  };

  const handleSwitchLanguage = () => {
    toggleLanguage();
    setMobileMenuOpen(false);
  };

  const handleToggleUserMode = () => {
    if (onToggleUserMode) {
      onToggleUserMode();
      setMobileMenuOpen(false);
    }
  };

  const handleLogoutMobile = () => {
    if (onLogout) {
      onLogout();
      setMobileMenuOpen(false);
    }
  };

  const handleCloseDropdown = () => setOpenDropdown(null);

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 relative z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-4">
            <Link to={isLoggedIn ? (isAdmin ? '/admin/dashboard' : '/dashboard') : '/'} className="flex items-center gap-2 whitespace-nowrap">
              <GraduationCap className="w-8 h-8 text-blue-600" />
              <span className="text-blue-600 font-bold">{isAdmin ? t('common.adminPanel') : appConfig.appName}</span>
            </Link>

            <div className="hidden md:flex items-center gap-1">
              {navItems.map((item, index) => {
                const Icon = item.icon;

                if (item.children) {
                  const isActive = item.children.some(child => child.to === location.pathname);
                  const isOpen = openDropdown === item.label;

                  return (
                    <div key={index} className="relative" ref={isOpen ? dropdownRef : null}>
                      <button
                        onClick={() => toggleDropdown(item.label)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${isActive || isOpen ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`}
                      >
                        <Icon className="w-5 h-5" />
                        {item.label}
                        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {isOpen && (
                        <div className="absolute top-full left-0 w-56 bg-white shadow-lg rounded-xl py-2 border border-gray-100 mt-1">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.to}
                              to={child.to!}
                              onClick={handleCloseDropdown}
                              className={({ isActive }) =>
                                `flex items-center gap-2 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-blue-600 whitespace-nowrap ${isActive ? 'bg-blue-50 text-blue-600' : ''}`
                              }
                            >
                              <child.icon className="w-4 h-4" />
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to!}
                    end={item.to === '/admin/dashboard' || item.to === '/dashboard'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 rounded-lg transition-colors whitespace-nowrap ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </NavLink>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-2 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors whitespace-nowrap"
              title="Switch Language"
            >
              <Globe className="w-5 h-5" />
              <span className="text-sm font-medium">{i18n.language === 'en' ? 'VI' : 'EN'}</span>
            </button>

            {isLoggedIn && !isAdmin && (
              <Link
                to="/cart"
                className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
                title={t('cart.title')}
              >
                <ShoppingCart className="w-6 h-6 text-gray-600" />
                {cartItemsCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-xs">
                    {cartItemsCount}
                  </span>
                )}
              </Link>
            )}

            {isLoggedIn && onLogout && (
              <button
                onClick={onLogout}
                className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors whitespace-nowrap"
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
              onClick={handleToggleMobileMenu}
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
            {navItems.map((item, index) => {
              const Icon = item.icon;

              if (item.children) {
                const isExpanded = mobileExpanded === item.label;
                return (
                  <div key={index}>
                    <button
                      onClick={() => handleMobileExpand(item.label)}
                      className="w-full flex items-center justify-between px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
                    >
                      <div className="flex items-center gap-2">
                        <Icon className="w-5 h-5" />
                        {item.label}
                      </div>
                      <ChevronDown className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    </button>
                    {isExpanded && (
                      <div className="pl-4 space-y-1 mt-1">
                        {item.children.map((child) => (
                          <NavLink
                            key={child.to}
                            to={child.to!}
                            onClick={handleCloseMobileMenu}
                            className={({ isActive }) =>
                              `w-full flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isActive ? 'bg-blue-50 text-blue-600' : 'text-gray-600 hover:bg-gray-50'}`
                            }
                          >
                            <child.icon className="w-4 h-4" />
                            {child.label}
                          </NavLink>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <NavLink
                  key={item.to}
                  to={item.to!}
                  end={item.to === '/admin/dashboard' || item.to === '/dashboard'}
                  onClick={handleCloseMobileMenu}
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
              onClick={handleSwitchLanguage}
              className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
            >
              <Globe className="w-5 h-5" />
              Switch Language ({i18n.language === 'en' ? 'Tiếng Việt' : 'English'})
            </button>
            {isLoggedIn && onToggleUserMode && (
              <button
                onClick={handleToggleUserMode}
                className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <Settings className="w-5 h-5" />
                {isAdmin ? t('common.switchToUser') : t('common.switchToAdmin')}
              </button>
            )}
            {isLoggedIn && onLogout && (
              <button
                onClick={handleLogoutMobile}
                className="w-full flex items-center gap-2 px-4 py-2 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                <LogOut className="w-5 h-5" />
                {t('common.logout')}
              </button>
            )}
            {!isLoggedIn && (
              <Link
                to="/login"
                onClick={handleCloseMobileMenu}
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
