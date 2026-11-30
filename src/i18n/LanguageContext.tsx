import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from './translations';
import { LANGUAGE_OPTIONS, LanguageCode, TranslationDict } from './types';

const LANGUAGE_STORAGE_KEY = 'sanad_language_v1';

interface LanguageContextValue {
  language: LanguageCode;
  setLanguage: (code: LanguageCode) => void;
  dir: 'ltr' | 'rtl';
  t: TranslationDict;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

function getInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (saved && LANGUAGE_OPTIONS.some((opt) => opt.code === saved)) {
      return saved as LanguageCode;
    }
  } catch {
    // Ignore storage read issues
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(getInitialLanguage);

  const option =
    LANGUAGE_OPTIONS.find((opt) => opt.code === language) ?? LANGUAGE_OPTIONS[0];
  const dir = option.dir;
  const t = TRANSLATIONS[language] ?? TRANSLATIONS.en;

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage write issues
    }
  }, [language, dir]);

  const setLanguage = (code: LanguageCode) => {
    setLanguageState(code);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, dir, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
}
