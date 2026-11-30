import Constants, { ExecutionEnvironment } from 'expo-constants';

import { getLocale } from '@__APP_SLUG__/core';

/** Website address, without a trailing slash (apps/web). */
export const WEB_URL = (process.env.EXPO_PUBLIC_WEB_URL ?? '').replace(/\/+$/, '');

/**
 * Feature flags. 1.0 ships free: everything works in guest mode, on the
 * device; the optional account comes with phase 7. No purchase before 1.1.
 * Each flag is switched on by the phase that
 * brings the feature (`/appforge:auth`, `/appforge:monetize`), usually from
 * the presence of its keys, e.g. `CLERK_KEY !== '' && SUPABASE_URL !== ''`.
 */

/** Accounts and sync. Off: no auth provider is mounted, the account offer is hidden. */
/**
 * Store captures of a guest-only build: `EXPO_PUBLIC_CAPTURE_GUEST=1` on Metro
 * (set by `store-capture.mjs`) hides the account whatever keys reach the
 * bundle. When `auth` switches the account on, keep `&& !isCaptureGuest`.
 */
export const isCaptureGuest: boolean = process.env.EXPO_PUBLIC_CAPTURE_GUEST === '1';

export const isCloudEnabled: boolean = false;

/** __APP_NAME__ Plus. Off: nothing of Plus appears, the app stays whole. */
export const isPlusEnabled: boolean = false;

/** Sign in with Apple / Google. Off until enabled here and in the auth provider. */
export const isSocialSignInEnabled: boolean = false;

/** Expo Go: no embedded font, no widget, no Live Activity, no native purchases. */
export const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

/**
 * Address of a website page in the app's language: `/terms` in English,
 * `/fr/terms` in French. Empty without `WEB_URL`. Call it when needed, not at
 * module level (the language is not chosen yet there).
 */
export function webUrl(path: `/${string}`): string {
  if (WEB_URL === '') return '';
  return `${WEB_URL}${getLocale() === 'fr' ? '/fr' : ''}${path}`;
}

/** Website legal pages (required by the App Store under any purchase). */
export const termsUrl = () => webUrl('/terms');
export const privacyUrl = () => webUrl('/privacy');
export const supportUrl = () => webUrl('/support');
