/**
 * Picks the app's language at startup, from the phone's preferences: French
 * if the phone asks for it, English otherwise.
 *
 * Imported first by `app/_layout.tsx`, before any module that displays text.
 * iOS restarts the app when the language changes: reading it once is enough.
 *
 * `EXPO_PUBLIC_LOCALE` ("en" or "fr") forces a language in development.
 */
import { getLocales } from 'expo-localization';

import { isLocale, resolveLocale, setLocale } from '@__APP_SLUG__/core';

const forced = process.env.EXPO_PUBLIC_LOCALE;

if (isLocale(forced)) {
  setLocale(forced);
} else {
  const { locale, tag } = resolveLocale(getLocales().map((entry) => entry.languageTag));
  setLocale(locale, tag);
}
