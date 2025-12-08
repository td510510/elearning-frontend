import { useNavigate } from 'react-router-dom';
import { orders } from '@/data/mockData';
import { useTranslation } from 'react-i18next';
import { Calendar, CreditCard, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';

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
            case 'completed': return CheckCircle2;
            case 'pending': return Clock;
            case 'cancelled': return XCircle;
            case 'refunded': return AlertTriangle;
            default: return CheckCircle2;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="p-6 border-b border-gray-200">
                        <h1 className="text-2xl font-bold text-gray-900">{t('purchaseHistory.title')}</h1>
                        <p className="text-gray-600 mt-1">{t('purchaseHistory.subtitle')}</p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{t('purchaseHistory.course')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{t('purchaseHistory.amount')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{t('purchaseHistory.date')}</th>
                                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">{t('purchaseHistory.status')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {userOrders.map((order) => {
                                    const StatusIcon = getStatusIcon(order.status);
                                    return (
                                        <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-6">
                                                <div className="space-y-2">
                                                    {order.courses.map((course) => (
                                                        <div key={course.id} className="font-medium text-gray-900">
                                                            {course.title}
                                                        </div>
                                                    ))}
                                                    <div className="text-sm text-gray-500">
                                                        ID: {order.id}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-6 text-gray-900 font-medium">
                                                ${order.total.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-6 text-gray-600">
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="w-4 h-4" />
                                                    {new Date(order.orderDate).toLocaleDateString()}
                                                </div>
                                            </td>
                                            <td className="px-6 py-6">
                                                <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(order.status)}`}>
                                                    <StatusIcon className="w-4 h-4" />
                                                    {t(`purchaseHistory.status_${order.status}`)}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {userOrders.length === 0 && (
                        <div className="text-center py-12">
                            <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                            <h3 className="text-lg font-medium text-gray-900">{t('purchaseHistory.noPurchases')}</h3>
                            <p className="text-gray-500 mt-2">{t('purchaseHistory.noPurchasesDesc')}</p>
                            <button
                                onClick={() => navigate('/courses')}
                                className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                            >
                                {t('cart.browseCourses')}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
