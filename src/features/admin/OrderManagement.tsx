import { useState } from 'react';
import { Search, CheckCircle2, XCircle, Eye } from 'lucide-react';
import { orders } from '@/data/mockData';
import { useTranslation } from 'react-i18next';
import { formatDate } from '@/utils/formatDate';

export function OrderManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [status, setStatus] = useState<'all' | 'completed' | 'cancelled' | 'refunded' | 'pending'>('all');
  const { t } = useTranslation();

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toString().includes(searchQuery) ||
      order.userName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = status === 'all' || order.status === status;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('admin.orders.title')}</h1>
        <p className="text-gray-600">{t('admin.orders.subtitle')}</p>
      </div>
      <div className="mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder={t('admin.orders.searchPlaceholder')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value as 'all' | 'completed' | 'cancelled' | 'refunded' | 'pending')} className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value="all">{t('admin.orders.allStatuses')}</option>
          <option value="completed">{t('admin.orders.completed')}</option>
          <option value="pending">{t('admin.orders.pending')}</option>
          <option value="cancelled">{t('admin.orders.cancelled')}</option>
          <option value="refunded">{t('admin.orders.refunded')}</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.orders.totalOrders')}</p><p className="text-gray-900">{orders.length}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.orders.revenue')}</p><p className="text-gray-900">${orders.reduce((sum, o) => sum + o.total, 0).toFixed(2)}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.orders.completed')}</p><p className="text-gray-900">{orders.filter(o => o.status === 'completed').length}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.orders.cancelled')}</p><p className="text-gray-900">{orders.filter(o => o.status === 'cancelled').length}</p></div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.order')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.customer')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.items')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.total')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.status')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.date')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.orders.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4"><span className="text-gray-900">#{order.id}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{order.userName}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{order.courses.length}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">${order.total.toFixed(2)}</span></td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full ${order.status === 'completed' ? 'bg-green-50 text-green-600' : order.status === 'pending' ? 'bg-yellow-50 text-yellow-600' : 'bg-red-50 text-red-600'}`}>
                      {t(`admin.orders.${order.status}`)}
                    </span>
                  </td>
                  <td className="px-6 py-4"><span className="text-gray-700">{formatDate(order.orderDate)}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="View"><Eye className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Mark Completed"><CheckCircle2 className="w-4 h-4 text-green-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Mark Failed"><XCircle className="w-4 h-4 text-red-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {filteredOrders.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600">{t('admin.orders.noOrders')}</p>
        </div>
      )}
    </div>
  );
}
