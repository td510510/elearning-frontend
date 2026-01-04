import i18n from '@/lib/i18n';

export function formatDate(input: string | number | Date, options?: Intl.DateTimeFormatOptions) {
  const d = new Date(input);
  const locale = i18n.language === 'vi' ? 'vi-VN' : 'en-US';

  const defaultOptions: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  };

  return d.toLocaleDateString(locale, options || defaultOptions);
}

export function formatDateTime(input: string | number | Date) {
  const d = new Date(input);
  const locale = i18n.language === 'vi' ? 'vi-VN' : 'en-US';

  return d.toLocaleString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatShortDate(input: string | number | Date) {
  const d = new Date(input);
  const locale = i18n.language === 'vi' ? 'vi-VN' : 'en-US';

  return d.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
