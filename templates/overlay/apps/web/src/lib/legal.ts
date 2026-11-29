/**
 * Legal information for /terms and /privacy (/fr/terms and /fr/privacy in
 * French). One value for both languages: a name, an address, an email are not
 * translated.
 *
 * Anything in square brackets is TO BE FILLED before going live and before
 * App Store submission: pages show it highlighted until then (see
 * `isPlaceholder`). Nothing here is guessed.
 */
export const LEGAL = {
  /** Name shown as the publisher of __APP_NAME__. */
  publisher: "__APP_NAME__",
  /**
   * Publisher's postal address. Empty: not shown. A free app with no sales
   * may be published on a non-professional basis (the host is named); fill it
   * before selling anything. This reflects French law as understood for one
   * project: it is not legal advice.
   */
  address: "",
  /** For a company: legal form, capital, registration number. Empty: not shown. */
  registration: "",
  /** Contact email, including for personal data requests. */
  contactEmail: "__CONTACT_EMAIL__",
  /** Date of the last update of both pages, `YYYY-MM-DD` (shown in the page's language). */
  updatedAt: "__DATE__",
  /**
   * Features actually in service, so the legal pages describe what the app
   * does today. 1.0 runs in guest mode: no account, no sync, no purchase, no
   * server. Switch `accounts` on when accounts open, `plus` when the paid offer
   * is on sale, rewrite the pages accordingly, and update `updatedAt` BEFORE
   * the release that brings them.
   */
  features: {
    accounts: false,
    plus: false,
  },
};

/** A value not filled in yet. */
export function isPlaceholder(value: string): boolean {
  return value.startsWith("[") && value.endsWith("]");
}
