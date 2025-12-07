import { useState } from 'react';
import { Search, Edit, Trash2, Play, Upload, Eye, AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { videos, courses } from '@/data/mockData';
import { useTranslation } from 'react-i18next';

export function VideoManagement() {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const { t } = useTranslation();

  const filteredVideos = videos.filter(video => {
    const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || video.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'processing':
        return <Clock className="w-4 h-4" />;
      case 'error':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ready':
        return 'bg-green-50 text-green-600';
      case 'processing':
        return 'bg-yellow-50 text-yellow-600';
      case 'error':
        return 'bg-red-50 text-red-600';
      default:
        return 'bg-gray-50 text-gray-600';
    }
  };

  const totalSize = videos.reduce((sum, v) => {
    const size = parseInt(v.size);
    return sum + (isNaN(size) ? 0 : size);
  }, 0);

  const totalViews = videos.reduce((sum, v) => sum + v.views, 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-gray-900 mb-2">{t('admin.videos.title')}</h1>
          <p className="text-gray-600">{t('admin.videos.subtitle')}</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Upload className="w-5 h-5" />
          {t('admin.videos.uploadVideo')}
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1">{t('admin.videos.stats.total')}</p>
          <p className="text-gray-900">{videos.length}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1">{t('admin.videos.stats.storage')}</p>
          <p className="text-gray-900">{totalSize} GB</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1">{t('admin.videos.stats.views')}</p>
          <p className="text-gray-900">{totalViews.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <p className="text-gray-600 mb-1">{t('admin.videos.stats.processing')}</p>
          <p className="text-gray-900">{videos.filter(v => v.status === 'processing').length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder={t('admin.videos.searchPlaceholder')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">{t('admin.videos.filters.allStatus')}</option>
          <option value="ready">{t('admin.videos.filters.ready')}</option>
          <option value="processing">{t('admin.videos.filters.processing')}</option>
          <option value="error">{t('admin.videos.filters.error')}</option>
        </select>
      </div>

      {/* Videos Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.video')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.course')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.duration')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.size')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.views')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.status')}</th>
                <th className="px-6 py-3 text-left text-gray-600">{t('admin.videos.table.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredVideos.map((video) => {
                const course = courses.find(c => c.id === video.courseId);
                return (
                  <tr key={video.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-20 h-12 bg-gray-200 rounded flex items-center justify-center">
                          <Play className="w-6 h-6 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-gray-900">{video.title}</p>
                          <p className="text-gray-600">{video.format}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{course?.title || 'Unknown'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{video.duration}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{video.size}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-gray-700">{video.views.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full flex items-center gap-1 w-fit ${getStatusColor(video.status)}`}>
                        {getStatusIcon(video.status)}
                        {video.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Edit className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4 text-red-600" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload Video Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-gray-900">{t('admin.videos.modal.title')}</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">{t('admin.videos.modal.course')}</label>
                <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>{course.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-gray-700 mb-2">{t('admin.videos.modal.videoTitle')}</label>
                <input
                  type="text"
                  placeholder={t('admin.videos.modal.enterTitle')}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">{t('admin.videos.modal.videoFile')}</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-900 mb-2">{t('admin.videos.modal.clickToUpload')}</p>
                  <p className="text-gray-600">{t('admin.videos.modal.fileHint')}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2">{t('admin.videos.modal.duration')}</label>
                  <input
                    type="text"
                    placeholder="e.g., 45:30"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 mb-2">{t('admin.videos.modal.format')}</label>
                  <select className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                    <option>MP4</option>
                    <option>MOV</option>
                    <option>AVI</option>
                  </select>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex gap-3 justify-end">
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {t('admin.videos.modal.cancel')}
              </button>
              <button
                onClick={() => setShowUploadModal(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {t('admin.videos.modal.upload')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
