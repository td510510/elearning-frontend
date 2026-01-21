import { useEffect, useState } from 'react';
import { Search, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { orderAdminApi } from '@/services/admin.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface OrderDetail {
  id: number;
  course_id: number;
  price: number;
  course?: {
    id: number;
    title: string;
  };
}

interface Order {
  id: number;
  user_id: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  total_amount: string;
  total_courses: number;
  payment_method: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    email: string;
  };
  details?: OrderDetail[];
}

export function OrderManagement() {
  const { t } = useTranslation();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const params: Record<string, string | number> = {
        page,
        per_page: 10,
        search: searchTerm,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      const response = await orderAdminApi.getOrders(params);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setOrders((response as any).data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setTotalPages((response as any).pagination?.last_page || 1);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [page, statusFilter]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page === 1) {
        loadOrders();
      } else {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleViewDetails = async (orderId: number) => {
    try {
      setLoadingDetail(true);
      const response = await orderAdminApi.getOrderById(orderId);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setSelectedOrder((response as any).data.data);
        setIsDetailDialogOpen(true);
      }
    } catch (error) {
      console.error('Error loading order details:', error);
      toast.error('Failed to load order details');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: 'PENDING' | 'PAID' | 'CANCELLED') => {
    try {
      await orderAdminApi.updateOrderStatus(orderId, newStatus);
      toast.success('Order status updated successfully');
      alert('Cập nhật trạng thái đơn hàng thành công');
      loadOrders();
      if (selectedOrder?.id === orderId) {
        setIsDetailDialogOpen(false);
        setSelectedOrder(null);
      }
    } catch (error: unknown) {
      console.error('Error updating order status:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to update order status');
    }
  };

  const stats = {
    total: orders.length,
    paid: orders.filter((o) => o.status === 'PAID').length,
    pending: orders.filter((o) => o.status === 'PENDING').length,
    cancelled: orders.filter((o) => o.status === 'CANCELLED').length,
    totalRevenue: orders
      .filter((o) => o.status === 'PAID')
      .reduce((sum, o) => sum + parseFloat(o.total_amount), 0),
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('adminPages.orderManagement.title')}</h1>
        <p className="text-gray-600">{t('adminPages.orderManagement.subtitle')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.orderManagement.stats.total')}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.orderManagement.stats.paid')}</p>
          <p className="text-2xl font-bold text-green-600">{stats.paid}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.orderManagement.stats.pending')}</p>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.orderManagement.stats.cancelled')}</p>
          <p className="text-2xl font-bold text-red-600">{stats.cancelled}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.orderManagement.stats.revenue')}</p>
          <p className="text-2xl font-bold text-blue-600">
            {stats.totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 0 })} VND
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder={t('adminPages.orderManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t('adminPages.orderManagement.allStatus')} />
          </SelectTrigger>
          <SelectContent className="p-2">
            <SelectItem value="all">{t('adminPages.orderManagement.allStatus')}</SelectItem>
            <SelectItem value="PENDING">{t('adminPages.orderManagement.status.pending')}</SelectItem>
            <SelectItem value="PAID">{t('adminPages.orderManagement.status.paid')}</SelectItem>
            <SelectItem value="CANCELLED">{t('adminPages.orderManagement.status.cancelled')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.id')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.customer')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.courses')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.amount')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.payment')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.status')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.date')}</th>
                <th className="text-right py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.orderManagement.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {orders.length > 0 ? (
                orders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">#{order.id}</td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{order.user?.name}</p>
                        <p className="text-sm text-gray-500">{order.user?.email}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{order.total_courses}</td>
                    <td className="py-4 px-6 text-sm font-semibold text-gray-900">
                      {parseFloat(order.total_amount).toLocaleString('en-US', { maximumFractionDigits: 0 })} VND
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{order.payment_method}</td>
                    <td className="py-4 px-6 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${order.status === 'PAID'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                          }`}
                      >
                        {t(`adminPages.orderManagement.status.${order.status.toLowerCase()}`)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewDetails(order.id)}
                          disabled={loadingDetail}
                          className="cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Select
                          value={order.status}
                          onValueChange={(value: 'PENDING' | 'PAID' | 'CANCELLED') =>
                            handleStatusChange(order.id, value)
                          }
                        >
                          <SelectTrigger className="h-8 w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="PENDING">{t('adminPages.orderManagement.status.pending')}</SelectItem>
                            <SelectItem value="PAID">{t('adminPages.orderManagement.status.paid')}</SelectItem>
                            <SelectItem value="CANCELLED">{t('adminPages.orderManagement.status.cancelled')}</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    {t('adminPages.orderManagement.noOrders')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="cursor-pointer">
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer"
          >
            Next
          </Button>
        </div>
      )}

      {/* Order Details Dialog */}
      <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order Details - #{selectedOrder?.id}</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Customer</p>
                  <p className="text-sm text-gray-900">{selectedOrder.user?.name}</p>
                  <p className="text-sm text-gray-500">{selectedOrder.user?.email}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Payment Method</p>
                  <p className="text-sm text-gray-900">{selectedOrder.payment_method}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-700">Status</p>
                  <span
                    className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-medium ${selectedOrder.status === 'PAID'
                      ? 'bg-green-100 text-green-800'
                      : selectedOrder.status === 'PENDING'
                        ? 'bg-yellow-100 text-yellow-800'
                        : 'bg-red-100 text-red-800'
                      }`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Total Amount</p>
                  <p className="text-lg font-bold text-gray-900">
                    ${parseFloat(selectedOrder.total_amount).toLocaleString('en-US', { maximumFractionDigits: 0 })}
                  </p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Courses ({selectedOrder.total_courses})</p>
                <div className="space-y-2">
                  {selectedOrder.details?.map((detail) => (
                    <div key={detail.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm text-gray-900">{detail.course?.title || `Course ${detail.course_id}`}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        ${detail.price.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm font-medium text-gray-700">Created At</p>
                  <p className="text-sm text-gray-900">{new Date(selectedOrder.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">Updated At</p>
                  <p className="text-sm text-gray-900">{new Date(selectedOrder.updated_at).toLocaleString()}</p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
