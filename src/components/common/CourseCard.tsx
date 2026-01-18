import { Star, Clock, BookOpen } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { Course } from '@/types';

interface CourseCardProps {
  course: Course;
  showProgress?: boolean;
  onClick?: () => void;
}

export function CourseCard({ course, showProgress, onClick }: CourseCardProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();

  function handleClickCard() {
    if (course.is_activated) {
      navigate(`/learning/${course.id}`);
      return;
    }
    navigate(`/courses/${course.id}`);
  }

  return (
    <div
      onClick={onClick ?? handleClickCard}
      className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="relative h-48 overflow-hidden">
        <img
          src={course.thumbnail}
          alt={course.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 right-3 bg-white px-3 py-1 rounded-full">
          <span className="text-gray-700">{t(`levels.${course.level.toLowerCase()}`)}</span>
        </div>
      </div>

      <div className="p-5">
        <div className="mb-3">
          <span className="text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
            {course?.category?.name || ""}
          </span>
        </div>

        <h3 className="text-gray-900 mb-2 line-clamp-2">{course.title}</h3>
        <p className="text-gray-600 mb-4 line-clamp-2">{course.description}</p>

        <div className="flex items-center gap-4 mb-4 text-gray-600">
          <div className="flex items-center gap-1">
            <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            <span>{course.rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{course.duration.replace('hours', t('common.hours'))}</span>
          </div>
          <div className="flex items-center gap-1">
            <BookOpen className="w-4 h-4" />
            <span>{course.lessons}</span>
          </div>
        </div>

        {showProgress && course.is_activated && course.completed_percentage !== undefined ? (
          <div className="mb-4">
            <div className="flex justify-between mb-2">
              <span className="text-gray-600">{t('common.progress')}</span>
              <span className="text-gray-900">{String(Math.round(course?.completed_percentage as number))}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all"
                style={{ width: `${course.completed_percentage}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <p className="text-gray-600">{t('common.by')} {course.instructor}</p>
          {course.is_activated ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/learning/${course.id}`);
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
            >
              {t('common.continue')}
            </button>
          ) : (
            <p className="text-gray-900">{Math.round(course.price)} VND</p>
          )}
        </div>
      </div>
    </div>
  );
}
