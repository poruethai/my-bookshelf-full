import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { SETTINGS_KEYS, settingsRepository } from '@/database/repositories';
import {
  getLanguage,
  isLanguage,
  setCurrentLanguage,
  shelfDisplayName,
  translate,
  type Language,
  type TranslateParams,
  type TranslationKey,
} from './index';

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => Promise<void>;
  t: (key: TranslationKey, params?: TranslateParams) => string;
  /** Shelf name for display (translates the untouched default shelf name) */
  shelfName: (name: string) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  language: getLanguage(),
  setLanguage: async () => undefined,
  t: (key, params) => translate(key, params),
  shelfName: (name) => shelfDisplayName(name),
});

/** Loads the saved language from SQLite (falls back to the device language) and re-renders on change. */
export function LanguageProvider({ children }: PropsWithChildren) {
  const db = useSQLiteContext();
  const [language, setLanguageState] = useState<Language>(getLanguage());

  useEffect(() => {
    let cancelled = false;
    settingsRepository
      .get(db, SETTINGS_KEYS.language)
      .then((saved) => {
        if (!cancelled && isLanguage(saved)) {
          setCurrentLanguage(saved);
          setLanguageState(saved);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [db]);

  const setLanguage = useCallback(
    async (next: Language) => {
      setCurrentLanguage(next);
      setLanguageState(next);
      await settingsRepository.set(db, SETTINGS_KEYS.language, next);
    },
    [db],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      t: (key, params) => translate(key, params, language),
      shelfName: (name) => shelfDisplayName(name, language),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n(): LanguageContextValue {
  return useContext(LanguageContext);
}
