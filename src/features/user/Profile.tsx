import { Mail, Calendar, Award, BookOpen, Edit } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { userApi } from '@/services/user.api';
import type { UserProfile } from '@/types';
import { formatDate } from '@/utils/formatDate';

export function Profile() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await userApi.getProfile();
        setProfile(response.data);
      } catch (err: any) {
        console.error('Error fetching profile:', err);
        setError(err.response?.data?.message || t('profile.errorLoading'));
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [t]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('profile.loadFailed')}</p>
      </div>
    );
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase();
  };

  const purchasedCourses = profile.purchased_courses?.courses || [];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">
            {profile.image ? (
              <img src={profile.image} alt={profile.name} className="w-24 h-24 rounded-full object-cover" />
            ) : (
              getInitials(profile.name)
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-gray-900">{profile.name}</h1>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Edit className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="space-y-2 text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>{profile.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>{t('profile.joined')} {formatDate(profile.created_at)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-600">{t('profile.enrolledCourses')}</p>
              <p className="text-gray-900">{profile.purchased_courses?.count || 0}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-600">{t('profile.cartItems')}</p>
              <p className="text-gray-900">{profile.cart_count}</p>
            </div>
          </div>
        </div>
        {/* <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-600">{t('profile.role')}</p>
              <p className="text-gray-900 capitalize">{profile.role.toLowerCase()}</p>
            </div>
          </div>
        </div> */}
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-gray-900 mb-6">{t('profile.purchasedCourses')}</h2>
        {purchasedCourses.length === 0 ? (
          <p className="text-gray-600">{t('profile.noPurchasedCourses')}</p>
        ) : (
          <div className="space-y-4">
            {purchasedCourses.map(course => (
              <div key={course.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start gap-4">
                  <img src={course.thumbnail} alt={course.title} className="w-32 h-20 object-cover rounded-lg" />
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="text-gray-900 mb-1">{course.title}</h3>
                        <p className="text-gray-600 mb-2">{t('common.by')} {course.instructor}</p>
                        <p className="text-sm text-gray-500">{t('common.level')}: {t(`levels.${course.level.toLowerCase()}`)}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${course.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-gray-100 text-gray-800'
                        }`}>
                        {t(`admin.courses.status.${course.status.toLowerCase()}`)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mt-3">
                      <button
                        onClick={() => navigate(`/learning/${course.course_id}`)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm cursor-pointer"
                      >
                        {t('profile.continueLearning')}
                      </button>
                      <span className="text-gray-600 text-sm">{t('profile.purchased')}: {formatDate(course.updated_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
