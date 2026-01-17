import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, Loader, Key, ArrowLeft } from 'lucide-react';
import { courseProgressApi } from '@/services/order.api';

export function ActivateCourse() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const { t } = useTranslation();

  const [code, setCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ message: string; courseTitle: string } | null>(null);

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (!courseId) {
        throw new Error('Course ID is missing');
      }

      if (!code.trim()) {
        setError(t('activate.codeRequired') || 'Please enter an activation code');
        setIsLoading(false);
        return;
      }

      const response = await courseProgressApi.activateCourse(courseId, code.trim());
      const data = response.data as { message?: string; data?: { course_title?: string } };

      setSuccess({
        message: data.message || t('activate.successMessage') || 'Kích hoạt thành công! Bạn có thể bắt đầu học ngay bây giờ.',
        courseTitle: data.data?.course_title || '',
      });

      alert(data.message || 'Kích hoạt thành công! Bạn có thể bắt đầu học ngay bây giờ.');

      // Redirect to learning page after 2 seconds
      setTimeout(() => {
        navigate(`/learning/${courseId}`);
      }, 2000);
    } catch (err: unknown) {
      console.error('Activation error:', err);
      let message = t('activate.error') || 'Không thể kích hoạt khóa học. Vui lòng thử lại.';

      if (typeof err === 'object' && err && 'response' in err) {
        const anyErr = err as { response?: { data?: { message?: string }; status?: number } };
        if (anyErr.response?.status === 404) {
          message = anyErr.response?.data?.message || t('activate.invalidCode') || 'Mã kích hoạt hoặc khóa học không hợp lệ.';
        } else if (anyErr.response?.status === 400) {
          message = anyErr.response?.data?.message || t('activate.alreadyActivated') || 'Khóa học này đã được kích hoạt.';
        } else {
          message = anyErr.response?.data?.message || message;
        }
      }

      setError(message);
      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{t('activate.successTitle') || 'Course Activated!'}</h1>
          <p className="text-gray-600 mb-2">{success.message}</p>
          {success.courseTitle && (
            <p className="text-gray-700 font-semibold mb-8">{success.courseTitle}</p>
          )}
          <p className="text-gray-500 text-sm mb-8">Redirecting to your course...</p>

          <button
            onClick={() => navigate(`/learning/${courseId}`)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {t('activate.goToCourse') || 'Go to Course'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        {t('common.back')}
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('activate.title') || 'Activate Course'}</h1>
          <p className="text-gray-600">{t('activate.subtitle') || 'Enter your activation code to start learning'}</p>
        </div>

        <form onSubmit={handleActivate} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-medium mb-2">
              <div className="flex items-center gap-2 mb-2">
                <Key className="w-5 h-5 text-blue-600" />
                {t('activate.activationCode') || 'Activation Code'}
              </div>
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={t('activate.codeInputPlaceholder') || 'Enter your 12-character activation code'}
              maxLength={12}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono tracking-widest"
            />
            <p className="text-gray-500 text-sm mt-2">
              {t('activate.codeInfo') || 'You received this code via email after your purchase'}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
              <p className="font-medium">{t('common.error')}</p>
              <p>{error}</p>
            </div>
          )}

          {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-gray-700">
              <span className="font-medium">Tip: </span>
              {t('activate.tip') || 'Check your email for the activation code that was sent after your purchase. It\'s usually in the subject "Activation Code for Your Course".'}
            </p>
          </div> */}

          <button
            type="submit"
            disabled={isLoading || !code.trim()}
            className="w-full py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {isLoading ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                {t('activate.activating') || 'Activating...'}
              </>
            ) : (
              <>
                <Key className="w-5 h-5" />
                {t('activate.activate') || 'Activate Course'}
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-8 border-t border-gray-200">
          <h3 className="text-gray-900 font-semibold mb-4">{t('activate.faq') || 'Don\'t have a code?'}</h3>
          <ul className="space-y-3 text-gray-600 text-sm">
            <li>
              <p className="font-medium text-gray-700">1. {t('activate.faqQuestion1') || 'Check your email'}</p>
              <p className="text-gray-600">{t('activate.faqAnswer1') || 'Look for an email with the subject "Activation Code for Your Course"'}</p>
            </li>
            <li>
              <p className="font-medium text-gray-700">2. {t('activate.faqQuestion2') || 'Check spam folder'}</p>
              <p className="text-gray-600">{t('activate.faqAnswer2') || 'Sometimes emails end up in spam, so check there too'}</p>
            </li>
            <li>
              <p className="font-medium text-gray-700">3. {t('activate.faqQuestion3') || 'Contact support'}</p>
              <p className="text-gray-600">{t('activate.faqAnswer3') || 'If you still can\'t find it, contact our support team for assistance'}</p>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
