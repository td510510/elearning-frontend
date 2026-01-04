import { useState } from 'react';
import { Search, Plus, Edit, Trash2, Eye } from 'lucide-react';
import { courses } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function CourseManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const { t } = useTranslation();

  const filteredCourses = courses.filter(course =>
    course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-gray-900 mb-2">{t('admin.courses.title')}</h1>
          <p className="text-gray-600">{t('admin.courses.subtitle')}</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Plus className="w-5 h-5" />
          {t('admin.courses.create')}
        </button>
      </div>
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input type="text" placeholder={t('admin.courses.search')} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.course')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.category')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.level')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.students')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.rating')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.price')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.courses.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCourses.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={course.thumbnail} alt={course.title} className="w-16 h-12 object-cover rounded-lg" />
                      <div>
                        <p className="text-gray-900">{course.title}</p>
                        <p className="text-gray-600">{course.instructor}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4"><span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full">{course.category.name}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{course.level}</span></td>
                  <td className="px-6 py-4"><span className="text-gray-700">{course.enrolled.toLocaleString()}</span></td>
                  <td className="px-6 py-4"><div className="flex items-center gap-1"><span className="text-gray-900">{course.rating}</span><span className="text-yellow-500">★</span></div></td>
                  <td className="px-6 py-4"><span className="text-gray-900">${course.price}</span></td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Eye className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Edit className="w-4 h-4 text-gray-600" /></button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-red-600" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6 border-b border-gray-200"><h2 className="text-gray-900">{t('admin.courses.modal.title')}</h2></div>
            <div className="p-6 space-y-4">
              <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.courseTitle')}</label><input type="text" placeholder={t('admin.courses.modal.enterTitle')} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div>
              <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.description')}</label><textarea placeholder={t('admin.courses.modal.enterDescription')} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.category')}</label><select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"><option>Web Development</option><option>Data Science</option><option>Design</option><option>Mobile Development</option></select></div>
                <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.level')}</label><select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.price')}</label><input type="number" placeholder="0.00" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div>
                <div><label className="block text-gray-700 mb-2">{t('admin.courses.modal.duration')}</label><input type="text" placeholder={t('admin.courses.modal.enterDuration')} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent" /></div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">{t('admin.courses.modal.cancel')}</button>
              <button onClick={() => setShowCreateModal(false)} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">{t('admin.courses.modal.create')}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
