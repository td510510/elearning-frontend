import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { CourseCard } from '@/components/common/CourseCard';
import { useTranslation } from 'react-i18next';
import { courseApi } from '@/services/course.api';
import type { Course } from '@/types';

interface Category {
  id: number;
  name: string;
}

export function Courses() {
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | number>('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [courses, setCourses] = useState<Course[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState<any>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();

  const levels = ['beginner', 'intermediate', 'advanced'];

  // Fetch enrolled courses on mount
  useEffect(() => {
    const fetchEnrolledCourses = async () => {
      try {
        const response = await courseApi.getEnrolledCourses() as { data: Course[] };
        setEnrolledCourses(response.data || []);
      } catch (err) {
        console.error('Failed to fetch enrolled courses:', err);
      }
    };

    fetchEnrolledCourses();
  }, []);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch categories (you may need to add this endpoint to your API)
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        // For now, using mock data. Update when category endpoint is available
        setCategories([
          { id: 1, name: 'Web Development' },
          { id: 2, name: 'Data Science' },
          { id: 3, name: 'Design' },
          { id: 4, name: 'Mobile Development' },
          { id: 5, name: 'Marketing' },
          { id: 6, name: 'Cloud Computing' },
        ]);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };

    fetchCategories();
  }, []);

  // Fetch courses from API
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        setError(null);

        let response;
        // Build params object for filtering
        const params: any = {
          page: currentPage,
          per_page: perPage,
        };

        // Add category filter
        if (selectedCategoryId) {
          params.category_id = selectedCategoryId;
        }

        // Add level filter
        if (selectedLevel) {
          params.level = selectedLevel;
        }

        // Use search endpoint if query is provided, otherwise use getCourses
        if (debouncedSearchQuery.trim()) {
          response = await courseApi.searchCourses(debouncedSearchQuery, params);
        } else {
          response = await courseApi.getCourses(params);
        }

        setCourses(response.data || []);
        if (response.pagination) {
          setPagination(response.pagination);
        }

        // Merge with enrolled courses to add progress information
        const mergedCourses = (response.data || []).map((course: Course) => {
          const enrolled = enrolledCourses.find(ec => ec.id === course.id);
          return enrolled ? { ...course, ...enrolled } : course;
        });
        setCourses(mergedCourses);
      } catch (err: any) {
        console.error('Failed to fetch courses:', err);
        const errorMsg = err.response?.data?.message || 'Failed to load courses';
        setError(errorMsg);
        setCourses([]);
        setPagination(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [debouncedSearchQuery, selectedCategoryId, selectedLevel, currentPage, perPage, enrolledCourses]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1); // Reset to first page
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCategoryId(e.target.value);
    setCurrentPage(1); // Reset to first page
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLevel(e.target.value);
    setCurrentPage(1); // Reset to first page
  };

  const handlePerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setPerPage(parseInt(e.target.value));
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
            onChange={handleSearchChange}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-gray-700 mb-2">{t('coursesPage.category')}</label>
            <select
              value={selectedCategoryId}
              onChange={handleCategoryChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              <option value="">{t('coursesPage.all')}</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 mb-2">{t('coursesPage.level')}</label>
            <select
              value={selectedLevel}
              onChange={handleLevelChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              <option value="">{t('coursesPage.all')}</option>
              {levels.map(level => (
                <option key={level} value={level}>{t(`levels.${level}`)}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-700 mb-2">{t('coursesPage.itemsPerPage')}</label>
            <select
              value={perPage}
              onChange={handlePerPageChange}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      <div className="mb-6">
        {pagination && (
          <p className="text-gray-600">
            {t('coursesPage.showing')} {(pagination.current_page - 1) * perPage + 1}-
            {Math.min(pagination.current_page * perPage, pagination.total)} {t('coursesPage.of')} {pagination.total}
          </p>
        )}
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
      ) : courses.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">
            {debouncedSearchQuery ? t('coursesPage.noSearchResults') : t('coursesPage.noCourses')}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {courses.map(course => (
              <CourseCard key={course.id} course={course} showProgress={true} />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.last_page > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                {t('common.previous')}
              </button>
              <div className="flex gap-1">
                {Array.from({ length: Math.min(5, pagination.last_page) }).map((_, i) => {
                  const startPage = Math.max(1, currentPage - 2);
                  const pageNum = startPage + i;
                  if (pageNum > pagination.last_page) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`px-3 py-2 rounded-lg transition-colors ${pageNum === currentPage
                        ? 'bg-blue-600 text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                        }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => handlePageChange(Math.min(pagination.last_page, currentPage + 1))}
                disabled={currentPage === pagination.last_page}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                {t('common.next')}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
