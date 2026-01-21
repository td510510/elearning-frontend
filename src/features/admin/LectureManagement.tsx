import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Search } from 'lucide-react';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { lessonApi, courseAdminApi } from '@/services/admin.api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';

interface Lesson {
  id: number;
  course_id: number;
  title: string;
  description: string;
  video_link: string;
  material_link?: string;
  chapter: string;
  duration?: number;
  is_trial: boolean;
  course?: {
    id: number;
    title: string;
  };
}

interface Course {
  id: number;
  title: string;
}

interface LessonFormData {
  course_id: number;
  title: string;
  description: string;
  video_link: string;
  material_link?: string;
  chapter: string;
  duration?: number;
  is_trial: boolean;
  [key: string]: unknown;
}

export function LectureManagement() {
  const { t } = useTranslation();
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [courseFilter, setCourseFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [formData, setFormData] = useState<LessonFormData>({
    course_id: 0,
    title: '',
    description: '',
    video_link: '',
    material_link: '',
    chapter: '1',
    duration: 0,
    is_trial: false,
  });

  const loadLessons = async () => {
    try {
      setLoading(true);
      const params: Record<string, string | number> = {
        page,
        per_page: 10,
        search: searchTerm,
      };
      if (courseFilter !== 'all') {
        params.course_id = courseFilter;
      }
      const response = await lessonApi.getLessons(params);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setLessons((response as any).data);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setTotalPages((response as any).pagination?.last_page || 1);
      }
    } catch (error) {
      console.error('Error loading lessons:', error);
      toast.error('Failed to load lessons');
    } finally {
      setLoading(false);
    }
  };

  const loadCourses = async () => {
    try {
      const response = await courseAdminApi.getCourses({ per_page: 100 });
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      if ((response as any).data) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        setCourses((response as any).data);
      }
    } catch (error) {
      console.error('Error loading courses:', error);
    }
  };

  useEffect(() => {
    loadCourses();
  }, []);

  useEffect(() => {
    loadLessons();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, courseFilter]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (page === 1) {
        loadLessons();
      } else {
        setPage(1);
      }
    }, 500);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const handleOpenDialog = (lesson?: Lesson) => {
    if (lesson) {
      setEditingLesson(lesson);
      setFormData({
        course_id: lesson.course_id,
        title: lesson.title,
        description: lesson.description,
        video_link: lesson.video_link,
        material_link: lesson.material_link || '',
        chapter: lesson.chapter,
        duration: lesson.duration || 0,
        is_trial: lesson.is_trial,
      });
    } else {
      setEditingLesson(null);
      setFormData({
        course_id: courses[0]?.id || 0,
        title: '',
        description: '',
        video_link: '',
        material_link: '',
        chapter: '1',
        duration: 0,
        is_trial: false,
      });
    }
    setIsDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.video_link.trim() || !formData.course_id || !formData.chapter.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editingLesson) {
        await lessonApi.updateLesson(editingLesson.id, formData as unknown as Record<string, unknown>);
        toast.success('Lesson updated successfully');
        alert('Cập nhật bài học thành công');
      } else {
        await lessonApi.createLesson(formData as unknown as Record<string, unknown>);
        toast.success('Lesson created successfully');
        alert('Tạo bài học thành công');
      }
      setIsDialogOpen(false);
      loadLessons();
    } catch (error: unknown) {
      console.error('Error saving lesson:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to save lesson');
    }
  };

  const handleDelete = async () => {
    if (!deletingLesson) return;

    try {
      await lessonApi.deleteLesson(deletingLesson.id);
      toast.success('Lesson deleted successfully');
      alert('Xóa bài học thành công');
      setIsDeleteDialogOpen(false);
      loadLessons();
    } catch (error: unknown) {
      console.error('Error deleting lesson:', error);
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to delete lesson');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">{t('adminPages.lectureManagement.title')}</h1>
        <p className="text-gray-600">{t('adminPages.lectureManagement.subtitle')}</p>
      </div>

      <div className="flex gap-4 items-center mb-6 flex-wrap">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder={t('adminPages.lectureManagement.searchPlaceholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={courseFilter} onValueChange={setCourseFilter}>
          <SelectTrigger className="w-64">
            <SelectValue placeholder="All Courses" />
          </SelectTrigger>
          <SelectContent className="bg-white p-2 cursor-pointer">
            <SelectItem value="all">All Courses</SelectItem>
            {courses.map((course) => (
              <SelectItem key={course.id} value={course.id.toString()}>
                {course.title}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={() => handleOpenDialog()} className="cursor-pointer">
          <Plus className="w-4 h-4 mr-2" />
          {t('adminPages.lectureManagement.addLecture')}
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
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Chapter</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Title</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Course</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Video URL</th>
                <th className="text-left py-3 px-6 text-sm font-semibold text-gray-600">Trial</th>
                <th className="text-right py-3 px-6 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lessons.length > 0 ? (
                lessons.map((lesson) => (
                  <tr key={lesson.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">{lesson.chapter}</td>
                    <td className="py-4 px-6 text-sm font-medium text-gray-900">{lesson.title}</td>
                    <td className="py-4 px-6 text-sm text-gray-600">{lesson.course?.title}</td>
                    <td className="py-4 px-6 text-sm text-gray-600 max-w-xs truncate">
                      <a href={lesson.video_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        {lesson.video_link}
                      </a>
                    </td>
                    <td className="py-4 px-6 text-sm">
                      {lesson.is_trial ? (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Free Trial
                        </span>
                      ) : (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          Premium
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-sm text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleOpenDialog(lesson)}
                          className="cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setDeletingLesson(lesson);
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
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    No lessons found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <span className="flex items-center px-4 text-sm text-gray-600">
            Page {page} of {totalPages}
          </span>
          <Button
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}

      {/* Lesson Form Modal */}
      {isDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {editingLesson ? 'Edit Lesson' : 'Add Lesson'}
              </h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                <Select
                  value={formData.course_id.toString()}
                  onValueChange={(value) => setFormData({ ...formData, course_id: parseInt(value) })}
                >
                  <SelectTrigger className="p-2 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white p-2 cursor-pointer">
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={course.id.toString()}>
                        {course.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                <Input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Lesson title"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Lesson description"
                  rows={3}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Video Link *</label>
                <Input
                  value={formData.video_link}
                  onChange={(e) => setFormData({ ...formData, video_link: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Material Link</label>
                <Input
                  value={formData.material_link}
                  onChange={(e) => setFormData({ ...formData, material_link: e.target.value })}
                  placeholder="https://..."
                />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Chapter *</label>
                  <Input
                    type="text"
                    value={formData.chapter}
                    onChange={(e) => setFormData({ ...formData, chapter: e.target.value })}
                    placeholder="Chapter 1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (h)</label>
                  <Input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: parseInt(e.target.value) || 0 })}
                    min={0}
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      checked={formData.is_trial}
                      onCheckedChange={(checked) => setFormData({ ...formData, is_trial: checked as boolean })}
                    />
                    <span className="text-sm font-medium text-gray-700">Free Trial Lesson</span>
                  </label>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSubmit} className="cursor-pointer">{editingLesson ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteDialogOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-sm w-full">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Are you sure?</h2>
            </div>
            <div className="p-6">
              <p className="text-gray-600">
                This will permanently delete the lesson "{deletingLesson?.title}". This action cannot be undone.
              </p>
            </div>
            <div className="p-6 border-t border-gray-200 flex justify-end gap-3">
              <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)} className="cursor-pointer">
                Cancel
              </Button>
              <Button onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white cursor-pointer">
                Delete
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
