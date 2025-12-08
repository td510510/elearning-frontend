import { useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { categories } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function CategoryManagement() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  const filteredCategories = categories.filter(cat =>
    cat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cat.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => setNewCategory({ name: '', description: '' });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">{t('admin.categories.title')}</h1>
        <p className="text-gray-600">{t('admin.categories.subtitle')}</p>
      </div>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder={t('admin.categories.searchPlaceholder')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
        <button className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap flex items-center justify-center gap-2" onClick={() => setIsAdding(true)}>
          <Plus className="w-5 h-5" /> {t('admin.categories.addCategory')}
        </button>
      </div>
      {isAdding && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="text" placeholder={t('admin.categories.modal.name')} value={newCategory.name} onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })} className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
            <input type="text" placeholder={t('admin.categories.modal.description')} value={newCategory.description} onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })} className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
          </div>
          <div className="mt-4 flex gap-3">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">{t('admin.categories.modal.save')}</button>
            <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50" onClick={() => { setIsAdding(false); resetForm(); }}>{t('admin.categories.modal.cancel')}</button>
          </div>
        </div>
      )}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.categories.table.name')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.categories.table.description')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.categories.table.courses')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.categories.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCategories.map((category) => (
                <tr key={category.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4"><span className="text-gray-900">{category.name}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{category.description}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{category.courseCount}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Edit"><Edit className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Delete"><Trash2 className="w-4 h-4 text-red-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {filteredCategories.length === 0 && (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <p className="text-gray-600">{t('admin.categories.noCategories')}</p>
        </div>
      )}
    </div>
  );
}
