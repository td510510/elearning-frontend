# Quick Start - Unit Testing

## What's Been Created

✅ **9 Comprehensive Test Files** covering all components and pages
✅ **Vitest Configuration** optimized for your project
✅ **100+ Test Cases** across all features
✅ **Testing Setup** with mocks and utilities

## Quick Commands

```bash
# Run all tests
npm run test

# View interactive test UI (http://localhost:51204)
npm run test:ui

# Generate coverage report
npm run test:coverage

# Watch mode (rerun on file changes)
npm run test -- --watch

# Run specific test
npm run test -- App.test.tsx
```

## Test Files

| File                           | Tests                             | Coverage             |
| ------------------------------ | --------------------------------- | -------------------- |
| **App.test.tsx**               | Routing, Auth Flow                | Main app navigation  |
| **authStore.test.ts**          | Login, Logout, Store              | Authentication state |
| **formatDate.test.ts**         | Date formatting                   | Utility functions    |
| **layouts.test.tsx**           | Protected/Admin layout            | Layout components    |
| **auth.test.tsx**              | Login, Register forms             | Auth pages           |
| **user-features.test.tsx**     | Dashboard, Courses, Cart, etc.    | All user pages       |
| **admin-features.test.tsx**    | Admin Dashboard, Management pages | All admin pages      |
| **common-components.test.tsx** | CourseCard                        | Shared components    |

## Test Coverage

```
✓ Authentication & Authorization
  - Login/Register flows
  - Auth store state
  - Protected routes
  - Role-based access

✓ User Features
  - Dashboard loading
  - Course display
  - Cart management
  - Profile management

✓ Admin Features
  - Dashboard overview
  - Course management
  - User management
  - Category/Lecture/Order management

✓ Components & Layout
  - CourseCard display
  - Navigation layout
  - Protected layout
  - Admin layout

✓ Utilities
  - Date formatting
  - LocalStorage handling
  - i18n support
```

## Running Tests

### Simple Test Run

```bash
npm run test
```

Runs all tests once and shows results.

### Interactive Mode

```bash
npm run test:ui
```

Opens browser dashboard with:

- Test results
- Code coverage
- Failed test details
- Click to run individual tests

### Coverage Report

```bash
npm run test:coverage
```

Generates HTML report showing:

- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

## Project Structure

```
src/
├── test/
│   ├── setup.ts                    # Test environment
│   ├── App.test.tsx               # Main app tests
│   ├── authStore.test.ts          # Store tests
│   ├── formatDate.test.ts         # Utility tests
│   ├── layouts.test.tsx           # Layout tests
│   ├── auth.test.tsx              # Auth feature tests
│   ├── user-features.test.tsx     # User page tests
│   ├── admin-features.test.tsx    # Admin page tests
│   ├── common-components.test.tsx # Component tests
│   └── README.test.ts             # Test documentation
├── features/                      # Feature pages being tested
├── components/                    # Components being tested
└── ... (other source files)
```

## Key Test Examples

### Testing a Component

```typescript
import { render, screen } from '@testing-library/react';

it('should render course card', () => {
  render(<CourseCard course={mockCourse} />);
  expect(screen.getByText('Course Title')).toBeInTheDocument();
});
```

### Testing Store Operations

```typescript
import { useAuthStore } from '@/store/authStore';

it('should login user', () => {
  useAuthStore.getState().login({
    token: 'test-token',
    user: mockUser,
  });
  expect(useAuthStore.getState().isLoggedIn).toBe(true);
});
```

### Testing Async Operations

```typescript
it('should load data', async () => {
  render(<UserDashboard />);
  await waitFor(() => {
    expect(userApi.getProfile).toHaveBeenCalled();
  });
});
```

## Common Issues & Solutions

### Tests Won't Run

```bash
# Clear cache and reinstall
rm -rf node_modules
npm install
npm run test
```

### Import Errors

- Check path aliases (@/) in vitest.config.ts
- Ensure files exist at expected paths
- Check file extensions (.ts vs .tsx)

### Mock Not Working

```typescript
// Clear all mocks before test
beforeEach(() => {
  vi.clearAllMocks();
});
```

### Async Issues

```typescript
// Use waitFor for async operations
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument();
});
```

## Next Steps

1. **Run Tests**: `npm run test`
2. **View Coverage**: `npm run test:coverage`
3. **Add More Tests**: Create new files in `src/test/`
4. **CI Integration**: Add test step to GitHub Actions
5. **Monitor Coverage**: Track coverage metrics

## Documentation

- **[TEST_COVERAGE.md](TEST_COVERAGE.md)** - Detailed test documentation
- **[TESTING.md](TESTING.md)** - General testing guide
- **[src/test/README.test.ts](src/test/README.test.ts)** - Test suite overview

## Need Help?

- Check test file comments for specific test details
- Review Vitest docs: https://vitest.dev/
- React Testing Library: https://testing-library.com/
- See TESTING.md for best practices

---

**Status**: ✅ Ready to use! Run `npm run test` to get started.
