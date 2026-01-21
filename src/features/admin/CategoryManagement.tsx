import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { categoryApi } from '@/services/admin.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

interface Category {
  id: number;
  name: string;
  code: string;
  courses_count?: number;
  created_at?: string;
  updated_at?: string;
}

interface CategoryFormData {
  name: string;
  code: string;
}

export function CategoryManagement() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState<CategoryFormData>({ name: '', code: '' });
  const [formErrors, setFormErrors] = useState<Partial<CategoryFormData>>({});

  const loadCategories = async () => {
    try {
      setLoading(true);
      const response = await categoryApi.getCategories({ page, per_page: 10 });
      if (response.data) {
        setCategories(response.data);
        setTotalPages(response.pagination?.last_page || 1);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, [page]);

  const handleOpenDialog = (category?: Category) => {
    if (category) {
      setEditingCategory(category);
      setFormData({ name: category.name, code: category.code });
    } else {
      setEditingCategory(null);
      setFormData({ name: '', code: '' });
    }
    setFormErrors({});
    setIsDialogOpen(true);
  };

  const validateForm = (): boolean => {
    const errors: Partial<CategoryFormData> = {};
    if (!formData.name.trim()) errors.name = 'Name is required';
    if (!formData.code.trim()) errors.code = 'Code is required';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      if (editingCategory) {
        await categoryApi.updateCategory(editingCategory.id, formData);
        toast.success('Category updated successfully');
        alert('Cập nhật danh mục thành công');
      } else {
        await categoryApi.createCategory(formData);
        toast.success('Category created successfully');
        alert('Tạo danh mục thành công');
      }
      setIsDialogOpen(false);
      loadCategories();
    } catch (error: any) {
      console.error('Error saving category:', error);
      toast.error(error.response?.data?.message || 'Failed to save category');
    }
  };

  const handleDelete = async () => {
    if (!deletingCategory) return;

    try {
      await categoryApi.deleteCategory(deletingCategory.id);
      toast.success('Category deleted successfully');
      alert('Xóa danh mục thành công');
      setIsDeleteDialogOpen(false);
      loadCategories();
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast.error(error.response?.data?.message || 'Failed to delete category');
    }
  };

  const filteredCategories = categories.filter(
    (category) =>
      category.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      category.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('adminPages.categoryManagement.title')}</h1>
        <p className="text-gray-600">{t('adminPages.categoryManagement.subtitle')}</p>
      </div>

      <div className="flex justify-between items-center mb-6">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder={t('adminPages.categoryManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Button onClick={() => handleOpenDialog()} className="ml-4 cursor-pointer">
          <Plus className="w-4 h-4 mr-2" />
          {t('adminPages.categoryManagement.addCategory')}
        </Button>
      </div>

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
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.categoryManagement.table.id')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.categoryManagement.table.name')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.categoryManagement.table.code')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.categoryManagement.table.courses')}</th>
                <th className="text-right py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.categoryManagement.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {filteredCategories.length > 0 ? (
                filteredCategories.map((category) => (
                  <tr key={category.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm text-gray-900">{category.id}</td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">{category.name}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{category.code}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">
                      {category.courses_count || 0} {t('common.courses')}
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(category)}
                          className="cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDeletingCategory(category);
                            setIsDeleteDialogOpen(true);
                          }}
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
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    {t('adminPages.categoryManagement.noCategories')}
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
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="cursor-pointer"
          >
            {t('adminPages.categoryManagement.previous')}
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
            {t('adminPages.categoryManagement.next')}
          </Button>
        </div>
      )}

      {/* Add/Edit Dialog */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCategory ? t('adminPages.categoryManagement.modal.editTitle') : t('adminPages.categoryManagement.modal.addTitle')}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.categoryManagement.modal.name')}</label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder={t('adminPages.categoryManagement.modal.name')}
                />
                {formErrors.name && <p className="text-sm text-red-600 mt-1">{t('adminPages.categoryManagement.modal.nameRequired')}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.categoryManagement.modal.code')}</label>
                <Input
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="Category code (e.g., WEB_DEV)"
                />
                {formErrors.code && <p className="text-sm text-red-600 mt-1">{t('adminPages.categoryManagement.modal.codeRequired')}</p>}
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.categoryManagement.modal.cancel')}
              </Button>
              <Button onClick={handleSubmit} className="cursor-pointer">{editingCategory ? t('adminPages.categoryManagement.modal.update') : t('adminPages.categoryManagement.modal.create')}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{t('adminPages.categoryManagement.modal.deleteConfirm')}</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                {t('adminPages.categoryManagement.modal.deleteWarning', { name: deletingCategory?.name })}
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.categoryManagement.modal.cancel')}
              </Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                {t('adminPages.categoryManagement.modal.delete')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
