'use client';

import { LOCALE_LABELS, LOCALES, type Locale } from '@/lib/i18n';
import { useLocale } from '@/providers/locale-provider';
import { Button } from '@/components/ui/button';

export function LocaleSwitcher(): React.ReactElement {
  const { locale, setLocale } = useLocale();

  return (
    <div className="flex items-center rounded-md border p-0.5">
      {LOCALES.map((option) => (
        <Button
          key={option}
          type="button"
          size="sm"
          variant={locale === option ? 'default' : 'ghost'}
          className="h-7 px-2 text-xs"
          onClick={() => setLocale(option)}
          aria-pressed={locale === option}
        >
          {LOCALE_LABELS[option as Locale]}
        </Button>
      ))}
    </div>
  );
}
