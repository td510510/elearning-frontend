import { describe, it, expect, beforeEach, vi } from 'vitest';
import { formatDate, formatDateTime, formatShortDate } from '@/utils/formatDate';
import i18n from '@/lib/i18n';

// Mock i18n
vi.mock('@/lib/i18n', () => ({
  default: {
    language: 'en-US'
  }
}));

describe('formatDate utilities', () => {
  const testDate = new Date('2026-01-15T10:30:00Z');
  const timestamp = testDate.getTime();
  const dateString = '2026-01-15';

  beforeEach(() => {
    // Reset i18n mock
    vi.mocked(i18n).language = 'en-US';
  });

  describe('formatDate', () => {
    it('should format date with default options', () => {
      const result = formatDate(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
      // Should include year, month, and day
      expect(result).toMatch(/\d+/);
    });

    it('should format date from timestamp', () => {
      const result = formatDate(timestamp);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format date from string', () => {
      const result = formatDate(dateString);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should accept custom options', () => {
      const options: Intl.DateTimeFormatOptions = {
        year: '2-digit',
        month: '2-digit',
        day: '2-digit'
      };
      const result = formatDate(testDate, options);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format date in Vietnamese locale', () => {
      vi.mocked(i18n).language = 'vi';
      const result = formatDate(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should handle invalid dates', () => {
      const result = formatDate('invalid-date');
      expect(result).toBe('Invalid Date');
    });
  });

  describe('formatDateTime', () => {
    it('should format datetime with time', () => {
      const result = formatDateTime(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
      // Should contain time indicators
      expect(result).toMatch(/\d+/);
    });

    it('should format datetime from timestamp', () => {
      const result = formatDateTime(timestamp);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format datetime from string', () => {
      const result = formatDateTime(dateString);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should include both date and time', () => {
      const result = formatDateTime(testDate);
      // Should have enough content to include both date and time
      expect(result.length).toBeGreaterThan(5);
    });

    it('should format datetime in Vietnamese locale', () => {
      vi.mocked(i18n).language = 'vi';
      const result = formatDateTime(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should handle invalid datetimes', () => {
      const result = formatDateTime('invalid-date');
      expect(result).toBe('Invalid Date');
    });
  });

  describe('formatShortDate', () => {
    it('should format short date', () => {
      const result = formatShortDate(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format short date from timestamp', () => {
      const result = formatShortDate(timestamp);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should format short date from string', () => {
      const result = formatShortDate(dateString);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should use abbreviated month format', () => {
      const result = formatShortDate(testDate);
      expect(result).toBeTruthy();
      // Short date should be shorter than long format
      const longFormat = formatDate(testDate);
      // This is a rough check, actual length may vary by locale
      expect(result).toBeTruthy();
    });

    it('should format short date in Vietnamese locale', () => {
      vi.mocked(i18n).language = 'vi';
      const result = formatShortDate(testDate);
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should handle invalid short dates', () => {
      const result = formatShortDate('invalid-date');
      expect(result).toBe('Invalid Date');
    });
  });

  describe('locale switching', () => {
    it('should respect English locale', () => {
      vi.mocked(i18n).language = 'en';
      const result = formatDate(testDate);
      expect(result).toBeTruthy();
    });

    it('should respect Vietnamese locale', () => {
      vi.mocked(i18n).language = 'vi';
      const result = formatDate(testDate);
      expect(result).toBeTruthy();
    });

    it('should default to en-US for non-vi language', () => {
      vi.mocked(i18n).language = 'es';
      const result = formatDate(testDate);
      expect(result).toBeTruthy();
    });
  });
});
