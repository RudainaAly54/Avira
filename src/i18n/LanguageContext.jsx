import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useState } from "react";
import ar from "./ar";
import en from "./en";

const DICTS = { ar, en };
const STORAGE_KEY = "lang";
const FALLBACK = "en"; 
export const LANGS = {
  ar: { label: "العربية", dir: "rtl", locale: "ar-EG" },
  en: { label: "English", dir: "ltr", locale: "en-US" },
};

const  detectLang = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && LANGS[saved]) return saved;
  } catch { /* */ }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const l of prefs) {
    const code = l?.slice(0, 2).toLowerCase();
    if (LANGS[code]) return code;
  }
  return FALLBACK;
}

const I18nCtx = createContext(null);
export const useI18n = () => useContext(I18nCtx);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(detectLang);
  const { dir, locale } = LANGS[lang];

  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.title = DICTS[lang]["app.title"];
  }, [lang, dir]);

  const setLang = useCallback((next) => {
    if (!LANGS[next]) return;
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* تجاهل */ }
    setLangState(next);
  }, []);

  const t = useCallback(
    (key, params) => {
      let s = DICTS[lang][key] ?? DICTS[FALLBACK][key];
      if (s === undefined) {
        if (import.meta.env.DEV) console.warn(`[i18n] missing key: ${key}`);
        return key;
      }
      if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, v);
      return s;
    },
    [lang]
  );

  const value = useMemo(() => ({ lang, dir, locale, setLang, t }), [lang, dir, locale, setLang, t]);
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}