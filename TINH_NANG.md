# Tài Liệu Tính Năng - Hệ Thống E-Learning

## Tổng Quan

Hệ thống E-Learning là một nền tảng học trực tuyến toàn diện với giao diện quản trị và người dùng, hỗ trợ đa ngôn ngữ (Tiếng Việt/Tiếng Anh).

---

## 1. Tính Năng Quản Trị (Admin)

### 1.1 Quản Lý Khóa Học (Course Management)

**Đường dẫn:** `/admin/courses`

**Chức năng:**

- Xem danh sách tất cả khóa học (bao gồm cả khóa học không hoạt động)
- Tìm kiếm khóa học theo tên
- Lọc khóa học theo:
  - Trạng thái (Hoạt động, Không hoạt động, Premiere)
  - Danh mục
- Thêm khóa học mới
- Chỉnh sửa thông tin khóa học
- Xóa khóa học
- Phân trang danh sách khóa học

**Thông tin khóa học bao gồm:**

- Mã khóa học
- Tiêu đề
- Danh mục
- Giảng viên
- Giá (VNĐ)
- Trạng thái
- Mô tả
- Đường dẫn hình ảnh

**Trạng thái khóa học:**

- `ACTIVE` (Hoạt động): Khóa học đang hoạt động và hiển thị
- `INACTIVE` (Không hoạt động): Khóa học tạm ngưng
- `PREMIERE` (Premiere): Khóa học đặc biệt/nổi bật

---

### 1.2 Quản Lý Danh Mục (Category Management)

**Đường dẫn:** `/admin/categories`

**Chức năng:**

- Xem danh sách tất cả danh mục
- Tìm kiếm danh mục theo tên
- Thêm danh mục mới
- Chỉnh sửa thông tin danh mục
- Xóa danh mục
- Xem số lượng khóa học trong mỗi danh mục
- Phân trang danh sách danh mục

**Thông tin danh mục bao gồm:**

- ID danh mục
- Tên danh mục
- Mã danh mục
- Số lượng khóa học

**Xác nhận xóa:**

- Hiển thị cảnh báo khi xóa danh mục
- Thông báo không thể hoàn tác

---

### 1.3 Quản Lý Bài Giảng (Lecture Management)

**Đường dẫn:** `/admin/lectures`

**Chức năng:**

- Xem danh sách tất cả bài giảng
- Tìm kiếm bài giảng theo tiêu đề
- Lọc bài giảng theo khóa học
- Thêm bài giảng mới
- Chỉnh sửa thông tin bài giảng
- Xóa bài giảng
- Phân trang danh sách bài giảng

**Thông tin bài giảng bao gồm:**

- Số chương
- Tiêu đề
- Khóa học
- Đường dẫn video
- Đường dẫn tài liệu
- Thời lượng (giờ)
- Trạng thái dùng thử (Miễn phí/Nâng cao)

**Loại bài giảng:**

- Dùng thử miễn phí: Học viên có thể xem trước
- Nâng cao: Yêu cầu đăng ký khóa học

---

### 1.4 Quản Lý Người Dùng (User Management)

**Đường dẫn:** `/admin/users`

**Chức năng:**

- Xem danh sách tất cả người dùng
- Tìm kiếm người dùng theo tên hoặc email
- Lọc người dùng theo vai trò (Người dùng/Quản trị viên)
- Chỉnh sửa thông tin người dùng
- Thay đổi vai trò người dùng
- Cấm/Kích hoạt tài khoản người dùng
- Xóa người dùng
- Phân trang danh sách người dùng

**Thông tin người dùng bao gồm:**

- ID người dùng
- Tên
- Email
- Vai trò
- Số đơn hàng
- Trạng thái tài khoản
- Ngày tham gia

**Vai trò:**

- `USER` (Người dùng): Học viên thông thường
- `ADMIN` (Quản trị viên): Quản trị hệ thống

**Trạng thái tài khoản:**

- `ACTIVE` (Hoạt động): Tài khoản đang hoạt động
- `BANNED` (Bị cấm): Tài khoản bị khóa

**Thống kê:**

- Tổng số người dùng
- Số học viên
- Số quản trị viên
- Số tài khoản hoạt động

---

### 1.5 Quản Lý Đơn Hàng (Order Management)

**Đường dẫn:** `/admin/orders`

**Chức năng:**

- Xem danh sách tất cả đơn hàng
- Tìm kiếm đơn hàng theo tên hoặc email khách hàng
- Lọc đơn hàng theo trạng thái
- Xem chi tiết đơn hàng
- Cập nhật trạng thái đơn hàng
- Phân trang danh sách đơn hàng

**Thông tin đơn hàng bao gồm:**

- ID đơn hàng
- Thông tin khách hàng (Tên, Email)
- Số lượng khóa học
- Tổng số tiền
- Phương thức thanh toán
- Trạng thái đơn hàng
- Ngày tạo

**Trạng thái đơn hàng:**

- `PENDING` (Chờ xử lý): Đơn hàng đang chờ thanh toán
- `PAID` (Đã thanh toán): Đơn hàng đã được thanh toán
- `CANCELLED` (Đã hủy): Đơn hàng đã bị hủy

