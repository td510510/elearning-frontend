import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Award, CheckCircle, Download, Share2 } from 'lucide-react';
import { certificates as mockCertificates, type Certificate } from '@/data/mockData';
import { appConfig } from '@/config/app.config';
import { useTranslation } from 'react-i18next';
import { Navbar } from '@/components/layout/Navbar';
import { useAuthStore } from '@/store/authStore';

export function VerificationPage() {
    const { certificateId } = useParams<{ certificateId: string }>();
    const [certificate, setCertificate] = useState<Certificate | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { t } = useTranslation();
    const { isLoggedIn, isAdmin, toggleAdmin, logout } = useAuthStore();

    useEffect(() => {
        // Simulate API call to verify certificate
        const verifyCertificate = async () => {
            try {
                await new Promise(resolve => setTimeout(resolve, 800));
                // Find certificate regardless of case
                const found = mockCertificates.find(
                    c => c.certificateId.toLowerCase() === certificateId?.toLowerCase()
                );
                setCertificate(found || null);
            } catch (error) {
                console.error('Verification failed:', error);
            } finally {
                setIsLoading(false);
            }
        };

        verifyCertificate();
    }, [certificateId]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar isLoggedIn={isLoggedIn} isAdmin={isAdmin} onToggleUserMode={toggleAdmin} onLogout={logout} />
                <div className="flex items-center justify-center p-4 h-[calc(100vh-64px)]">
                    <div className="animate-pulse flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-200 rounded-full mb-4"></div>
                        <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
                        <div className="h-4 bg-gray-200 rounded w-32"></div>
                    </div>
                </div>
            </div>
        );
    }

    if (!certificate) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar isLoggedIn={isLoggedIn} isAdmin={isAdmin} onToggleUserMode={toggleAdmin} onLogout={logout} />
                <div className="flex items-center justify-center p-4 h-[calc(100vh-64px)]">
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 text-center max-w-md w-full">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Award className="w-8 h-8 text-red-600" />
                        </div>
                        <h1 className="text-xl font-semibold text-gray-900 mb-2">{t('certificates.notFound')}</h1>
                        <p className="text-gray-600 mb-6">{t('certificates.notFoundDescription')}</p>
                        <Link to="/" className="text-blue-600 hover:text-blue-700 font-medium">
                            {t('common.backHome')}
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar isLoggedIn={isLoggedIn} isAdmin={isAdmin} onToggleUserMode={toggleAdmin} onLogout={logout} />
            <div className="py-12 px-4 sm:px-6 lg:px-8">
                <div className="max-w-4xl mx-auto">
                    {/* Verification Badge */}
                    <div className="bg-white rounded-xl shadow-sm border border-green-200 p-6 mb-8 flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-6 h-6 text-green-600" />
                        </div>
                        <div>
                            <h1 className="text-lg font-semibold text-green-800 mb-1">
                                {t('certificates.verified')}
                            </h1>
                            <p className="text-green-700">
                                {t('certificates.verifiedDescription', { date: certificate.completionDate })}
                            </p>
                        </div>
                    </div>

                    {/* Certificate Display */}
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden mb-8">
                        <div className="p-8 md:p-12 relative">
                            {/* Background Pattern */}
                            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
                            <div className="absolute top-0 right-0 p-8 opacity-10">
                                <Award className="w-64 h-64" />
                            </div>

                            <div className="relative z-10 text-center">
                                <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mx-auto mb-8 shadow-md">
                                    <span className="text-2xl font-bold text-white tracking-widest">
                                        {appConfig.appName.substring(0, 2).toUpperCase()}
                                    </span>
                                </div>

                                <h2 className="text-gray-500 uppercase tracking-[0.2em] mb-2">{t('certificates.certificateOfCompletion')}</h2>

                                <div className="my-8">
                                    <p className="text-gray-600 mb-2">{t('certificates.awardedTo')}</p>
                                    <h3 className="text-3xl md:text-4xl font-serif text-gray-900 font-bold mb-4">
                                        {certificate.studentName}
                                    </h3>
                                </div>

                                <div className="my-8 border-t border-b border-gray-100 py-8">
                                    <p className="text-gray-600 mb-2">{t('certificates.forSuccessfullyCompleting')}</p>
                                    <h4 className="text-2xl text-blue-600 font-semibold mb-2">{certificate.courseTitle}</h4>
                                    <p className="text-gray-500">{t('certificates.grade')}: {certificate.grade} • {certificate.completionDate}</p>
                                </div>

                                <div className="flex flex-col md:flex-row items-center justify-between gap-8 mt-12 text-left">
                                    <div>
                                        <div className="h-12 w-32 bg-contain bg-no-repeat bg-center mb-2" style={{ backgroundImage: 'url("/signature.png")' }}>
                                            {/* Signature placeholder */}
                                            <span className="font-script text-2xl text-gray-400">Signature</span>
                                        </div>
                                        <p className="text-sm font-semibold text-gray-900">{certificate.instructor}</p>
                                        <p className="text-xs text-gray-500">Instructor</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-400 mb-1">{t('certificates.verificationId')}</p>
                                        <p className="font-mono text-sm text-gray-600">{certificate.certificateId}</p>
                                        <p className="text-xs text-blue-500 mt-1">
                                            studyclub.com/verify/{certificate.certificateId}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-gray-50 px-8 py-4 border-t border-gray-200 flex justify-between items-center">
                            <div className="flex gap-2">
                                <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium">
                                    <Download className="w-4 h-4" />
                                    {t('certificates.downloadPDF')}
                                </button>
                                <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-white transition-colors text-sm font-medium">
                                    <Share2 className="w-4 h-4" />
                                    {t('certificates.share')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
