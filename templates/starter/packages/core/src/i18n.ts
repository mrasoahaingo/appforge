/**
 * The app's languages. English is the default; French follows the phone's
 * language.
 *
 * No library: each module keeps its texts in a `defineStrings({ en, fr })`
 * object, next to the code that displays them. The compiler checks that `fr`
 * has exactly the shape of `en`. A text that depends on a number or a value is
 * a function: each language handles its own plurals and word order.
 *
 * The language is chosen once, at startup (`setLocale`), then read by `pick`
 * and by formatting functions. Never call `pick` at module level: it would run
 * before `setLocale`. On the server, where several requests overlap, pass the
 * language explicitly (`pick(strings, locale)`, `withLocale`).
 */

export const LOCALES = ['en', 'fr'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

/** Tag used for `Intl` when the device does not provide a more precise one. */
const DEFAULT_TAGS: Record<Locale, string> = { en: 'en-US', fr: 'fr-FR' };

export type Strings<T> = Record<Locale, T>;

let currentLocale: Locale = DEFAULT_LOCALE;
let currentTag: string = DEFAULT_TAGS[DEFAULT_LOCALE];

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value);
}

/**
 * Picks the language from the device preferences, in order: the first
 * supported language wins, English otherwise. Keeps the full tag ("en-GB",
 * "fr-CA") to format dates and numbers.
 */
export function resolveLocale(tags: readonly (string | null | undefined)[]): { locale: Locale; tag: string } {
  for (const tag of tags) {
    if (!tag) continue;
    const language = tag.toLowerCase().split(/[-_]/)[0];
    if (isLocale(language)) return { locale: language, tag: tag.replace('_', '-') };
  }
  return { locale: DEFAULT_LOCALE, tag: DEFAULT_TAGS[DEFAULT_LOCALE] };
}

export function setLocale(locale: Locale, tag: string = DEFAULT_TAGS[locale]): void {
  currentLocale = locale;
  currentTag = tag;
}

export function getLocale(): Locale {
  return currentLocale;
}

/** BCP 47 tag for `Intl` ("en-US", "fr-FR"…). */
export function getLocaleTag(locale?: Locale): string {
  if (locale === undefined || locale === currentLocale) return currentTag;
  return DEFAULT_TAGS[locale];
}

/**
 * Runs `run` in another language, then restores the previous one.
 * Synchronous only: used to build a text on the server (one notification per
 * device, each in its own language).
 */
export function withLocale<R>(locale: Locale, run: () => R): R {
  const previous = { locale: currentLocale, tag: currentTag };
  setLocale(locale);
  try {
    return run();
  } finally {
    setLocale(previous.locale, previous.tag);
  }
}

/** Declares a module's texts. `fr` must have the exact shape of `en`. */
export function defineStrings<T>(strings: { en: T; fr: NoInfer<T> }): Strings<T> {
  return strings;
}

/** The texts in the current language (or the requested one). */
export function pick<T>(strings: Strings<T>, locale: Locale = currentLocale): T {
  return strings[locale];
}