**Thống kê:**

- Tổng số đơn hàng
- Số đơn đã thanh toán
- Số đơn chờ xử lý
- Số đơn đã hủy
- Tổng doanh thu

---

## 2. Tính Năng Người Dùng (User)

### 2.1 Xác Thực (Authentication)

#### Đăng Ký

**Đường dẫn:** `/register`

**Chức năng:**

- Đăng ký tài khoản mới
- Xác thực thông tin đầu vào
- Kiểm tra mật khẩu khớp

**Thông tin yêu cầu:**

- Họ và tên
- Email
- Mật khẩu
- Xác nhận mật khẩu
- Đồng ý với Điều khoản dịch vụ và Chính sách bảo mật

#### Đăng Nhập

**Đường dẫn:** `/login`

**Chức năng:**

- Đăng nhập vào hệ thống
- Ghi nhớ đăng nhập
- Khôi phục mật khẩu

**Thông tin yêu cầu:**

- Email
- Mật khẩu

**Tài khoản Demo:**

- Admin: admin@example.com
- User: user@example.com
- Mật khẩu: bất kỳ

---

### 2.2 Trang Chủ (Dashboard)

**Đường dẫn:** `/dashboard`

**Chức năng:**

- Xem khóa học đã tham gia
- Tiếp tục học khóa học đang học
- Xem khóa học đề xuất
- Thống kê cá nhân

**Thống kê hiển thị:**

- Số khóa học đã tham gia
- Tổng giờ học
- Số khóa học đã hoàn thành
- Số chứng chỉ đã đạt được

---

### 2.3 Danh Sách Khóa Học (Courses)

**Đường dẫn:** `/courses`

**Chức năng:**

- Xem tất cả khóa học có sẵn
- Tìm kiếm khóa học
- Lọc khóa học theo:
  - Danh mục
  - Trình độ (Cơ bản, Trung cấp, Nâng cao)
- Phân trang
- Thay đổi số mục hiển thị mỗi trang

**Thông tin khóa học hiển thị:**

- Hình ảnh khóa học
- Tiêu đề
- Giảng viên
- Trình độ
- Thời lượng
- Giá

---

### 2.4 Chi Tiết Khóa Học (Course Detail)

**Đường dẫn:** `/courses/:id`

**Chức năng:**

- Xem thông tin chi tiết khóa học
- Xem danh sách bài giảng
- Xem trước bài giảng miễn phí
- Thêm khóa học vào giỏ hàng
- Mua khóa học

**Thông tin chi tiết:**

- Mô tả đầy đủ
- Danh sách bài giảng theo chương
- Giảng viên
- Thời lượng
- Trình độ
- Giá

---

### 2.5 Giỏ Hàng (Cart)

**Đường dẫn:** `/cart`

**Chức năng:**

- Xem các khóa học trong giỏ hàng
- Xóa khóa học khỏi giỏ hàng
- Xem tổng số tiền
- Thanh toán

**Thông tin hiển thị:**

- Danh sách khóa học
- Giá từng khóa học
- Tổng số tiền

---

### 2.6 Kích Hoạt Khóa Học (Activate Course)

**Đường dẫn:** `/activate-course`

**Chức năng:**

- Kích hoạt khóa học bằng mã code
- Xác thực mã kích hoạt

---

### 2.7 Chứng Chỉ (Certificates)

**Đường dẫn:** `/certificates`

**Chức năng:**

- Xem danh sách chứng chỉ đã đạt được
- Tải xuống chứng chỉ

---

### 2.8 Lịch Sử Mua Hàng (Purchase History)

**Đường dẫn:** `/purchase-history`

**Chức năng:**

- Xem lịch sử đơn hàng
- Xem chi tiết từng đơn hàng
- Theo dõi trạng thái đơn hàng

---

### 2.9 Hồ Sơ Cá Nhân (Profile)

**Đường dẫn:** `/profile`

**Chức năng:**

- Xem thông tin cá nhân
- Chỉnh sửa thông tin cá nhân
- Thay đổi mật khẩu

---

## 3. Tính Năng Hệ Thống

### 3.1 Đa Ngôn Ngữ (Internationalization - i18n)

**Ngôn ngữ hỗ trợ:**

- Tiếng Việt (mặc định)
- Tiếng Anh

**Phạm vi áp dụng:**

- Tất cả trang quản trị
- Tất cả trang người dùng
- Thông báo và cảnh báo
- Văn bản giao diện

**Cấu trúc dịch:**

```
common: Các từ chung
auth: Xác thực
dashboard: Trang chủ
coursesPage: Trang khóa học
adminPages: Các trang quản trị
  - courseManagement
  - categoryManagement
  - lectureManagement
  - userManagement
  - orderManagement
```

---

### 3.2 Giao Diện Người Dùng (UI/UX)

**Thành phần:**

- Layout responsive (di động, tablet, desktop)
- Dark mode support (Hỗ trợ chế độ tối)
- Loading states (Trạng thái tải)
- Error handling (Xử lý lỗi)
- Toast notifications (Thông báo)
- Modal dialogs (Hộp thoại)
- Dropdown menus (Menu thả xuống)
- Form validation (Xác thực biểu mẫu)

