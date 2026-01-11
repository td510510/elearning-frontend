import { Star, Clock, BookOpen, Users, Play, FileText, CheckCircle2, Award, ShoppingCart, Zap, Loader } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { courseApi } from '@/services/course.api';
import { useAuthStore } from '@/store/authStore';
import { useCartStore } from '@/store/cartStore';
import type { Course } from '@/types';

export function CourseDetail() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuthStore();
  const { addToCart, fetchCart, items } = useCartStore((state) => ({
    addToCart: state.addToCart,
    fetchCart: state.fetchCart,
    items: state.items,
  }));

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const fetchCourseDetail = async () => {
      if (!courseId) return;

      try {
        setLoading(true);
        setError(null);

        // Fetch course details directly from API
        const courseResponse = await courseApi.getCourseById(courseId) as { data: Course };
        setCourse(courseResponse.data);
      } catch (err: unknown) {
        console.error('Error fetching course details:', err);
        let message = t('courseDetail.errorLoading') || 'Error loading course';
        if (typeof err === 'object' && err && 'response' in err) {
          const anyErr = err as { response?: { data?: { message?: string } } };
          message = anyErr.response?.data?.message || message;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchCourseDetail();
  }, [courseId, t]);

  useEffect(() => {
    if (!user) return;
    fetchCart().catch(() => null);
  }, [user, fetchCart]);

  const handleBuyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!course) return;

    const alreadyInCart = items.some((item) => String(item.course.id) === String(course.id));
    if (alreadyInCart) {
      navigate('/checkout');
      return;
    }

    try {
      setAddingToCart(true);
      setCartMessage(null);
      await addToCart(course);
      navigate('/checkout');
    } catch (err: unknown) {
      console.error('Error adding to cart:', err);
      let message = t('courseDetail.purchaseError') || 'Failed to add course';
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string }; status?: number } };
        if (anyErr.response?.status === 409) {
          message = anyErr.response?.data?.message || t('courseDetail.alreadyInCart') || 'Course is already in your cart';
        } else {
          message = anyErr.response?.data?.message || message;
        }
      }
      setCartMessage({ type: 'error', text: message });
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

    if (items.some((item) => String(item.course.id) === String(course.id))) {
      setCartMessage({ type: 'error', text: t('courseDetail.alreadyInCart') || 'Course is already in your cart' });
      return;
    }

    try {
      setAddingToCart(true);
      setCartMessage(null);
      await addToCart(course);
      setCartMessage({ type: 'success', text: t('courseDetail.addedToCart') || 'Course added to cart!' });
      setTimeout(() => setCartMessage(null), 3000);
    } catch (err: unknown) {
      console.error('Error adding to cart:', err);
      let message = t('courseDetail.purchaseError') || 'Failed to add course';
      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string }; status?: number } };
        if (anyErr.response?.status === 409) {
          message = anyErr.response?.data?.message || t('courseDetail.alreadyInCart') || 'Course is already in your cart';
        } else {
          message = anyErr.response?.data?.message || message;
        }
      }
      setCartMessage({ type: 'error', text: message });
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error || t('courseDetail.courseNotFound')}</p>
        <button
          onClick={() => navigate('/courses')}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {t('common.backToCourses')}
        </button>
      </div>
    );
  }

  // const completedLessons = course.lessons.filter((l) => l.completed).length;
  const sampleLessons = Array.isArray(course.lessons) ? course.lessons.filter((l) => l.isSample) : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="mb-4">
                <span className="bg-white/20 px-3 py-1 rounded-full">{course.category.name}</span>
              </div>
              <h1 className="text-white mb-4">{course.title}</h1>
              <p className="text-blue-100 mb-6">{course.description}</p>
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span>{course.rating} {t('courseDetail.rating')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {/* <span>{course.enrolled.toLocaleString()} {t('courseDetail.students')}</span> */}
                  <span>10 {t('courseDetail.students')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{course.duration.replace('hours', t('common.hours'))}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  <span>{Array.isArray(course.lessons) ? course.lessons.length : course.lessons || 0} {t('courseDetail.lessons')}</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {course.isEnrolled ? (
                  <button onClick={() => navigate(`/learning/${course.id}`)} className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">{t('courseDetail.continueLearning')}</button>
                ) : (
                  <>
                    {cartMessage && (
                      <div className={`px-4 py-3 rounded-lg text-sm font-medium ${cartMessage.type === 'success'
                          ? 'bg-green-50 text-green-700 border border-green-200'
                          : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                        {cartMessage.text}
                      </div>
                    )}
                    <button
                      onClick={handleBuyNow}
                      disabled={addingToCart}
                      className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {addingToCart ? (
                        <>
                          <Loader className="w-5 h-5 animate-spin" />
                          {t('common.loading')}
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5" />
                          {t('courseDetail.buyNow')} - {Number(course.price || 0).toLocaleString('vi-VN')} VND
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleAddToCart}
                      disabled={addingToCart}
                      className="px-6 py-3 border border-white rounded-lg hover:bg-white/10 transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ShoppingCart className="w-5 h-5" />
                      {t('courseDetail.addToCart')}
                    </button>
                    {course.hasSample && sampleLessons.length > 0 && (
                      <button onClick={() => navigate(`/learning/${course.id}`)} className="px-6 py-3 border border-white rounded-lg hover:bg-white/10 transition-colors">{t('courseDetail.trySample')}</button>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="relative">
              <img src={course.thumbnail} alt={course.title} className="w-full rounded-lg shadow-2xl" />
              {course.hasSample && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-blue-600 ml-1" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h2 className="text-gray-900 mb-4">{t('courseDetail.aboutCourse')}</h2>
              <p className="text-gray-600 mb-4">{course.description}</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h2 className="text-gray-900 mb-4">{t('courseDetail.whatYouLearn')}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {course.learnPoints?.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h2 className="text-gray-900 mb-4">{t('courseDetail.courseContent')}</h2>
              <div className="space-y-2">
                {Array.isArray(course.lessons) && course.lessons.map((lesson) => {
                  const Icon = CheckCircle2;
                  return (
                    <div key={lesson.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lesson.completed ? 'bg-green-100' : 'bg-gray-100'}`}>
                          <Icon className={`w-5 h-5 ${lesson.completed ? 'text-green-600' : 'text-gray-600'}`} />
                        </div>
                        <div>
                          <p className="text-gray-900">{lesson.title}</p>
                          <p className="text-gray-600">{lesson.duration}</p>
                        </div>
                      </div>
                      {lesson.completed && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h3 className="text-gray-900 mb-4">{t('courseDetail.instructor')}</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full" />
                <div>
                  <p className="text-gray-900">{course.instructor}</p>
                  {/* <p className="text-gray-600">{course.instructorTitle}</p> */}
                </div>
              </div>
              {/* <p className="text-gray-600">{course.instructorBio}</p> */}
            </div>
            {course.isEnrolled && course.completed_percentage !== undefined && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
                <h3 className="text-gray-900 mb-4">{t('courseDetail.yourProgress')}</h3>
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">{t('courseDetail.overallProgress')}</span>
                    <span className="text-gray-900">{String(course.completed_percentage)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-blue-600 h-3 rounded-full transition-all" style={{ width: `${course.completed_percentage}%` }} />
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-t border-gray-100">
                  <span className="text-gray-600">{t('courseDetail.lessonsCompleted')}</span>
                  {/* <span className="text-gray-900">{completedLessons}/{course.lessons.length}</span> */}
                </div>
              </div>
            )}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-gray-900 mb-4">{t('courseDetail.includes')}</h3>
              <div className="space-y-3">
                {[
                  { icon: Clock, text: `${course.duration} ${t('courseDetail.onDemandVideo')}` },
                  { icon: FileText, text: t('courseDetail.downloadableResources') },
                  { icon: Award, text: t('courseDetail.certificateCompletion') },
                  { icon: BookOpen, text: t('courseDetail.lifetimeAccess') },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 text-gray-700">
                    <item.icon className="w-5 h-5 text-blue-600" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
