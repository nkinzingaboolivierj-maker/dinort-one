import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, translate, type Locale } from "./i18n";

/**
 * Server-side locale read.
 *
 * Server components cannot use the React context, so they read the same cookie
 * the client writes. One source of truth, two readers — and because the cookie is
 * set with `path=/`, a server render after a switch already matches the client.
 */
export function getLocale(): Locale {
  const v = cookies().get(LOCALE_COOKIE)?.value;
  return isLocale(v) ? v : DEFAULT_LOCALE;
}

export function getT() {
  const locale = getLocale();
  return {
    locale,
    t: (key: string, fallback?: string) => {
      const out = translate(locale, key);
      return out === key && fallback ? fallback : out;
    },
  };
}
