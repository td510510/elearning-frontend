import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CreditCard, CheckCircle2, XCircle, Clock, BookOpen } from 'lucide-react';
import { formatDate } from '@/utils/formatDate';
import { orderApi } from '@/services/order.api';

interface Order {
    id: string | number;
    total_amount: number;
    total_courses: number;
    status: 'PAID' | 'PENDING' | 'CANCELLED';
    payment_method: string;
    details?: Array<{
        course: {
            id: string | number;
            title: string;
            price: string;
            thumbnail?: string;
        };
    }>;
    created_at: string;
    updated_at: string;
}

interface PaginationData {
    current_page: number;
    per_page: number;
    total: number;
    last_page: number;
}

export function PurchaseHistory() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [pagination, setPagination] = useState<PaginationData>({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Fetch orders on mount and when pagination changes
    useEffect(() => {
        fetchOrders(pagination.current_page);
    }, []);

    const fetchOrders = async (page: number = 1) => {
        try {
            setLoading(true);
            setError(null);
            const response = await orderApi.getOrders({ page, per_page: 10 }) as {
                message: string;
                data: Order[];
                pagination: PaginationData;
            };
            setOrders(response.data || []);
            setPagination(response.pagination);
        } catch (err) {
            setError(t('common.error') || 'Failed to load orders');
            console.error('Error fetching orders:', err);
        } finally {
            setLoading(false);
        }
    };

    const mapStatusToDisplay = (status: string): string => {
        const statusMap: Record<string, string> = {
            'PAID': 'completed',
            'PENDING': 'pending',
            'CANCELLED': 'cancelled',
        };
        return statusMap[status] || 'pending';
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'completed':
                return 'text-green-600 bg-green-50 border-green-200';
            case 'pending':
                return 'text-yellow-600 bg-yellow-50 border-yellow-200';
            case 'cancelled':
                return 'text-red-600 bg-red-50 border-red-200';
            default:
                return 'text-gray-600 bg-gray-50 border-gray-200';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'completed':
                return <CheckCircle2 className="w-4 h-4 text-green-600" />;
            case 'pending':
                return <Clock className="w-4 h-4 text-yellow-600" />;
            case 'cancelled':
                return <XCircle className="w-4 h-4 text-red-600" />;
            default:
                return <CheckCircle2 className="w-4 h-4 text-gray-600" />;
        }
    };

    const handleBrowseCourses = () => {
        navigate('/courses');
    };

    const handlePreviousPage = () => {
        if (pagination.current_page > 1) {
            fetchOrders(pagination.current_page - 1);
        }
    };

    const handleNextPage = () => {
        if (pagination.current_page < pagination.last_page) {
            fetchOrders(pagination.current_page + 1);
        }
    };

    // Flatten orders to courses for table display
    const purchases = orders.flatMap((order) =>
        (order.details || []).map((detail) => ({
            id: `${order.id}-${detail.course.id}`,
            orderId: order.id,
            courseTitle: detail.course.title,
            amount: detail.course.price,
            date: order.created_at,
            status: mapStatusToDisplay(order.status),
            paymentMethod: order.payment_method,
        }))
    );

    const formatPaymentMethod = (paymentMethod: string) => {
        const methodMap: Record<string, string> = {
            'COD': t('purchaseHistory.paymentMethodCOD') || 'Cash on Delivery',
            'CARD': t('purchaseHistory.paymentMethodCARD') || 'Card',
            'BANK_TRANSFER': t('purchaseHistory.paymentMethodBANK_TRANSFER') || 'Bank Transfer',
        };
        return methodMap[paymentMethod] || paymentMethod;
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900">{t('purchaseHistory.title')}</h1>
                <p className="text-gray-600">{t('purchaseHistory.subtitle')}</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                {loading ? (
                    <div className="text-center py-16 px-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse" />
                        <p className="text-gray-500">{t('common.loading') || 'Loading...'}</p>
                    </div>
                ) : error ? (
                    <div className="text-center py-16 px-4">
                        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <XCircle className="w-8 h-8 text-red-600" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">{t('common.error')}</h3>
                        <p className="text-gray-500">{error}</p>
                    </div>
                ) : purchases.length > 0 ? (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                                            {t('purchaseHistory.course')}
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                                            {t('purchaseHistory.amount')}
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                                            {t('purchaseHistory.date')}
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                                            {t('purchaseHistory.status')}
                                        </th>
                                        <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">
                                            {t('purchaseHistory.paymentMethod')}
                                        </th>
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
                                            <td className="px-6 py-4 text-gray-600">{parseFloat(purchase.amount).toFixed(0)} VND</td>
                                            <td className="px-6 py-4 text-gray-600">{formatDate(purchase.date)}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    {getStatusIcon(purchase.status)}
                                                    <span className={`capitalize ${getStatusColor(purchase.status)}`}>
                                                        {t(`purchaseHistory.status_${purchase.status}`, purchase.status)}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-600">{formatPaymentMethod(purchase.paymentMethod)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {pagination.last_page > 1 && (
                            <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200 bg-gray-50">
                                <div className="text-sm text-gray-600">
                                    Page {pagination.current_page} of {pagination.last_page}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={handlePreviousPage}
                                        disabled={pagination.current_page === 1}
                                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {t('common.previous') || 'Previous'}
                                    </button>
                                    <button
                                        onClick={handleNextPage}
                                        disabled={pagination.current_page === pagination.last_page}
                                        className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                    >
                                        {t('common.next') || 'Next'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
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
