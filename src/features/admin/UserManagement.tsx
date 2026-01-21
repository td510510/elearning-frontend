import { useEffect, useState } from 'react';
import { Search, Edit, Trash2, Ban, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { userApi } from '@/services/admin.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface User {
  id: number;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'BANNED';
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
  orders_count?: number;
}

interface UserFormData {
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
  status: 'ACTIVE' | 'BANNED';
  password?: string;
}

export function UserManagement() {
  const { t } = useTranslation();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<UserFormData>({
    name: '',
    email: '',
    role: 'USER',
    status: 'ACTIVE',
  });

  const loadUsers = async () => {
    try {
      setLoading(true);
      const params: Record<string, string | number> = {
        page,
        per_page: 10,
        search: searchTerm,
      };
      if (roleFilter !== 'all') {
        params.role = roleFilter;
      }
      const response = await userApi.getUsers(params);
      if (response.data) {
        setUsers(response.data);
        setTotalPages(response.pagination?.last_page || 1);
      }
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [page, roleFilter]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page === 1) {
        loadUsers();
      } else {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleOpenDialog = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', role: 'USER', status: 'ACTIVE' });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      toast.error('Name and email are required');
      return;
    }

    try {
      if (editingUser) {
        await userApi.updateUser(editingUser.id, formData);
        toast.success('User updated successfully');
        alert('Cập nhật người dùng thành công');
      }
      setIsDialogOpen(false);
      loadUsers();
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast.error(error.response?.data?.message || 'Failed to save user');
    }
  };

  const handleToggleStatus = async (user: User) => {
    try {
      const newStatus = user.status === 'ACTIVE' ? 'BANNED' : 'ACTIVE';
      await userApi.updateUserStatus(user.id, newStatus);
      toast.success(`User ${newStatus === 'BANNED' ? 'banned' : 'activated'} successfully`);
      loadUsers();
    } catch (error: any) {
      console.error('Error updating user status:', error);
      toast.error(error.response?.data?.message || 'Failed to update user status');
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    try {
      await userApi.deleteUser(deletingUser.id);
      toast.success('User deleted successfully');
      alert('Xóa người dùng thành công');
      setIsDeleteDialogOpen(false);
      loadUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.message || 'Failed to delete user');
    }
  };

  const stats = {
    total: users.length,
    users: users.filter((u) => u.role === 'USER').length,
    admins: users.filter((u) => u.role === 'ADMIN').length,
    active: users.filter((u) => u.status === 'ACTIVE').length,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('adminPages.userManagement.title')}</h1>
        <p className="text-gray-600">{t('adminPages.userManagement.subtitle')}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.userManagement.stats.totalUsers')}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.userManagement.stats.students')}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.users}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.userManagement.stats.admins')}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.admins}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1 text-sm">{t('adminPages.userManagement.stats.active')}</p>
          <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-4 items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder={t('adminPages.userManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t('adminPages.userManagement.allRoles')} />
          </SelectTrigger>
          <SelectContent className="p-2">
            <SelectItem value="all">{t('adminPages.userManagement.allRoles')}</SelectItem>
            <SelectItem value="USER">{t('adminPages.userManagement.roles.user')}</SelectItem>
            <SelectItem value="ADMIN">{t('adminPages.userManagement.roles.admin')}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Users Table */}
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
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.id')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.user')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.role')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.orders')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.joined')}</th>
                <th className="text-right py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.userManagement.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">{user.id}</td>
                    <td className="py-4 px-6">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{user.name}</p>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </td>
                    <td className="py-4 px-6">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${user.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                          }`}
                      >
                        {t(`adminPages.userManagement.roles.${user.role.toLowerCase()}`)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600">{user.orders_count || 0}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(user)}
                          title="Edit"
                          className="cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleToggleStatus(user)}
                          title={user.status === 'ACTIVE' ? 'Ban' : 'Activate'}
                          className="cursor-pointer"
                        >
                          {user.status === 'ACTIVE' ? (
                            <Ban className="w-4 h-4 text-orange-600" />
                          ) : (
                            <UserCheck className="w-4 h-4 text-green-600" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDeletingUser(user);
                            setIsDeleteDialogOpen(true);
                          }}
                          title="Delete"
                          className="cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    {t('adminPages.userManagement.noUsers')}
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
            {t('adminPages.userManagement.previous')}
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600">
            {t('common.page')} {page} {t('common.of')} {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="cursor-pointer"
          >
            {t('adminPages.userManagement.next')}
          </Button>
        </div>
      )}

      {/* Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">{t('adminPages.userManagement.modal.editTitle')}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.userManagement.modal.name')}</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t('adminPages.userManagement.modal.name')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.userManagement.modal.email')}</label>
                <Input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@example.com"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.userManagement.modal.role')}</label>
                <Select value={formData.role} onValueChange={(value: 'USER' | 'ADMIN') => setFormData({ ...formData, role: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USER">{t('adminPages.userManagement.roles.user')}</SelectItem>
                    <SelectItem value="ADMIN">{t('adminPages.userManagement.roles.admin')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.userManagement.modal.cancel')}
              </Button>
              <Button onClick={handleSubmit} className="cursor-pointer">{t('adminPages.userManagement.modal.update')}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Dialog */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{t('adminPages.userManagement.modal.deleteConfirm')}</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                {t('adminPages.userManagement.modal.deleteWarning', { name: deletingUser?.name })}
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.userManagement.modal.cancel')}
              </Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                {t('adminPages.userManagement.modal.delete')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
