/**
 * Accounts, sync and dashboard. Same rule as `isCloudEnabled` in
 * `apps/mobile/src/config.ts`: in 1.0 the website runs as "site only" (home,
 * support, legal pages), with no auth provider and no database.
 *
 * `/appforge:auth` turns it on from the presence of the keys, e.g.
 * `Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) && …`. `NEXT_PUBLIC_…`
 * variables are frozen at build time: they must be present at build and at
 * runtime.
 */
export const isCloudEnabled: boolean = false;
