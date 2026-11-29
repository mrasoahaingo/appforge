// Public address of the website, for absolute links in share previews and
// hreflang tags. Vercel provides it; locally, the dev server's address.
export const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

/** Display name of the app, used in titles and headers. */
export const APP_NAME = "__APP_NAME__";
