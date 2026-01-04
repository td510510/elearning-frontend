import { useNavigate } from 'react-router-dom';
import { orders } from '@/data/mockData';
import { useTranslation } from 'react-i18next';
import { CreditCard, CheckCircle2, XCircle, Clock, AlertTriangle, BookOpen, Download } from 'lucide-react';
import { formatDate } from '@/utils/formatDate';

export function PurchaseHistory() {
    const { t } = useTranslation();
    const navigate = useNavigate();

    // Mock current user ID
    const currentUserId = '1';

    const userOrders = orders.filter(order => order.userId === currentUserId).sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed': return 'text-green-600 bg-green-50 border-green-200';
            case 'pending': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'cancelled': return 'text-red-600 bg-red-50 border-red-200';
            case 'refunded': return 'text-gray-600 bg-gray-50 border-gray-200';
            default: return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
            case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
            case 'cancelled': return <XCircle className="w-4 h-4 text-red-600" />;
            case 'refunded': return <AlertTriangle className="w-4 h-4 text-gray-600" />;
            default: return <CheckCircle2 className="w-4 h-4 text-gray-600" />;
        }
    };

    const handleBrowseCourses = () => {
        navigate('/courses');
    };

    // Map userOrders to a simplified 'purchases' format for the new UI structure
    const purchases = userOrders.flatMap(order =>
        order.courses.map(course => ({
            id: `${order.id}-${course.id}`, // Unique ID for each course in an order
            courseTitle: course.title,
            amount: course.price, // Assuming course.price is the amount for this specific course
            date: order.orderDate,
            status: order.status,
        }))
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">{t('purchaseHistory.title')}</h1>
                <p className="text-gray-600">{t('purchaseHistory.subtitle')}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {purchases.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">{t('purchaseHistory.course')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">{t('purchaseHistory.amount')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">{t('purchaseHistory.date')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">{t('purchaseHistory.status')}</th>
                                    <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {purchases.map((purchase) => (
                                    <tr key={purchase.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-50 rounded-lg">
                                                    <BookOpen className="w-5 h-5 text-blue-600" />
                                                </div>
                                                <span className="font-medium text-gray-900">{purchase.courseTitle}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600">${purchase.amount}</td>
                                        <td className="px-6 py-4 text-gray-600">{formatDate(purchase.date)}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">
                                                {getStatusIcon(purchase.status)}
                                                <span className={`capitalize ${getStatusColor(purchase.status)}`}>
                                                    {t(`purchaseHistory.status_${purchase.status}`, purchase.status)}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                                <Download className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-16 px-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CreditCard className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{t('purchaseHistory.noPurchases')}</h3>
                        <p className="text-gray-500 mb-6">{t('purchaseHistory.noPurchasesDesc')}</p>
                        <button
                            onClick={handleBrowseCourses}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                        >
                            <BookOpen className="w-4 h-4" />
                            {t('cart.browseCourses')}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
