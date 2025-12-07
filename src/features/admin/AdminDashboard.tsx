import { Users, BookOpen, DollarSign, TrendingUp, ArrowUp, ArrowDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { courses, users } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function AdminDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const totalStudents = users.filter(u => u.role === 'student').length;
  const totalCourses = courses.length;
  const totalRevenue = 125840;
  const activeStudents = users.filter(u => u.status === 'active').length;

  const recentEnrollments = [
    { student: 'John Smith', course: 'Web Development Bootcamp', date: t('admin.dashboard.hoursAgo', { count: 2 }) },
    { student: 'Emily Davis', course: 'Data Science & ML', date: t('admin.dashboard.hoursAgo', { count: 5 }) },
    { student: 'Robert Johnson', course: 'UI/UX Design', date: t('admin.dashboard.dayAgo', { count: 1 }) },
  ];

  const topCourses = courses.sort((a, b) => b.enrolled - a.enrolled).slice(0, 5);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('admin.dashboard.title')}</h1>
        <p className="text-gray-600">{t('admin.dashboard.subtitle')}</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <ArrowUp className="w-4 h-4" />
              <span>12%</span>
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('admin.dashboard.totalStudents')}</p>
          <p className="text-gray-900">{totalStudents.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-purple-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <ArrowUp className="w-4 h-4" />
              <span>8%</span>
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('admin.dashboard.totalCourses')}</p>
          <p className="text-gray-900">{totalCourses}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <ArrowUp className="w-4 h-4" />
              <span>23%</span>
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('admin.dashboard.totalRevenue')}</p>
          <p className="text-gray-900">${totalRevenue.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-orange-600" />
            </div>
            <div className="flex items-center gap-1 text-red-600">
              <ArrowDown className="w-4 h-4" />
              <span>3%</span>
            </div>
          </div>
          <p className="text-gray-600 mb-1">{t('admin.dashboard.activeStudents')}</p>
          <p className="text-gray-900">{activeStudents}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-gray-900 mb-6">{t('admin.dashboard.recentEnrollments')}</h2>
          <div className="space-y-4">
            {recentEnrollments.map((enrollment, index) => (
              <div key={index} className="flex items-start justify-between pb-4 border-b border-gray-100 last:border-0">
                <div>
                  <p className="text-gray-900 mb-1">{enrollment.student}</p>
                  <p className="text-gray-600">{enrollment.course}</p>
                </div>
                <span className="text-gray-600">{enrollment.date}</span>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/admin/users')} className="mt-4 text-blue-600 hover:text-blue-700 w-full text-center">{t('admin.dashboard.viewAllStudents')}</button>
        </div>
        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
          <h2 className="text-gray-900 mb-6">{t('admin.dashboard.topPerformingCourses')}</h2>
          <div className="space-y-4">
            {topCourses.map((course, index) => (
              <div key={course.id} className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600">#{index + 1}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-gray-900 truncate">{course.title}</p>
                  <p className="text-gray-600">{course.enrolled.toLocaleString()} {t('courseDetail.students')}</p>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-gray-900">{course.rating}</span>
                  <span className="text-yellow-500">★</span>
                </div>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/admin/courses')} className="mt-4 text-blue-600 hover:text-blue-700 w-full text-center">{t('admin.dashboard.viewAllCourses')}</button>
        </div>
      </div>
    </div>
  );
}
