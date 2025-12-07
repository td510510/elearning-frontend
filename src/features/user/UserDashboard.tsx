import { BookOpen, Clock, Award, TrendingUp, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { courses, users } from '@/data/mockData';
import { CourseCard } from '@/components/common/CourseCard';
import { useTranslation } from 'react-i18next';

export function UserDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const currentUser = users[0]; // Lấy user đầu tiên làm mẫu (John Smith)

  const enrolledCourses = courses.filter(c => c.isEnrolled);
  const totalLearningHours = 127;
  const coursesCompleted = 2;
  const certificatesEarned = 2;

  const continueLearning = enrolledCourses.filter(c => (c.progress || 0) > 0 && (c.progress || 0) < 100);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('dashboard.welcomeUser', { name: currentUser.name })}</h1>
        <p className="text-gray-600">{t('dashboard.continueJourney')}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-500" />
          </div>
          <p className="text-gray-600 mb-1">{t('dashboard.enrolledCourses')}</p>
          <p className="text-gray-900">{enrolledCourses.length}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('dashboard.learningHours')}</p>
          <p className="text-gray-900">{totalLearningHours}h</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('dashboard.completed')}</p>
          <p className="text-gray-900">{coursesCompleted} {t('dashboard.courses')}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('dashboard.certificates')}</p>
          <p className="text-gray-900">{certificatesEarned}</p>
        </div>
      </div>
      {continueLearning.length > 0 && (
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-gray-900">{t('dashboard.continueLearning')}</h2>
            <button
              onClick={() => navigate('/courses')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
            >
              {t('dashboard.viewAll')}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {continueLearning.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                showProgress
                onClick={() => navigate(`/courses/${course.id}`)}
              />
            ))}
          </div>
        </div>
      )}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-gray-900">{t('dashboard.recommended')}</h2>
          <button
            onClick={() => navigate('/courses')}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700"
          >
            {t('dashboard.browseAll')}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.filter(c => !c.isEnrolled).slice(0, 3).map(course => (
            <CourseCard
              key={course.id}
              course={course}
              onClick={() => navigate(`/courses/${course.id}`)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
