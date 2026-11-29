// Website languages. English lives at the root (`/terms`), French under
// `/fr` (`/fr/terms`). Pages are under `app/[lang]`: the proxy rewrites
// unprefixed addresses to `/en/…` (see `src/proxy.ts`).
//
// On the server, the language always comes from the `[lang]` segment and is
// passed explicitly (`pick(strings, locale)`, `getLocaleTag(locale)`): several
// requests overlap, the core's current language means nothing there.

import { DEFAULT_LOCALE, LOCALES, isLocale, type Locale } from "@__APP_SLUG__/core";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export { LOCALES, type Locale };

/** Params of a page under `app/[lang]`. */
export type LangParams = Promise<{ lang: string }>;

/** The language of the `[lang]` segment; any other value leads to the not-found page. */
export function localeFrom(lang: string): Locale {
  if (!isLocale(lang)) notFound();
  return lang;
}

/** Public address of a page in a language: `/terms`, `/fr/terms`, `/fr`. */
export function localePath(locale: Locale, path: `/${string}`): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** The other language, for the discreet language switch. */
export function otherLocale(locale: Locale): Locale {
  return locale === "fr" ? "en" : "fr";
}

/** Each language's name, written in that language. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  fr: "Français",
};

/** `og:locale` tag (`fr_FR` form). */
export const OG_LOCALES: Record<Locale, string> = {
  en: "en_US",
  fr: "fr_FR",
};

/** Canonical address and each language's version (hreflang tags). */
export function alternatesFor(locale: Locale, path: `/${string}`): Metadata["alternates"] {
  return {
    canonical: localePath(locale, path),
    languages: {
      en: localePath("en", path),
      fr: localePath("fr", path),
      "x-default": localePath(DEFAULT_LOCALE, path),
    },
  };
}
