import { en } from './en';
import { th, type TranslationKey } from './th';

export type { TranslationKey } from './th';

export const LANGUAGES = ['th', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

export const LANGUAGE_NAMES: Record<Language, string> = { th: 'ไทย', en: 'English' };

const dictionaries: Record<Language, Record<TranslationKey, string>> = { th, en };

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}

/** Device language from the JS engine's locale (offline, no extra package). Thai if Thai, otherwise English. */
export function detectDeviceLanguage(): Language {
  try {
    const locale = Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase();
    return locale.startsWith('th') ? 'th' : 'en';
  } catch {
    return 'th';
  }
}

let current: Language = detectDeviceLanguage();

export function getLanguage(): Language {
  return current;
}

export function setCurrentLanguage(language: Language): void {
  current = language;
}

export type TranslateParams = Record<string, string | number>;

export function translate(key: TranslationKey, params?: TranslateParams, language: Language = current): string {
  const template = dictionaries[language][key] ?? th[key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in params ? String(params[name]) : match));
}

/** Locale tag for dates and numbers. */
export function localeFor(language: Language = current): string {
  return language === 'th' ? 'th-TH' : 'en-US';
}

/**
 * The first shelf is created with the default name in the device language.
 * If its name is still a default name (in any language), show it in the current
 * language; names the user typed are shown exactly as typed.
 */
export function isDefaultShelfName(name: string): boolean {
  return LANGUAGES.some((lang) => dictionaries[lang]['shelf.defaultName'] === name.trim());
}

export function shelfDisplayName(name: string, language: Language = current): string {
  return isDefaultShelfName(name) ? translate('shelf.defaultName', undefined, language) : name;
}
