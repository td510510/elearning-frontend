import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { courses } from '@/data/mockData';
import { CourseCard } from '@/components/common/CourseCard';
import { useTranslation } from 'react-i18next';

export function Courses() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLevel, setSelectedLevel] = useState('All');
  const navigate = useNavigate();
  const { t } = useTranslation();

  const categories = ['All', 'Web Development', 'Data Science', 'Design', 'Mobile Development', 'Marketing', 'Cloud Computing'];
  const levels = ['All', 'Beginner', 'Intermediate', 'Advanced'];

  // Helper function to translate hardcoded categories/levels if they match known keys, 
  // otherwise just return the text (or you could add them to translation files)
  // For now, let's keep it simple: 'All' -> t('coursesPage.all')
  const translateOption = (option: string) => {
    if (option === 'All') return t('coursesPage.all');
    if (['Beginner', 'Intermediate', 'Advanced'].includes(option)) return t(`levels.${option}`);
    if (categories.includes(option) && option !== 'All') return t(`categories.${option}`);
    return option;
  };

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || course.category === selectedCategory;
    const matchesLevel = selectedLevel === 'All' || course.level === selectedLevel;
    return matchesSearch && matchesCategory && matchesLevel;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('coursesPage.exploreTitle')}</h1>
        <p className="text-gray-600">{t('coursesPage.exploreSubtitle')}</p>
      </div>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map(course => (
          <CourseCard
            key={course.id}
            course={course}
            showProgress={course.isEnrolled}
            onClick={() => navigate(`/courses/${course.id}`)}
          />
        ))}
      </div>
      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-600">{t('coursesPage.noCoursesFound')}</p>
        </div>
      )}
    </div>
  );
}
