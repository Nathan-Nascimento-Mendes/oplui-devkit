import { en } from './locales/en';
import { ptBR } from './locales/pt-BR';
import type { LocaleMessages } from './types';

export type { LocaleMessages, PropDocRow, StyleGroupDoc } from './types';

/**
 * To add a new language:
 * 1. Duplicate `src/i18n/locales/en.ts` (e.g. `es.ts`).
 * 2. Register it below — TypeScript validates all keys automatically.
 */
export const LOCALES: Record<string, LocaleMessages> = {
  en,
  'pt-BR': ptBR,
};

export const DEFAULT_LOCALE = 'en';
const STORAGE_KEY = 'oplui-doc-locale';

export function detectInitialLocale(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LOCALES[saved]) return saved;
  } catch {
    // ignore storage errors
  }

  const candidates =
    typeof navigator !== 'undefined'
      ? [...(navigator.languages || []), navigator.language].filter(Boolean)
      : [];

  for (const raw of candidates) {
    const norm = raw.toLowerCase();
    // Exact match (case-insensitive)
    for (const key of Object.keys(LOCALES)) {
      if (key.toLowerCase() === norm) return key;
    }
    // Base language match (e.g. 'pt-PT' or 'pt' -> 'pt-BR', 'en-US' -> 'en')
    const base = norm.split('-')[0];
    for (const key of Object.keys(LOCALES)) {
      if (key.toLowerCase().split('-')[0] === base) return key;
    }
  }

  return DEFAULT_LOCALE;
}

export function saveLocale(code: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, code);
  } catch {
    // ignore
  }
}
