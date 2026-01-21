import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { courseAdminApi, categoryApi } from '@/services/admin.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface Course {
  id: number;
  category_id: number;
  title: string;
  description: string;
  code: string;
  price: number;
  instructor: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PREMIERE';
  image_url?: string;
  category?: {
    id: number;
    name: string;
  };
}

interface Category {
  id: number;
  name: string;
}

interface CourseFormData {
  category_id: number;
  title: string;
  description: string;
  code: string;
  price: number;
  instructor: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PREMIERE';
  image_url?: string;
  [key: string]: unknown;
}

export function CourseManagement() {
  const { t } = useTranslation();
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [deletingCourse, setDeletingCourse] = useState<Course | null>(null);
  const [formData, setFormData] = useState<CourseFormData>({
    category_id: 0,
    title: '',
    description: '',
    code: '',
    price: 0,
    instructor: '',
    status: 'ACTIVE',
    image_url: '',
  });

  const loadCourses = async () => {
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
      if (categoryFilter !== 'all') {
        params.category_id = categoryFilter;
      }
      const response = await courseAdminApi.getCourses(params);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setCourses((response as any).data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setTotalPages((response as any).pagination?.last_page || 1);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      const response = await categoryApi.getCategories({ per_page: 100 });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setCategories((response as any).data);
      }
    } catch (error) {
      console.error('Error loading categories:', error);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    loadCourses();
  }, [page, statusFilter, categoryFilter]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page === 1) {
        loadCourses();
      } else {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);

  const handleOpenDialog = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        category_id: course.category_id,
        title: course.title,
        description: course.description,
        code: course.code,
        price: course.price,
        instructor: course.instructor,
        status: course.status,
        image_url: course.image_url || '',
      });
    } else {
      setEditingCourse(null);
      setFormData({
        category_id: categories[0]?.id || 0,
        title: '',
        description: '',
        code: '',
        price: 0,
        instructor: '',
        status: 'ACTIVE',
        image_url: '',
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.code.trim() || !formData.category_id) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingCourse) {
        await courseAdminApi.updateCourse(editingCourse.id, formData);
        toast.success('Course updated successfully');
        alert('Cập nhật khóa học thành công');
      } else {
        await courseAdminApi.createCourse(formData);
        toast.success('Course created successfully');
        alert('Tạo khóa học thành công');
      }
      setIsDialogOpen(false);
      loadCourses();
    } catch (error: unknown) {
      console.error('Error saving course:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to save course');
    }
  };

  const handleDelete = async () => {
    if (!deletingCourse) return;

    try {
      await courseAdminApi.deleteCourse(deletingCourse.id);
      toast.success('Course deleted successfully');
      alert('Xóa khóa học thành công');
      setIsDeleteDialogOpen(false);
      loadCourses();
    } catch (error: unknown) {
      console.error('Error deleting course:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to delete course');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('adminPages.courseManagement.title')}</h1>
        <p className="text-gray-600">{t('adminPages.courseManagement.subtitle')}</p>
      </div>

      <div className="flex gap-4 items-center mb-6 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder={t('adminPages.courseManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={t('adminPages.courseManagement.allStatus')} />
          </SelectTrigger>
          <SelectContent className="p-2 bg-white cursor-pointer">
            <SelectItem value="all">{t('adminPages.courseManagement.allStatus')}</SelectItem>
            <SelectItem value="ACTIVE">{t('adminPages.courseManagement.status.active')}</SelectItem>
            <SelectItem value="INACTIVE">{t('adminPages.courseManagement.status.inactive')}</SelectItem>
            <SelectItem value="PREMIERE">{t('adminPages.courseManagement.status.premiere')}</SelectItem>
          </SelectContent>
        </Select>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-48 bg-white">
            <SelectValue placeholder={t('adminPages.courseManagement.allCategories')} />
          </SelectTrigger>
          <SelectContent className="bg-white p-2 cursor-pointer">
            <SelectItem value="all" className="bg-white">{t('adminPages.courseManagement.allCategories')}</SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id.toString()}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={() => handleOpenDialog()} className="cursor-pointer">
          <Plus className="w-4 h-4 mr-2" />
          {t('adminPages.courseManagement.addCourse')}
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20 rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.code')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.title')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.category')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.instructor')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.price')}</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.status')}</th>
                <th className="text-right py-3 px-6 text-sm font-semibold text-gray-600">{t('adminPages.courseManagement.table.actions')}</th>
              </tr>
            </thead>
            <tbody>
              {courses.length > 0 ? (
                courses.map((course) => (
                  <tr key={course.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm font-mono text-gray-600">{course.code}</td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">{course.title}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{course.category?.name}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{course.instructor}</td>
                    <td className="py-4 px-6 text-sm font-semibold text-gray-900">
                      {course.price.toLocaleString()} VND
                    </td>
                    <td className="py-4 px-6 text-sm">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${course.status === 'ACTIVE'
                          ? 'bg-green-100 text-green-800'
                          : course.status === 'PREMIERE'
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-gray-100 text-gray-800'
                          }`}
                      >
                        {t(`adminPages.courseManagement.status.${course.status.toLowerCase()}`)}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(course)}
                          className="cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDeletingCourse(course);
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
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    {t('adminPages.courseManagement.noCourses')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="cursor-pointer">
            {t('adminPages.courseManagement.previous')}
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
            {t('adminPages.courseManagement.next')}
          </Button>
        </div>
      )}

      {/* Course Form Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingCourse ? t('adminPages.courseManagement.modal.editTitle') : t('adminPages.courseManagement.modal.addTitle')}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.category')} *</label>
                  <Select
                    value={formData.category_id.toString()}
                    onValueChange={(value) => setFormData({ ...formData, category_id: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white p-2 cursor-pointer">
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.status')}</label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: 'ACTIVE' | 'INACTIVE' | 'PREMIERE') =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white p-2 cursor-pointer">
                      <SelectItem value="ACTIVE">{t('adminPages.courseManagement.status.active')}</SelectItem>
                      <SelectItem value="INACTIVE">{t('adminPages.courseManagement.status.inactive')}</SelectItem>
                      <SelectItem value="PREMIERE">{t('adminPages.courseManagement.status.premiere')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.title')} *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder={t('adminPages.courseManagement.modal.title')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.description')} *</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={t('adminPages.courseManagement.modal.description')}
                  rows={4}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.code')} *</label>
                  <Input
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="COURSE001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.price')} *</label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                    min={0}
                    step={0.01}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.instructor')} *</label>
                <Input
                  value={formData.instructor}
                  onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
                  placeholder={t('adminPages.courseManagement.modal.instructor')}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t('adminPages.courseManagement.modal.imageUrl')}</label>
                <Input
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.courseManagement.modal.cancel')}
              </Button>
              <Button onClick={handleSubmit} className="cursor-pointer">{editingCourse ? t('adminPages.courseManagement.modal.update') : t('adminPages.courseManagement.modal.create')}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{t('adminPages.courseManagement.modal.deleteConfirm')}</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                {t('adminPages.courseManagement.modal.deleteWarning', { title: deletingCourse?.title })}
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="cursor-pointer">
                {t('adminPages.courseManagement.modal.cancel')}
              </Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                {t('adminPages.courseManagement.modal.delete')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
