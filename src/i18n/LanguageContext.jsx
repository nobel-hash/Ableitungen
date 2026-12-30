import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const LANG_STORAGE_KEY = 'derivatives_2027_lang_v1';

const LanguageContext = createContext({
  lang: 'en',
  isEn: true,
  setLang: () => {},
  toggleLang: () => {},
  tr: (de, en) => en
});

function readInitialLang() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'de') {
        return saved;
      }
    }
  } catch {
    // Ignore storage access issues
  }
  return 'en'; // Default language on startup is English
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(readInitialLang);

  const setLang = useCallback((nextLang) => {
    const normalized = nextLang === 'de' ? 'de' : 'en';
    setLangState(normalized);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(LANG_STORAGE_KEY, normalized);
      }
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => {
      const next = prev === 'en' ? 'de' : 'en';
      try {
        if (typeof window !== 'undefined' && window.localStorage) {
          window.localStorage.setItem(LANG_STORAGE_KEY, next);
        }
      } catch {
        // Ignore storage failures
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
      document.title =
        lang === 'en'
          ? 'Derivatives 2027 · Interactive Calculus'
          : 'Ableitungen 2027 · Interaktive Differentialrechnung';
    }
  }, [lang]);

  const tr = useCallback((de, en) => (lang === 'en' ? en : de), [lang]);

  const value = useMemo(
    () => ({
      lang,
      isEn: lang === 'en',
      setLang,
      toggleLang,
      tr
    }),
    [lang, setLang, toggleLang, tr]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
