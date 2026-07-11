import { en } from './messages/en';
import { ptBR } from './messages/pt-BR';
import type { Messages } from './messages/types';

export const LOCALES = ['pt-BR', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

function resolveDefaultLocale(): Locale {
  const configured = process.env.NEXT_PUBLIC_DEFAULT_LOCALE?.trim();
  if (configured === 'en' || configured === 'pt-BR') {
    return configured;
  }

  return 'pt-BR';
}

export const DEFAULT_LOCALE: Locale = resolveDefaultLocale();

export const LOCALE_LABELS: Record<Locale, string> = {
  'pt-BR': 'PT',
  en: 'EN',
};

const catalogs: Record<Locale, Messages> = {
  'pt-BR': ptBR,
  en,
};

export function getMessages(locale: Locale): Messages {
  return catalogs[locale] ?? catalogs[DEFAULT_LOCALE];
}

type MessageParams = Record<string, string | number>;

function resolvePath(messages: Messages, path: string): string | undefined {
  const parts = path.split('.');
  let current: unknown = messages;

  for (const part of parts) {
    if (!current || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }

    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : undefined;
}

export function translate(locale: Locale, key: string, params?: MessageParams): string {
  const template = resolvePath(getMessages(locale), key) ?? key;

  if (!params) {
    return template;
  }

  return Object.entries(params).reduce(
    (result, [name, value]) => result.replaceAll(`{${name}}`, String(value)),
    template,
  );
}

export function getDateLocale(locale: Locale): string {
  return locale === 'pt-BR' ? 'pt-BR' : 'en-US';
}
