import { Award, Download, Share2, Calendar, Linkedin } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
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

  const handleDownload = async (cert: CourseProgress) => {
    const awardee = user?.name || 'User';
    const title = cert.title || t('certificates.certificateOfCompletion');
    const createdDate = new Date(cert.created_at).toLocaleDateString();
    const completion = `${Math.round(cert.completed_percentage)}%`;
    const verification = `elearning.com/verify/${cert.activated_code}`;

    // Create a temporary HTML element with Vietnamese font support
    const certificateHtml = document.createElement('div');
    certificateHtml.style.cssText = `
      width: 1122px;
      height: 794px;
      padding: 0;
      margin: 0;
      font-family: Arial, sans-serif;
      background-color: #667eea;
      box-sizing: border-box;
      color: #000000;
    `;
    certificateHtml.innerHTML = `
      <!-- Main certificate container -->
      <div style="width: 100%; height: 100%; background-color: #ffffff; border: 12px solid #fbbf24; padding: 50px; box-sizing: border-box; position: relative; margin: 0;">
        
        <!-- Decorative corners -->
        <div style="position: absolute; top: 25px; left: 25px; width: 50px; height: 50px; border-top: 4px solid #667eea; border-left: 4px solid #667eea;"></div>
        <div style="position: absolute; top: 25px; right: 25px; width: 50px; height: 50px; border-top: 4px solid #667eea; border-right: 4px solid #667eea;"></div>
        <div style="position: absolute; bottom: 25px; left: 25px; width: 50px; height: 50px; border-bottom: 4px solid #667eea; border-left: 4px solid #667eea;"></div>
        <div style="position: absolute; bottom: 25px; right: 25px; width: 50px; height: 50px; border-bottom: 4px solid #667eea; border-right: 4px solid #667eea;"></div>
        
        <!-- Award star -->
        <div style="text-align: center; margin-bottom: 30px;">
          <div style="display: inline-block; width: 100px; height: 100px; background-color: #667eea; border-radius: 50%; line-height: 100px; text-align: center;">
            <span style="font-size: 60px; color: #fbbf24;">★</span>
          </div>
        </div>
        
        <!-- Header -->
        <div style="text-align: center; margin-bottom: 35px;">
          <h1 style="font-size: 42px; margin: 0 0 20px 0; color: #667eea; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">
            ${t('certificates.certificateOfCompletion')}
          </h1>
          <div style="width: 120px; height: 4px; background-color: #fbbf24; margin: 0 auto 25px auto;"></div>
          <h2 style="font-size: 30px; margin: 0 0 15px 0; color: #1a1a1a; font-weight: 600; line-height: 1.4;">
            ${title}
          </h2>
          <p style="font-size: 20px; margin: 0; color: #666666; font-style: italic;">
            ${t('certificates.instructor')}: ${cert.instructor || '-'}
          </p>
        </div>
        
        <!-- Divider -->
        <div style="text-align: center; margin: 35px 0;">
          <div style="display: inline-block; width: 50%; height: 2px; background-color: #e0e0e0;"></div>
        </div>
        
        <!-- Body content -->
        <div style="margin: 40px 0; padding: 35px; background-color: #f8f9fa; border-left: 6px solid #667eea; line-height: 2.5; font-size: 18px; color: #333333;">
          <p style="margin: 15px 0;"><strong style="color: #667eea;">${t('certificates.awardedTo')}:</strong> <span style="font-weight: 600; color: #1a1a1a;">${awardee}</span></p>
          <p style="margin: 15px 0;"><strong style="color: #667eea;">${t('certificates.activationCode')}:</strong> ${cert.activated_code}</p>
          <p style="margin: 15px 0;"><strong style="color: #667eea;">${t('certificates.completed')}:</strong> <span style="background-color: #667eea; color: #ffffff; padding: 6px 16px; border-radius: 6px; font-weight: bold;">${completion}</span></p>
          <p style="margin: 15px 0;"><strong style="color: #667eea;">${t('certificates.completionDate') || t('certificates.completed')}:</strong> ${createdDate}</p>
        </div>
        
        <!-- Divider -->
        <div style="text-align: center; margin: 35px 0;">
          <div style="display: inline-block; width: 50%; height: 2px; background-color: #e0e0e0;"></div>
        </div>
        
        <!-- Footer verification -->
        <div style="margin-top: 50px; padding: 30px; background-color: #f0f4ff; border-radius: 10px; text-align: center;">
          <p style="margin: 0 0 10px 0; font-size: 16px; color: #667eea; font-weight: bold;">${t('certificates.uniqueVerificationId')}</p>
          <p style="margin: 0; font-size: 15px; color: #666666; word-break: break-all;">${t('certificates.verifyCertificate')}: ${verification}</p>
        </div>
        
        <!-- Signature line -->
        <div style="margin-top: 60px; text-align: center;">
          <div style="display: inline-block; border-top: 2px solid #333333; padding-top: 12px; font-size: 16px; color: #666666; min-width: 250px;">
            elearning.com
          </div>
        </div>
      </div>
    `;

    // Append to body temporarily (hidden)
    certificateHtml.style.position = 'fixed';
    certificateHtml.style.left = '-9999px';
    certificateHtml.style.top = '0';
    document.body.appendChild(certificateHtml);

    try {
      // Convert HTML to canvas with high quality
      const canvas = await html2canvas(certificateHtml, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#667eea',
        allowTaint: true
      });

      // Validate canvas
      if (!canvas || canvas.width === 0 || canvas.height === 0) {
        throw new Error('Canvas generation failed');
      }

      // Create PDF
      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [1122, 794],
        compress: true
      });

      // Add the image to fill the entire PDF page
      const pdfWidth = doc.internal.pageSize.getWidth();
      const pdfHeight = doc.internal.pageSize.getHeight();

      // Convert canvas to image
      const imgData = canvas.toDataURL('image/jpeg', 0.98);

      // Validate image data
      if (!imgData || !imgData.startsWith('data:image')) {
        throw new Error('Invalid image data');
      }

      // Add image to fill entire page with no margins
      doc.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      const safeTitle = String(title || 'certificate').replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filename = `${safeTitle}_${cert.activated_code || 'certificate'}.pdf`;
      doc.save(filename);
    } catch (error) {
      console.error('Error generating certificate:', error);
      alert('Failed to generate certificate. Please try again.');
    } finally {
      // Clean up
      if (document.body.contains(certificateHtml)) {
        document.body.removeChild(certificateHtml);
      }
    }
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
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      {t('certificates.downloadCertificate')}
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