**Thư viện UI:**

- shadcn/ui components
- Tailwind CSS
- Lucide icons

---

### 3.3 Quản Lý Trạng Thái (State Management)

**Store:**

- `authStore`: Quản lý xác thực người dùng
- `cartStore`: Quản lý giỏ hàng
- `userStore`: Quản lý thông tin người dùng

**Công nghệ:**

- Zustand (State management)
- React hooks (useState, useEffect, useTranslation)

---

### 3.4 API Integration

**Endpoints:**

- Admin APIs:
  - Course Admin API
  - Category API
  - Lesson API
  - User API
  - Order Admin API

- Public APIs:
  - Auth API
  - Course API
  - Order API
  - User API

**Xác thực:**

- Bearer Token Authentication
- JWT (JSON Web Tokens)

---

### 3.5 Routing

**Public Routes:**

- `/` - Trang chủ
- `/login` - Đăng nhập
- `/register` - Đăng ký
- `/courses` - Danh sách khóa học
- `/courses/:id` - Chi tiết khóa học

**Protected Routes (Yêu cầu đăng nhập):**

- `/dashboard` - Trang chủ người dùng
- `/cart` - Giỏ hàng
- `/activate-course` - Kích hoạt khóa học
- `/certificates` - Chứng chỉ
- `/purchase-history` - Lịch sử mua hàng
- `/profile` - Hồ sơ

**Admin Routes (Yêu cầu quyền Admin):**

- `/admin/courses` - Quản lý khóa học
- `/admin/categories` - Quản lý danh mục
- `/admin/lectures` - Quản lý bài giảng
- `/admin/users` - Quản lý người dùng
- `/admin/orders` - Quản lý đơn hàng

---

## 4. Tính Năng Kỹ Thuật

### 4.1 Performance Optimization

- Code splitting
- Lazy loading
- Image optimization
- Pagination
- Debounced search

### 4.2 Security

- Protected routes
- Role-based access control (RBAC)
- Input validation
- XSS protection
- CSRF protection

### 4.3 Error Handling

- API error handling
- Form validation errors
- Network error handling
- User-friendly error messages

### 4.4 Development Tools

- TypeScript
- ESLint
- Prettier (code formatting)
- Vite (build tool)
- React Router

---

## 5. Workflow Chính

### 5.1 Quy Trình Học Viên

1. Đăng ký tài khoản
2. Đăng nhập
3. Duyệt và tìm kiếm khóa học
4. Xem chi tiết khóa học
5. Tính năng học thử
6. Thêm khóa học vào giỏ hàng
7. Thanh toán và kích hoạt khóa học bằng email
8. Học khóa học
9. Hoàn thành và nhận chứng chỉ
10. Lịch sử mua hàng
11. Hồ sơ cá nhân

### 5.2 Quy Trình Quản Trị

1. Đăng nhập với quyền Admin
2. Quản lý danh mục
3. Quản lý khóa học
4. Quản lý bài giảng
5. Quản lý người dùng
6. Theo dõi đơn hàng
7. Cập nhật trạng thái đơn hàng

---

## 6. Tính Năng Nổi Bật

### ✅ Đã Hoàn Thành

- Hệ thống quản trị đầy đủ
- Đa ngôn ngữ (Tiếng Việt/Tiếng Anh)
- Giao diện người dùng hiện đại
- Quản lý khóa học, danh mục, bài giảng
- Quản lý người dùng và đơn hàng
- Giỏ hàng và thanh toán
- Tìm kiếm và lọc nâng cao
- Responsive design
- Form validation
- Toast notifications
- Modal confirmations

### 🚀 Cải Tiến Gần Đây

- Thêm cursor pointer cho tất cả button
- Thêm padding cho dropdown menu
- Fix dropdown overlap issues
- Cải thiện spacing và layout
- Tối ưu hóa giao diện người dùng

---

## 7. Hướng Dẫn Sử Dụng

### Đối với Học Viên

1. Truy cập trang web
2. Đăng ký tài khoản mới hoặc đăng nhập
3. Duyệt khóa học qua menu "Khóa học"
4. Sử dụng bộ lọc để tìm khóa học phù hợp
5. Xem chi tiết và thêm vào giỏ hàng
6. Thanh toán và bắt đầu học

### Đối với Quản Trị Viên

1. Đăng nhập với tài khoản Admin
2. Chuyển sang chế độ Admin qua menu
3. Quản lý nội dung qua các trang quản trị
4. Sử dụng tìm kiếm và lọc để quản lý dữ liệu
5. Thêm, sửa, xóa dữ liệu qua modal
6. Theo dõi thống kê và báo cáo

---

## 8. Liên Hệ & Hỗ Trợ

Nếu có bất kỳ câu hỏi hoặc vấn đề nào, vui lòng liên hệ:

- Email hỗ trợ: support@studyclub.com
- Tài liệu kỹ thuật: Xem thư mục `/docs`
