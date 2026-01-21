# Admin Pages Implementation - Completion Guide

## Completed ✅

1. **AdminDashboard.tsx** - Full real-time dashboard with API integration
2. **CategoryManagement.tsx** - Complete CRUD with dialogs
3. **UserManagement.tsx** - Full user management with status toggle

## To Complete

### 4. LectureManagement.tsx (Lesson Management)

Replace the existing mock implementation with this API-integrated version:

**Key Imports:**

```typescript
import { lessonApi } from '@/services/admin.api';
import { courseApi } from '@/services/course.api'; // For course dropdown
```

**Interfaces:**

```typescript
interface Lesson {
  id: number;
  course_id: number;
  title: string;
  description: string;
  video_url: string;
  order: number;
  is_trial: boolean;
  course?: {
    id: number;
    title: string;
  };
}

interface LessonFormData {
  course_id: number;
  title: string;
  description: string;
  video_url: string;
  order: number;
  is_trial: boolean;
}
```

**Features to Implement:**

- List lessons with `lessonApi.getLessons({ page, per_page, course_id?, search })`
- Create lesson with `lessonApi.createLesson(formData)`
- Update lesson with `lessonApi.updateLesson(id, formData)`
- Delete lesson with `lessonApi.deleteLesson(id)`
- Filter by course (dropdown)
- Checkbox for `is_trial`
- Number input for `order`

---

### 5. CourseManagement.tsx

**Key Imports:**

```typescript
import { courseAdminApi } from '@/services/admin.api';
import { categoryApi } from '@/services/admin.api';
```

**Interfaces:**

```typescript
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

interface CourseFormData {
  category_id: number;
  title: string;
  description: string;
  code: string;
  price: number;
  instructor: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PREMIERE';
  image_url?: string;
}
```

**Features to Implement:**

- List all courses (including inactive) with `courseAdminApi.getCourses({ page, per_page, status?, category_id?, search })`
- Create course with `courseAdminApi.createCourse(formData)`
- Update course with `courseAdminApi.updateCourse(id, formData)`
- Delete course with `courseAdminApi.deleteCourse(id)`
- Filter by status (ACTIVE, INACTIVE, PREMIERE)
- Filter by category (dropdown)
- Price input (number)
- Status dropdown

---

### 6. OrderManagement.tsx

**Key Imports:**

```typescript
import { orderAdminApi } from '@/services/admin.api';
```

**Interfaces:**

```typescript
interface Order {
  id: number;
  user_id: number;
  status: 'PENDING' | 'PAID' | 'CANCELLED';
  total_amount: number;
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

interface OrderDetail {
  id: number;
  course_id: number;
  price: number;
  course?: {
    id: number;
    title: string;
  };
}
```

**Features to Implement:**

- List all orders with `orderAdminApi.getOrders({ page, per_page, status?, search })`
- Get order details with `orderAdminApi.getOrderById(id)` (show in dialog/modal)
- Update order status with `orderAdminApi.updateOrderStatus(id, status)`
- Filter by status (PENDING, PAID, CANCELLED)
- Search by customer name/email
- View order details (courses, total, user info)
- Status badges with color coding:
  - PENDING: yellow
  - PAID: green
  - CANCELLED: red

**Additional Features:**

- Display total revenue from PAID orders
- Show order details in an expanded row or modal
- Bulk actions (optional): Update multiple orders

---

## Implementation Pattern

All pages should follow this consistent structure:

```typescript
export function [PageName]() {
  // 1. State
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingItem, setDeletingItem] = useState(null);
  const [formData, setFormData] = useState({});

  // 2. Load Data
  const loadData = async () => {
    try {
      setLoading(true);
      const response = await api.method({ page, per_page: 10, ...filters });
      setData(response.data.data);
      setTotalPages(response.data.pagination?.last_page || 1);
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [page, /* other dependencies */]);

  // 3. CRUD Handlers
  const handleSubmit = async () => {
    try {
      if (editingItem) {
        await api.update(editingItem.id, formData);
        toast.success('Updated successfully');
      } else {
        await api.create(formData);
        toast.success('Created successfully');
      }
      setIsDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed');
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(deletingItem.id);
      toast.success('Deleted successfully');
      setIsDeleteDialogOpen(false);
      loadData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  // 4. Render UI
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      {/* Filters */}
      {/* Table with Skeleton loading */}
      {/* Pagination */}
      {/* Dialogs */}
    </div>
  );
}
```

## UI Components Used

- `Button` - Actions
- `Input` - Text fields
- `Select` - Dropdowns
- `Dialog` - Create/Edit forms
- `AlertDialog` - Delete confirmations
- `Skeleton` - Loading states
- `toast` from `sonner` - Notifications

## Testing Checklist

For each page, test:

- [ ] Data loads correctly from API
- [ ] Search/filter works
- [ ] Pagination works
- [ ] Create operation succeeds
- [ ] Edit operation succeeds
- [ ] Delete operation succeeds
- [ ] Error handling (network errors, validation errors)
- [ ] Loading states display
- [ ] Empty states display
- [ ] Form validation works

## API Endpoints Summary

All endpoints are under `/api/admin/*` and require authentication + admin role.

| Feature             | Endpoint                      | Method |
| ------------------- | ----------------------------- | ------ |
| Dashboard Stats     | `/admin/dashboard/statistics` | GET    |
| Categories List     | `/admin/categories`           | GET    |
| Create Category     | `/admin/categories`           | POST   |
| Update Category     | `/admin/categories/:id`       | PUT    |
| Delete Category     | `/admin/categories/:id`       | DELETE |
| Users List          | `/admin/users`                | GET    |
| Update User         | `/admin/users/:id`            | PUT    |
| Ban/Unban User      | `/admin/users/:id/status`     | PUT    |
| Delete User         | `/admin/users/:id`            | DELETE |
| Lessons List        | `/admin/lessons`              | GET    |
| Create Lesson       | `/admin/lessons`              | POST   |
| Update Lesson       | `/admin/lessons/:id`          | PUT    |
| Delete Lesson       | `/admin/lessons/:id`          | DELETE |
| Courses List        | `/admin/courses`              | GET    |
| Create Course       | `/admin/courses`              | POST   |
| Update Course       | `/admin/courses/:id`          | PUT    |
| Delete Course       | `/admin/courses/:id`          | DELETE |
| Orders List         | `/admin/orders`               | GET    |
| Order Details       | `/admin/orders/:id`           | GET    |
| Update Order Status | `/admin/orders/:id/status`    | PUT    |
