import { Award, Download, Share2, Calendar, Linkedin } from 'lucide-react';
import jsPDF from 'jspdf';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { authApi } from '@/services/auth.api';
import { useAuthStore } from '@/store/authStore';

interface CourseProgress {
  id: string | number;
  course_id: string | number;
  user_id: string | number;
  is_activated: boolean;
  completed_percentage: number;
  activated_code: string;
  created_at: string;
  updated_at: string;
  title: string;
  description: string;
  price: number;
  thumbnail: string;
  level: string;
  status: string;
  instructor: string;
  duration: string;
}

export function Certificates() {
  const [certificates, setCertificates] = useState<CourseProgress[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);

  const handleDownload = (cert: CourseProgress) => {
    const awardee = user?.name || 'User';
    const doc = new jsPDF();

    const title = cert.title || t('certificates.certificateOfCompletion');
    const createdDate = new Date(cert.created_at).toLocaleDateString();
    const completion = `${Math.round(cert.completed_percentage)}%`;
    const verification = `elearning.com/verify/${cert.activated_code}`;

    // Header
    doc.setFontSize(18);
    doc.text(t('certificates.certificateOfCompletion'), 105, 25, { align: 'center' });

    doc.setFontSize(14);
    doc.text(title, 105, 40, { align: 'center' });
    doc.text(`${t('certificates.instructor')}: ${cert.instructor || '-'}`, 105, 50, { align: 'center' });

    // Body
    doc.setFontSize(12);
    const startY = 70;
    doc.text(`${t('certificates.awardedTo')}: ${awardee}`, 20, startY);
    doc.text(`${t('certificates.activationCode')}: ${cert.activated_code}`, 20, startY + 10);
    doc.text(`${t('certificates.completed')}: ${completion}`, 20, startY + 20);
    doc.text(`${t('certificates.completionDate') || t('certificates.completed')}: ${createdDate}`, 20, startY + 30);

    // Footer
    doc.setFontSize(10);
    doc.text(t('certificates.uniqueVerificationId'), 20, startY + 50);
    doc.text(`${t('certificates.verifyCertificate')}: ${verification}`, 20, startY + 60);

    const safeTitle = String(title || 'certificate').replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${safeTitle}_${cert.activated_code || 'certificate'}.pdf`;
    doc.save(filename);
  };

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await authApi.getCourseProgress() as unknown as {
          message: string;
          data: CourseProgress[];
        };
        // Filter courses where is_activated is true (completed/certificate eligible)
        const completedCourses = (response.data || []).filter(
          (course: CourseProgress) => course.is_activated === true || course.completed_percentage >= 100
        );
        setCertificates(completedCourses);
      } catch (err) {
        setError(t('common.error') || 'Failed to load certificates');
        console.error('Failed to fetch certificates:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, [t]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
          <div className="grid grid-cols-1 gap-6">
            <div className="h-64 bg-gray-200 rounded-xl"></div>
            <div className="h-64 bg-gray-200 rounded-xl"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('certificates.myCertificatesTitle')}</h1>
        <p className="text-gray-600">{t('certificates.myCertificatesSubtitle')}</p>
      </div>

      {certificates.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Award className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-gray-900 mb-4">{t('certificates.noCertificates')}</h2>
          <p className="text-gray-600 mb-8">
            {t('certificates.noCertificatesDescription')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="md:flex">
                {/* Certificate Preview */}
                <div className="md:w-2/5 bg-gradient-to-br from-blue-600 to-purple-600 p-8 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Award className="w-20 h-20 mx-auto mb-4" />
                    <h3 className="text-white mb-2">{t('certificates.certificateOfCompletion')}</h3>
                    <p className="text-blue-100 mb-4">{cert.title}</p>
                    <div className="inline-block px-4 py-2 bg-white/20 rounded-lg">
                      <p className="text-white">{t('certificates.completion')}: {Math.round(cert.completed_percentage)}%</p>
                    </div>
                    <p className="text-blue-100 mt-3 text-sm">
                      {t('certificates.awardedTo')}: <span className="font-semibold">{user?.name || '-'}</span>
                    </p>
                  </div>
                </div>

                {/* Certificate Details */}
                <div className="md:w-3/5 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-gray-900 mb-2">{t('certificates.courseTitle')}: {cert.title}</h3>
                      <p className="text-gray-600 mb-1">{t('certificates.instructor')}: {cert.instructor}</p>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{t('certificates.completed')}: {new Date(cert.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">{t('certificates.activationCode')}</p>
                    <p className="text-gray-900 font-mono">{cert.activated_code}</p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleDownload(cert)}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      {t('certificates.downloadCertificate')}
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      <Share2 className="w-4 h-4" />
                      {t('certificates.shareCertificate')}
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-2 bg-[#0077b5] text-white rounded-lg hover:bg-[#006097] transition-colors">
                      <Linkedin className="w-4 h-4" />
                      {t('certificates.addToLinkedin')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Info */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6">
        <h3 className="text-gray-900 mb-4">{t('certificates.aboutCertificates')}</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>{t('certificates.certificatesAwarded')}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>{t('certificates.uniqueVerificationId')}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>{t('certificates.shareAchievements')}</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>{t('certificates.digitalSignature')}</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
