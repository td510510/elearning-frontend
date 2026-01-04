import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { CourseCard } from '@/components/common/CourseCard';
import { useTranslation } from 'react-i18next';
import { courseApi } from '@/services/course.api';
import { find } from 'lodash';
import type { Course } from '@/types';

export function Courses() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const categories = ['All', 'Web Development', 'Data Science', 'Design', 'Mobile Development', 'Marketing', 'Cloud Computing'];
  const levels = ['All', 'beginner', 'intermediate', 'advanced'];

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await courseApi.getCourses({
          search: searchQuery || undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
        });
        const allCoursesResponse = response.data;
        const enrolledResponse = await courseApi.getEnrolledCourses() as { data: Course[] };
        const enrolled = enrolledResponse.data || [];
        const combinedCourses = allCoursesResponse.map(item => ({
          ...item,
          ...find(enrolled, { course_id: item.id })
        }));
        setCourses(combinedCourses);
      } catch (err: any) {
        console.error('Failed to fetch courses:', err);
        setError(err.response?.data?.message || 'Failed to load courses');
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [searchQuery, selectedCategory]);

  // Helper function to translate hardcoded categories/levels if they match known keys, 
  // otherwise just return the text (or you could add them to translation files)
  // For now, let's keep it simple: 'All' -> t('coursesPage.all')
  const translateOption = (option: string) => {
    if (option === 'All') return t('coursesPage.all');
    if (['beginner', 'intermediate', 'advanced'].includes(option)) return t(`levels.${option}`);
    if (categories.includes(option) && option !== 'All') return t(`categories.${option}`);
    return option;
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.category.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || course.category.name === selectedCategory;
    const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('coursesPage.exploreTitle')}</h1>
        <p className="text-gray-600">{t('coursesPage.exploreSubtitle')}</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div className="mb-8">
        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={t('coursesPage.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-gray-700 mb-2">{t('coursesPage.category')}</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{translateOption(cat)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 mb-2">{t('coursesPage.level')}</label>
            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {levels.map(level => (
                <option key={level} value={level}>{translateOption(level)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <div className="mb-6">
        <p className="text-gray-600">
          {t('coursesPage.showing')} {filteredCourses.length} {t('dashboard.courses')}
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="border border-gray-200 rounded-lg p-4 animate-pulse">
              <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
              <div className="bg-gray-200 h-4 rounded mb-2"></div>
              <div className="bg-gray-200 h-4 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourses.map(course => (
              <CourseCard
                key={course.id}
                course={course}
                showProgress
                onClick={() => navigate(`/courses/${course.id}`)}
              />
            ))}
          </div>
          {filteredCourses.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-600">{t('coursesPage.noCoursesFound')}</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
