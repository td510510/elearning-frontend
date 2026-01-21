import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, Eye, EyeOff, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { authApi } from '@/services';
import type { LoginResponse, AuthUser } from '@/types';

interface LoginProps {
  onLogin: ({
    token,
    asAdmin,
    user,
  }: {
    token?: string | null;
    asAdmin?: boolean;
    user?: AuthUser | null;
  }) => void;
}

const ROLES = {
  ADMIN: 'ADMIN',
  USER: 'USER',
};

export function Login({ onLogin }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vi' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await authApi.login({ email, password }) as LoginResponse;

      // Check user role from response
      const isAdmin = res?.data?.user?.role === ROLES.ADMIN;
      onLogin({ asAdmin: isAdmin, user: res?.data?.user || null, token: res?.data?.token });
      navigate(isAdmin ? '/admin/dashboard' : '/home', { replace: true });
    } catch {
      alert(t('login failed'));
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-full mb-4">
            <GraduationCap className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-gray-900 mb-2">{t('auth.welcomeBack')}</h1>
          <p className="text-gray-600 mb-4">{t('dashboard.continueJourney')}</p>

          <button
            onClick={toggleLanguage}
            className="inline-flex items-center gap-2 px-3 py-2 bg-white/50 hover:bg-white rounded-full text-gray-700 transition-colors shadow-sm text-sm cursor-pointer"
          >
            <Globe className="w-4 h-4" />
            <span>{i18n.language === 'en' ? 'Tiếng Việt' : 'English'}</span>
          </button>
        </div>
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-gray-700 mb-2">{t('common.email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-gray-700 mb-2">{t('common.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('common.password')}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-gray-700">{t('common.rememberMe')}</span>
              </label>
              <button type="button" className="text-blue-600 hover:text-blue-700 cursor-pointer">
                {t('common.forgotPassword')}
              </button>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              {t('common.signIn')}
            </button>
          </form>
          <div className="mt-6 text-center">
            <p className="text-gray-600">
              {t('common.noAccount')}{' '}
              <button
                onClick={() => navigate('/register')}
                className="text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                {t('common.signUp')}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
