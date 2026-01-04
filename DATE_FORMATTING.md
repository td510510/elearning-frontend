# Date Formatting Implementation

## Overview

Date formatting has been implemented to automatically follow the user's selected language (English or Vietnamese) throughout the application.

## Files Modified

### 1. Core Utility - `src/utils/formatDate.ts`

Enhanced the date formatting utility with language-aware formatting:

```typescript
import i18n from '@/lib/i18n';

export function formatDate(
  input: string | number | Date,
  options?: Intl.DateTimeFormatOptions
);
export function formatDateTime(input: string | number | Date);
export function formatShortDate(input: string | number | Date);
```

**Features:**

- Automatically detects current language from i18n context
- Formats dates using locale-specific formats:
  - `en-US` for English
  - `vi-VN` for Vietnamese
- Provides three formatting functions for different use cases

### 2. Updated Components

#### User Components:

- **Profile.tsx** - Displays user join date and course purchase dates
- **PurchaseHistory.tsx** - Shows order dates in purchase history table

#### Admin Components:

- **OrderManagement.tsx** - Displays order dates in admin panel

### 3. Created `src/utils/index.ts`

Central export file for utility functions for easier imports.

## Usage Examples

### Basic Date Formatting

```typescript
import { formatDate } from '@/utils/formatDate';

// Will display based on current language
const dateString = formatDate('2024-01-15');
// English: "January 15, 2024"
// Vietnamese: "15 tháng 1, 2024"
```

### DateTime Formatting

```typescript
import { formatDateTime } from '@/utils/formatDate';

const dateTimeString = formatDateTime('2024-01-15T14:30:00');
// English: "January 15, 2024 at 2:30 PM"
// Vietnamese: "15 tháng 1, 2024 lúc 14:30"
```

### Short Date Formatting

```typescript
import { formatShortDate } from '@/utils/formatDate';

const shortDateString = formatShortDate('2024-01-15');
// English: "Jan 15, 2024"
// Vietnamese: "15 thg 1, 2024"
```

### Custom Formatting

```typescript
import { formatDate } from '@/utils/formatDate';

const customDate = formatDate('2024-01-15', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
});
// English: "Monday, January 15, 2024"
// Vietnamese: "Thứ Hai, 15 tháng 1, 2024"
```

## How It Works

1. **Language Detection**: The utility imports i18n and reads `i18n.language` to determine the current language
2. **Locale Mapping**: Maps language codes to proper locale identifiers:
   - `'vi'` → `'vi-VN'`
   - `'en'` → `'en-US'`
3. **Native Formatting**: Uses JavaScript's built-in `Intl.DateTimeFormat` via `toLocaleDateString()` and `toLocaleString()`
4. **Automatic Updates**: When the user changes language, all dates automatically reformat on the next render

## Integration Points

### In Components

```typescript
import { formatDate } from '@/utils/formatDate';

// In your component
<span>{formatDate(profile.created_at)}</span>;
```

### With API Responses

The formatter accepts ISO date strings directly from API responses:

```typescript
// API returns: { created_at: "2024-01-15T10:30:00Z" }
<span>{formatDate(apiResponse.created_at)}</span>
```

## Benefits

1. **Consistency**: All dates throughout the app follow the same formatting rules
2. **Localization**: Dates automatically display in culturally appropriate formats
3. **Maintainability**: Single source of truth for date formatting logic
4. **Flexibility**: Easy to add new formatting options or languages
5. **Type Safety**: Full TypeScript support with proper type definitions

## Future Enhancements

Potential improvements for future development:

- Add relative time formatting (e.g., "2 hours ago", "3 days ago")
- Support for additional locales
- Timezone conversion and display
- Custom date format strings for specific use cases
- Date range formatting
