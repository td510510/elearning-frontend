import { useState } from 'react';
import { Search, Mail, Ban, UserCheck } from 'lucide-react';
import { users } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function UserManagement() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState('all');

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilterRole(e.target.value);
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('admin.users.title')}</h1>
        <p className="text-gray-600">{t('admin.users.subtitle')}</p>
      </div>
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder={t('admin.users.searchPlaceholder')} value={searchQuery} onChange={handleSearchChange} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <select value={filterRole} onChange={handleRoleChange} className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
          <option value="all">{t('admin.users.allRoles')}</option>
          <option value="student">{t('admin.users.roles.student')}</option>
          <option value="instructor">{t('admin.users.roles.instructor')}</option>
          <option value="admin">{t('admin.users.roles.admin')}</option>
        </select>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.users.stats.total')}</p><p className="text-gray-900">{users.length}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.users.stats.students')}</p><p className="text-gray-900">{users.filter(u => u.role === 'student').length}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.users.stats.instructors')}</p><p className="text-gray-900">{users.filter(u => u.role === 'instructor').length}</p></div>
        <div className="bg-white rounded-lg p-4 border border-gray-200"><p className="text-gray-600 mb-1">{t('admin.users.stats.active')}</p><p className="text-gray-900">{users.filter(u => u.status === 'active').length}</p></div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.user')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.role')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.enrolled')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.completed')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.hours')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.status')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.users.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />
                      <div>
                        <p className="text-gray-900">{user.name}</p>
                        <p className="text-gray-600">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full ${user.role === 'admin' ? 'bg-purple-50 text-purple-600' : user.role === 'instructor' ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-600'}`}>{user.role}</span>
                  </td>
                  <td className="px-6 py-4"><span className="text-gray-700">{user.enrolledCourses}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{user.completedCourses}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{user.totalHours}h</span></td>
                  <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full ${user.status === 'active' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>{user.status}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title={t('admin.users.actions.sendEmail')}><Mail className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title={t('admin.users.actions.viewDetails')}><UserCheck className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title={t('admin.users.actions.banUser')}><Ban className="w-4 h-4 text-red-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {filteredUsers.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600">{t('admin.users.noUsersFound')}</p>
        </div>
      )}
    </div>
  );
}
