import { createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, useState } from "react";
import ar from "./ar";
import en from "./en";

const DICTS = { ar, en };
const STORAGE_KEY = "lang";
const FALLBACK = "en"; 
export const LANGS = {
  ar: { label: "العربية", dir: "rtl", locale: "ar-EG" },
  en: { label: "English", dir: "ltr", locale: "en-US" },
};

const HALF_MS = 450;
const MOVING_TEXT = "#root :is(h1, h2, h3, p, label > span, nav a, li > span, button[type=submit])";

// center of the text itself, not of its (often full width) box
const textCenter = (el) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  const r = range.getBoundingClientRect();
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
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

  // text travels first, changes language halfway, then finishes the trip
  const midSpots = useRef(new Map());
  const firstHalf = useRef([]);
  const busy = useRef(false);

  // second half: from the halfway point to the new place
  useLayoutEffect(() => {
    firstHalf.current.forEach(a => a.cancel());
    firstHalf.current = [];
    midSpots.current.forEach((mid, el) => {
      if (!el.isConnected) return;
      const to = textCenter(el);
      el.animate(
        [{ translate: `${mid.x - to.x}px ${mid.y - to.y}px`, opacity: 0.2 }, { translate: "0px 0px" }],
        { duration: HALF_MS, easing: "ease-out" }
      );
    });
    midSpots.current = new Map();
    busy.current = false;
  }, [lang]);

  const setLang = useCallback((next) => {
    if (!LANGS[next] || next === lang || busy.current) return;
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* تجاهل */ }

    // the login page swaps its two panels itself (AuthShell)
    if (document.querySelector("[data-swaps-panels]")) return setLangState(next);
    busy.current = true;

    // first half: the old text starts moving toward the other side
    document.querySelectorAll(MOVING_TEXT).forEach(el => {
      const c = textCenter(el);
      const dx = window.innerWidth / 2 - c.x;
      midSpots.current.set(el, { x: c.x + dx, y: c.y });
      firstHalf.current.push(el.animate(
        [{ translate: `${dx}px 0px`, opacity: 0.2 }],
        { duration: HALF_MS, easing: "ease-in", fill: "forwards" }
      ));
    });

    setTimeout(() => setLangState(next), HALF_MS);
  }, [lang]);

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