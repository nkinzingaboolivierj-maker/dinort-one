"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_LOCALE, LOCALE_COOKIE, LOCALES, INTL_LOCALE,
  translate, isLocale, type Locale,
} from "@/lib/i18n";

type Ctx = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string, fallback?: string) => string;
  intl: string;
};

const LanguageContext = createContext<Ctx>({
  locale: DEFAULT_LOCALE,
  setLocale: () => {},
  t: (k) => translate(DEFAULT_LOCALE, k),
  intl: INTL_LOCALE[DEFAULT_LOCALE],
});

function readCookie(): Locale {
  if (typeof document === "undefined") return DEFAULT_LOCALE;
  const m = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  return m && isLocale(m[1]) ? (m[1] as Locale) : DEFAULT_LOCALE;
}

/**
 * Locale is a cookie, not a URL segment.
 *
 * A prefix route would mean every link, redirect and shareable URL forks by
 * language — a real cost for a product whose links are shared between an
 * employer and a candidate. A cookie keeps URLs stable and lets the *server*
 * render the right language on first paint, which is what the layout does by
 * reading the same cookie.
 */
export function LanguageProvider({ children, initial }: { children: React.ReactNode; initial?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(initial ?? DEFAULT_LOCALE);

  // The server already rendered with a known locale; only read the cookie if it
  // was not passed (client-only mount), and keep <html lang> in sync.
  useEffect(() => {
    const current = initial ?? readCookie();
    setLocaleState(current);
    document.documentElement.lang = current;
  }, [initial]);

  const setLocale = useCallback((l: Locale) => {
    if (!isLocale(l)) return;
    document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
    setLocaleState(l);
    document.documentElement.lang = l;
    // Re-render server components so server-rendered copy switches too.
    window.location.reload();
  }, []);

  const t = useCallback((key: string, fallback?: string) => {
    const v = translate(locale, key);
    return v === key && fallback ? fallback : v;
  }, [locale]);

  const value = useMemo<Ctx>(() => ({ locale, setLocale, t, intl: INTL_LOCALE[locale] }), [locale, setLocale, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useI18n() {
  return useContext(LanguageContext);
}

export { LOCALES };
