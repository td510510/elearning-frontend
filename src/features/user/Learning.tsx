import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2, Play, List, X, AlertCircle, ShoppingCart, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { courseApi } from '@/services/course.api';
import type { Course } from '@/types';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';

interface Lesson {
  id: string | number;
  title: string;
  chapter: string;
  description?: string;
  material_link?: string;
  video_link?: string;
  duration: string;
  is_trial: boolean;
  is_completed: boolean;
}

interface CompleteLessonData {
  completed_lessons: number;
  total_lessons: number;
  completed_percentage: number;
  course_completed: boolean;
  next_lesson?: Lesson;
}

// Helper function to extract YouTube video ID from URL
function getYouTubeVideoId(url: string): string | null {
  if (!url) return null;

  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/,
    /youtube\.com\/embed\/([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

// Helper function to check if URL is a YouTube link
function isYouTubeUrl(url: string): boolean {
  return /(?:youtube\.com|youtu\.be)/.test(url);
}

export function Learning() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuthStore();
  const { addItem: addToCart } = useCartStore();

  const [course, setCourse] = useState<Course | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [completingLesson, setCompletingLesson] = useState(false);
  const [completionMessage, setCompletionMessage] = useState<string | null>(null);
  const [courseProgress, setCourseProgress] = useState<CompleteLessonData | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);

  // Load lesson content
  const loadLesson = useCallback(async (lesson: Lesson, index: number) => {
    try {
      setLessonError(null);
      if (!courseId) return;

      const response = (await courseApi.getLesson(courseId, lesson.id.toString())) as { data: Lesson };
      setCurrentLesson(response.data);
      setCurrentLessonIndex(index);
    } catch (err: unknown) {
      console.error('Failed to fetch lesson:', err);
      const errorMsg = (err as { response?: { data?: { message?: string }; status?: number } }).response?.data?.message || 'Failed to load lesson';
      setLessonError(errorMsg);
      setCurrentLesson(null);

      // Show purchase modal when access is denied
      setShowPurchaseModal(true);
    }
  }, [courseId]);

  // Fetch course details on mount
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        setLoading(true);
        setError(null);
        if (!courseId) return;

        const response = (await courseApi.getCourseById(courseId)) as { data: Course & { lessons?: Lesson[] | number } };
        setCourse(response.data);

        const lessonsData = Array.isArray(response.data.lessons) ? response.data.lessons : [];
        if (lessonsData.length > 0) {
          setLessons(lessonsData);
          // Load first lesson
          await loadLesson(lessonsData[0], 0);
        } else {
          setError(t('learning.noLessons'));
        }
      } catch (err: unknown) {
        console.error('Failed to fetch course:', err);
        const msg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to load course';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [courseId, t, loadLesson]);

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!course) return;

    try {
      setAddingToCart(true);
      const result = await addToCart(course.id);

      if (result.success) {
        navigate('/checkout');
      } else {
        alert(result.message);
      }
    } finally {
      setAddingToCart(false);
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!course) return;

    try {
      setAddingToCart(true);
      const result = await addToCart(course.id);
      alert(result.message);
    } finally {
      setAddingToCart(false);
    }
  };

  const handlePrevious = () => {
    if (currentLessonIndex > 0) {
      loadLesson(lessons[currentLessonIndex - 1], currentLessonIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentLessonIndex < lessons.length - 1) {
      loadLesson(lessons[currentLessonIndex + 1], currentLessonIndex + 1);
    }
  };

  const handleCompleteLesson = async () => {
    try {
      setCompletingLesson(true);
      setCompletionMessage(null);
      if (!courseId || !currentLesson) return;

      const response = (await courseApi.completeLesson(courseId, currentLesson.id.toString())) as {
        data: CompleteLessonData;
      };
      const data = response.data;

      // Update course progress
      setCourseProgress(data);

      // Show success message with progress
      const message = `${t('learning.completionSuccess')} ${Math.round(data.completed_percentage)}%`;
      setCompletionMessage(message);

      // Refresh course data to update completion status
      try {
        const courseResponse = (await courseApi.getCourseById(courseId)) as { data: Course & { lessons?: Lesson[] | number } };
        setCourse(courseResponse.data);
        const refreshedLessons = Array.isArray(courseResponse.data?.lessons) ? courseResponse.data.lessons : [];
        if (refreshedLessons.length) {
          setLessons(refreshedLessons);
        }
      } catch (err) {
        console.warn('Failed to refresh course data:', err);
      }

      // Auto-advance to next lesson if available
      if (data.next_lesson && currentLessonIndex < lessons.length - 1) {
        setTimeout(() => {
          handleNext();
        }, 1500);
      }
    } catch (err: unknown) {
      console.error('Failed to complete lesson:', err);
      const errorMsg = (err as { response?: { data?: { message?: string } } }).response?.data?.message || 'Failed to mark lesson as complete';
      setCompletionMessage(`Lỗi: ${errorMsg}`);
    } finally {
      setCompletingLesson(false);
    }
  };

  const canGoPrevious = currentLessonIndex > 0;
  const canGoNext = currentLessonIndex < lessons.length - 1;

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-white">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="h-screen flex flex-col bg-gray-900">
        <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/courses')} className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
              <ChevronLeft className="w-5 h-5 text-white" />
            </button>
            <div>
              <h2 className="text-white">{course.title}</h2>
              <p className="text-gray-400">{t('learning.lesson')} {currentLessonIndex + 1} {t('learning.of')} {lessons.length}</p>
            </div>
          </div>
          <button onClick={() => setShowSidebar(!showSidebar)} className="p-2 hover:bg-gray-700 rounded-lg transition-colors lg:hidden">
            {showSidebar ? <X className="w-5 h-5 text-white" /> : <List className="w-5 h-5 text-white" />}
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col">
            <div className="flex-1 bg-black flex items-center justify-center overflow-auto">
              {lessonError ? (
                <div className="text-center p-8">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                  {!currentLesson?.video_link && (
                    <p className="text-gray-400 text-sm">{t('learning.purchaseRequired')}</p>
                  )}
                </div>
              ) : currentLesson?.video_link ? (
                <div className="relative w-full h-full flex items-center justify-center p-4">
                  {isYouTubeUrl(currentLesson.video_link) ? (
                    // YouTube embed
                    <div className="w-full h-full flex items-center justify-center">
                      <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${getYouTubeVideoId(currentLesson.video_link)}?autoplay=1`}
                        title={currentLesson.title}
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    </div>
                  ) : (
                    // Direct video file
                    <video
                      src={currentLesson.video_link}
                      controls
                      className="max-w-full max-h-full"
                    >
                      {t('learning.videoNotSupported')}
                    </video>
                  )}
                </div>
              ) : (
                <div className="text-center">
                  <Play className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-400">{t('learning.videoNotAvailable')}</p>
                </div>
              )}
            </div>

            <div className="bg-gray-800 border-t border-gray-700 px-6 py-4 flex items-center justify-between">
              <button
                onClick={handlePrevious}
                disabled={!canGoPrevious}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${canGoPrevious ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
              >
                <ChevronLeft className="w-5 h-5" />
                {t('learning.previous')}
              </button>
              <div className="flex flex-col items-center">
                <button
                  onClick={handleCompleteLesson}
                  disabled={completingLesson}
                  className={`flex items-center gap-2 px-6 py-2 rounded-lg transition-colors cursor-pointer ${completingLesson
                    ? 'bg-blue-500 text-white cursor-not-allowed'
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                    }`}
                >
                  {completingLesson ? (
                    <>
                      <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                      {t('common.loading')}
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" />
                      {t('learning.markComplete')}
                    </>
                  )}
                </button>
                {completionMessage && (
                  <p
                    className={`text-sm mt-2 text-white ${completionMessage.startsWith('Error') ? 'text-red-400' : 'text-green-400'
                      }`}
                  >
                    {completionMessage}
                  </p>
                )}
                {courseProgress && (
                  <p className="text-sm text-gray-400 mt-1">
                    {courseProgress.completed_lessons} / {courseProgress.total_lessons} {t('learning.completed')}
                  </p>
                )}
              </div>
              <button
                onClick={handleNext}
                disabled={!canGoNext}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${canGoNext ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'
                  }`}
              >
                {t('learning.next')}
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          {showSidebar && (
            <div className="w-full lg:w-96 bg-white border-l border-gray-200 flex flex-col overflow-hidden absolute lg:relative inset-0 lg:inset-auto z-10">
              <div className="p-4 border-b border-gray-200">
                <h3 className="text-gray-900">{t('learning.courseContent')}</h3>
                <p className="text-gray-600">{course.completed} {t('learning.completed')}</p>
              </div>
              <div className="flex-1 overflow-auto">
                {lessons.map((lesson, index) => {
                  const isActive = index === currentLessonIndex;
                  return (
                    <button
                      key={lesson.id}
                      onClick={() => {
                        loadLesson(lesson, index);
                        // setShowSidebar(false);
                      }}
                      className={`w-full p-4 border-b border-gray-100 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left cursor-pointer ${isActive ? 'bg-blue-50' : ''
                        } ${lesson.is_completed ? 'bg-green-50' : ''}`}
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? 'bg-blue-100' : lesson.is_completed ? 'bg-green-100' : 'bg-gray-100'
                          }`}
                      >
                        {lesson.is_completed ? (
                          <CheckCircle2 className="w-5 h-5 text-green-600" />
                        ) : (
                          <Play className={`w-5 h-5 ${isActive ? 'text-blue-600' : 'text-gray-600'}`} />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex gap-1">
                        <p className="text-gray-500 text-xs">{index + 1}.</p>
                        <p className={`mb-1 line-clamp-2 ${lesson.is_completed ? 'text-green-700 line-through' : 'text-gray-900'}`}>{lesson.title}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {showPurchaseModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6">
            <button
              onClick={() => setShowPurchaseModal(false)}
              className="absolute top-3 right-3 p-2 rounded-full hover:bg-gray-100 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <AlertCircle className="w-8 h-8 text-red-500" />
              <h3 className="text-lg font-semibold text-gray-900">
                {t('learning.purchasePrompt')}
              </h3>
            </div>

            <p className="text-gray-600 mb-6">
              {t('learning.purchaseRequired')}
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleBuyNow}
                disabled={addingToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {addingToCart ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Zap className="w-5 h-5" />
                )}
                {t('courseDetail.buyNow')}
              </button>

              <button
                onClick={handleAddToCart}
                disabled={addingToCart}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg border border-gray-200 text-gray-900 hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <ShoppingCart className="w-5 h-5" />
                {t('courseDetail.addToCart')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
