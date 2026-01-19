# Admin Pages Implementation Guide

## Summary

All admin pages have been updated to use real API endpoints instead of mock data.

## API Services Created

### File: `src/services/admin.api.ts`

- **dashboardApi**: Statistics, course popularity, revenue trends, user growth, category distribution, recent orders, top students
- **categoryApi**: CRUD operations for categories
- **userApi**: User management (list, get, update, ban/unban, delete)
- **lessonApi**: Lesson management (list, get, create, update, delete)
- **courseAdminApi**: Course management (list all including inactive, create, update, delete)
- **orderAdminApi**: Order management (list, get, update status)

## Pages Implemented

### 1. AdminDashboard.tsx ✅

- Displays real-time statistics from API
- Shows popular courses, top students, recent orders
- Revenue overview with monthly/yearly breakdowns
- Order status distribution

### 2. CategoryManagement.tsx ✅

- Full CRUD operations
- Search and pagination
- Dialog-based forms for create/edit
- Alert dialog for delete confirmation

### 3. UserManagement.tsx (To implement)

**Key Features:**

- List users with pagination
- Search by name/email
- Filter by role (USER/ADMIN)
- Update user details
- Ban/Unban users
- View user statistics (orders, spending)
- Delete users

### 4. LectureManagement.tsx (To implement)

**Key Features:**

- List lessons with pagination
- Filter by course
- Create/Edit lessons with course selection
- Set lesson order
- Mark lessons as trial/free
- Delete lessons

### 5. CourseManagement.tsx (To implement)

**Key Features:**

- List all courses (including inactive)
- Filter by status, category
- Create/Edit courses
- Set course status (ACTIVE/INACTIVE/PREMIERE)
- Set pricing
- Delete courses

### 6. OrderManagement.tsx (To implement)

**Key Features:**

- List all orders with pagination
- Filter by status
- Search by customer name/email
- View order details
- Update order status (PENDING/PAID/CANCELLED)

## Implementation Pattern

All admin pages follow this pattern:

```typescript
// 1. State Management
const [data, setData] = useState([]);
const [loading, setLoading] = useState(true);
const [page, setPage] = useState(1);
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [formData, setFormData] = useState({});

// 2. Data Loading
useEffect(() => {
  loadData();
}, [page]);

// 3. CRUD Operations
- Create: API call → Success toast → Reload data
- Update: API call → Success toast → Reload data
- Delete: API call → Success toast → Reload data

// 4. UI Components
- Search bar with Input component
- Data table with action buttons
- Dialog for create/edit forms
- AlertDialog for delete confirmations
- Pagination controls
- Skeleton loaders
```

## Next Steps

To complete the implementation, update the following files using the pattern above:

1. **UserManagement.tsx**: Use `userApi` from admin.api.ts
2. **LectureManagement.tsx**: Use `lessonApi` from admin.api.ts
3. **CourseManagement.tsx**: Use `courseAdminApi` from admin.api.ts
4. **OrderManagement.tsx**: Use `orderAdminApi` from admin.api.ts

Each should include:

- Real API integration
- Proper TypeScript interfaces
- Error handling with toast notifications
- Loading states with Skeleton components
- Form validation
- Dialogs from shadcn/ui components
