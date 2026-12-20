import type { LocaleCode } from '../types';
import { enUS } from './en-US';
import { ptBR, type LocaleDictionary } from './pt-BR';

export interface RegisteredLocale {
  code: LocaleCode;
  nativeName: string;
  htmlLang: string;
  dictionary: LocaleDictionary;
}

/**
 * Single registration point for languages.
 * Community contributors adding a new language on GitHub only need to:
 * 1. Copy `en-US.ts` to `<locale>.ts`
 * 2. Add the entry below
 * 3. Run `npm test` to verify 100% key and placeholder parity.
 */
export const SUPPORTED_LOCALES: RegisteredLocale[] = [
  {
    code: 'pt-BR',
    nativeName: ptBR.meta.nativeName,
    htmlLang: ptBR.meta.htmlLang,
    dictionary: ptBR,
  },
  {
    code: 'en-US',
    nativeName: enUS.meta.nativeName,
    htmlLang: enUS.meta.htmlLang,
    dictionary: enUS,
  },
];

export const LOCALE_MAP: Record<LocaleCode, LocaleDictionary> = {
  'pt-BR': ptBR,
  'en-US': enUS,
};

export function detectBrowserLocale(): LocaleCode {
  if (typeof navigator === 'undefined') {
    return 'pt-BR';
  }
  const lang = (navigator.language || '').toLowerCase();
  if (lang.startsWith('pt')) {
    return 'pt-BR';
  }
  return 'en-US';
}

export function getDictionary(locale: LocaleCode): LocaleDictionary {
  return LOCALE_MAP[locale] ?? enUS;
}

export function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    key in vars ? String(vars[key]) : `{${key}}`,
  );
}

export type { LocaleDictionary };
