import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n';

const STORAGE_KEY = 'guardian.locale';

export function loadLocale(): Locale {
  if (typeof window === 'undefined') {
    return DEFAULT_LOCALE;
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored === 'pt-BR' || stored === 'en') {
    return stored;
  }

  return DEFAULT_LOCALE;
}

export function saveLocale(locale: Locale): void {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, locale);
}
