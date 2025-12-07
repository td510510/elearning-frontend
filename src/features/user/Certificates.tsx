import { Award, Download, Share2, Calendar, Linkedin } from 'lucide-react';
import { useState, useEffect } from 'react';
import { certificates as mockCertificates, type Certificate } from '@/data/mockData';

import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export function Certificates() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate API call
    const fetchCertificates = async () => {
      try {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 500));
        setCertificates(mockCertificates); // bà thảo done be rùi thế vào
      } catch (error) {
        console.error('Failed to fetch certificates:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCertificates();
  }, []);

  const { t } = useTranslation();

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
                    <p className="text-blue-100 mb-4">{cert.courseTitle}</p>
                    <div className="inline-block px-4 py-2 bg-white/20 rounded-lg">
                      <p className="text-white">{t('certificates.grade')}: {cert.grade}</p>
                    </div>
                  </div>
                </div>

                {/* Certificate Details */}
                <div className="md:w-3/5 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-gray-900 mb-2">{t('certificates.courseTitle')}: {cert.courseTitle}</h3>
                      <p className="text-gray-600 mb-1">{t('certificates.instructor')}: {cert.instructor}</p>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{t('certificates.completed')}: {cert.completionDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">{t('certificates.certificateId')}</p>
                    <p className="text-gray-900">{cert.certificateId}</p>
                  </div>

                  <div className="flex gap-3">
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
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

                  <p className="text-gray-600 mt-4">
                    {t('certificates.verifyCertificate')}:{' '}
                    <Link to={`/verify/${cert.certificateId}`} target="_blank" className="text-blue-600 hover:underline">
                      studyclub.com/verify/{cert.certificateId}
                    </Link>
                  </p>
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
