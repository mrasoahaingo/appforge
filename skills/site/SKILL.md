---
name: site
description: appforge phase 7. The app's Next.js website (home, support, privacy, terms, in English and French), in "site only" mode with no external service, a home page crafted with /hallmark, deployed on Vercel.
disable-model-invocation: true
---

# Phase 7: website

A placeholder version of this site (the starter's) is deployed right after phase 2, so the URLs exist early; this phase turns it into the real one.

Apple requires a support URL and a privacy policy. The website hosts them, and serves as the landing page for the email sign-in link in 1.1.

## Steps

1. **"Site only" mode** (`src/lib/cloud.ts`): without Clerk or Supabase keys, no `clerkMiddleware` or `ClerkProvider`, and server routes (webhooks, cron) return 503. With the keys, everything comes back.

2. **Pages**, English at the root and French under `/fr`:
   - `support`: contact email, FAQ;
   - `privacy`: describes **this version**. For a guest-mode 1.0: no data collected, everything stays on the device, Vercel as host;
   - `terms`.

3. **`src/lib/legal.ts`**:
   - publisher, contact;
   - `features` flags (`accounts`, `plus`) that hide the passages about accounts, sync and subscriptions while the feature does not exist;
   - any missing value shows highlighted.
   - What was enough for a free 1.0: publisher = the app's name, contact = `<contact_email_pattern>` (e.g. `<slug>.app@gmail.com`), no postal address. French law (LCEN) allows this for a non-professional individual who names the host. **Before selling (1.1)**: full identity (name, address or company number) and a consumer mediator.
   - The Gmail account is created in Chrome up to the date-of-birth screen, then the user finishes.

4. **Home page** with `/hallmark`, and `/ask-emil` for motion:
   - pick alone a direction consistent with the app's. For Fastkind: "nocturnal editorial", large Fraunces, the app's palette;
   - real app screenshots;
   - verifiable facts (free, no account, data on the phone);
   - nothing announced that does not exist yet (Plus, accounts);
   - an App Store badge as a `TODO` until publication, and "Coming soon to the App Store" meanwhile.

5. **Vercel**, through the CLI, with the `<vercel_scope>` team from the profile:

   ```bash
   vercel link --yes --project <slug> --scope <vercel_scope>   # project root: apps/web
   vercel deploy --prod --yes --scope <vercel_scope>
   vercel inspect <url> --logs --scope <vercel_scope>           # if it fails
   ```

   The Hobby plan allows only one cron per day: no cron in `vercel.json` for 1.0.

6. **Check online** the 8 pages: home, support, privacy and terms, in English and in French. Each returns 200, and `curl` + `grep` finds neither "to be completed" nor brackets.

## Done when

- The `https://<slug>.vercel.app` URL is recorded in the log and in `store.config.json` (support, marketing, privacy).
- The 8 pages are checked online.
- Commit done.
