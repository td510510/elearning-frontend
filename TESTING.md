# Unit Testing Guide

This document explains the unit testing setup for the e-learning frontend application.

## Overview

The project uses **Vitest** as the testing framework, which is a lightning-fast unit test framework powered by Vite. It also uses **React Testing Library** for testing React components.

## Installation

Testing dependencies have been installed:

- `vitest` - Testing framework
- `@vitest/ui` - UI for test visualization
- `@testing-library/react` - React testing utilities
- `@testing-library/jest-dom` - DOM matchers
- `@testing-library/user-event` - User interaction simulation
- `jsdom` - DOM implementation for Node.js

## Configuration

### Vitest Config

The configuration file is located at `vitest.config.ts`:

- Environment: jsdom (browser-like DOM)
- Global test utilities (no imports needed)
- Setup file: `src/test/setup.ts`
- CSS support enabled
- Path alias support (@/ for src/)

### Test Setup

File: `src/test/setup.ts`

- Imports testing utilities
- Provides localStorage mock
- Clears state between tests

## Running Tests

```bash
# Run all tests
npm run test

# Run tests with UI
npm run test:ui

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test -- --watch

# Run specific test file
npm run test -- App.test.tsx
```

## Test Files

### 1. App.test.tsx

Tests the main App component:

- **Renders without crashing** - Basic smoke test
- **Authentication redirects** - Ensures proper routing based on login state
- **Role-based navigation** - Admin vs User dashboard routing
- **Protected layout rendering** - Verifies layout components render correctly
- **Logout behavior** - Tests logout flow

**Location:** `src/test/App.test.tsx`

### 2. authStore.test.ts

Tests the authentication Zustand store:

- **Initial state** - Verifies default values
- **Login functionality** - Tests user/admin login with various parameters
- **Logout functionality** - Clears auth state
- **Token management** - setAccessToken method
- **User management** - setUser method
- **Persistence** - localStorage integration
- **Error handling** - Invalid data handling

**Location:** `src/test/authStore.test.ts`

### 3. formatDate.test.ts

Tests date formatting utilities:

- **formatDate()** - Default and custom date formatting
- **formatDateTime()** - Date with time formatting
- **formatShortDate()** - Abbreviated date format
- **Locale support** - English and Vietnamese localization
- **Input types** - String, number, and Date object inputs
- **Error handling** - Invalid date strings

**Location:** `src/test/formatDate.test.ts`

## Test Structure

Each test file follows this pattern:

```typescript
import { describe, it, expect, beforeEach } from 'vitest';

describe('Component/Function Name', () => {
  beforeEach(() => {
    // Setup before each test
  });

  describe('Feature Area', () => {
    it('should do something specific', () => {
      // Arrange
      const input = 'test';

      // Act
      const result = functionUnderTest(input);

      // Assert
      expect(result).toBe('expected');
    });
  });
});
```

## Best Practices

### 1. Test Organization

- Group related tests using `describe()`
- Use descriptive test names starting with "should"
- Use `beforeEach()` for common setup

### 2. Assertions

```typescript
// Prefer specific assertions
expect(value).toBe(true);
expect(array).toHaveLength(3);
expect(element).toBeInTheDocument();
expect(fn).toHaveBeenCalledWith('arg');
```

### 3. Mocking

```typescript
// Mock modules
vi.mock('@/components/SomeComponent', () => ({
  SomeComponent: () => <div>Mocked</div>
}));

// Mock functions
const mockFn = vi.fn();
```

### 4. Component Testing

```typescript
import { render, screen } from '@testing-library/react';

// Render component
render(<App />);

// Query elements
screen.getByTestId('element-id');
screen.getByText('Button Text');
screen.getByRole('button');
```

## Adding New Tests

### Step 1: Create Test File

Create a new file with `.test.ts` or `.test.tsx` extension in `src/test/`

### Step 2: Write Tests

```typescript
import { describe, it, expect } from 'vitest';

describe('MyComponent', () => {
  it('should render', () => {
    // Your test here
  });
});
```

### Step 3: Run Tests

```bash
npm run test
```

## Coverage

View test coverage with:

```bash
npm run test:coverage
```

Coverage reports are generated in HTML format. Open the report to see:

- Line coverage
- Branch coverage
- Function coverage
- Statement coverage

## Common Testing Patterns

### Testing Async Operations

```typescript
it('should handle async data', async () => {
  const result = await asyncFunction();
  expect(result).toBeDefined();
});
```

### Testing User Interactions

```typescript
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

it('should handle click', async () => {
  render(<Button>Click me</Button>);
  await userEvent.click(screen.getByRole('button'));
  expect(screen.getByText('Clicked')).toBeInTheDocument();
});
```

### Testing Store State

```typescript
import { useAuthStore } from '@/store/authStore';

it('should update store', () => {
  useAuthStore.setState({ isLoggedIn: true });
  expect(useAuthStore.getState().isLoggedIn).toBe(true);
});
```

## Debugging Tests

### Run Single Test

```bash
npm run test -- App.test.tsx
```

### Watch Mode

```bash
npm run test -- --watch
```

### UI Dashboard

```bash
npm run test:ui
```

Open http://localhost:51204 to see the interactive test dashboard.

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library](https://testing-library.com/react)
- [Jest DOM Matchers](https://github.com/testing-library/jest-dom)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

## Continuous Integration

Tests should be run in CI/CD pipelines. Example GitHub Actions workflow:

```yaml
- name: Run tests
  run: npm run test

- name: Generate coverage
  run: npm run test:coverage
```

## Future Improvements

- [ ] Add integration tests for API calls
- [ ] Add E2E tests with Playwright or Cypress
- [ ] Increase coverage to 80%+
- [ ] Add visual regression tests
- [ ] Add performance benchmarks
