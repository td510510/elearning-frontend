import { BookOpen, Award, TrendingUp, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { CourseCard } from '@/components/common/CourseCard';
import { useTranslation } from 'react-i18next';
import { userApi, courseApi } from '@/services';
import type { UserProfile, Course } from '@/types';

// interface Certificate {
//   id: string;
//   courseName: string;
//   issueDate: string;
//   certificateUrl?: string;
// }

export function UserDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [recommendedCourses, setRecommendedCourses] = useState<Course[]>([]);
  // const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch user profile
        const profileResponse = await userApi.getProfile();
        setUserProfile(profileResponse.data);

        // Fetch enrolled courses
        const enrolledResponse = await courseApi.getEnrolledCourses() as { data: Course[] };
        const enrolled = enrolledResponse.data || [];
        setEnrolledCourses(enrolled);

        // Fetch all courses for recommendations
        const allCoursesResponse = await courseApi.getCourses({ limit: 100 }) as { data: Course[] };
        const notEnrolledCourses = (allCoursesResponse.data || []).filter(
          (course: Course) => !enrolled.some(ec => ec.id === course.id)
        );
        setRecommendedCourses(notEnrolledCourses.slice(0, 3));

        // Fetch certificates
        // const certificatesResponse = await userApi.getCertificates() as { data: Certificate[] };
        // setCertificates(certificatesResponse.data || []);
        // setCertificates([]);
      } catch (err) {
        console.error('Error fetching dashboard data:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to load dashboard';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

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

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
      </div>
    );
  }

  const continueLearning = enrolledCourses.filter(c => {
    const percentage = typeof c.completed_percentage === 'number' ? c.completed_percentage : 0;
    return percentage > 0 && percentage < 100;
  });
  const coursesCompleted = enrolledCourses.filter(c => {
    const percentage = typeof c.completed_percentage === 'number' ? c.completed_percentage : 0;
    return percentage === 100;
  }).length;
  // const certificatesEarned = certificates.length;

  // Calculate total learning hours from courses
  // const totalLearningHours = enrolledCourses.reduce((sum, course) => {
  //   const duration = typeof course.duration === 'number' ? course.duration : 0;
  //   return sum + duration;
  // }, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">
          {t('dashboard.welcomeUser', { name: userProfile?.name || 'User' })}
        </h1>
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
        {/* <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('dashboard.learningHours')}</p>
          <p className="text-gray-900">{totalLearningHours}h</p>
        </div> */}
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
          <p className="text-gray-900">{coursesCompleted}</p>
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
          {recommendedCourses.map(course => (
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
