---
name: monetize
description: appforge phase 11 (v1.1). A Plus offer that adds without ever taking away, shown after the Habit Moment, RevenueCat purchases, plan table, transparent subscription, App Store Connect products.
disable-model-invocation: true
---

# Phase 11: revenue (v1.1)

The category's negative reviews shaped the positioning: 42% target a forced paywall, 33% billing traps. Plus is therefore **an answer to those reviews**, not a copy of the competitors.

## The model

- **Everything free stays free.** Plus adds depth: trends, custom settings, widgets and styles, Apple Health, a PDF report.
- Never paid: the account, backup, history, exporting your data.
- **Never sell unblocking, pause or break credits, and never ration breaks behind earned credits.** Paid credits sell access to the user's own apps (the category's worst reviews); earned credits make a free break scarce, a loss for the free app. When a user asks for credits, find the need behind it first (Grassling, 2026-12-05: a longer break → a free 15 min / 30 min / 1 h break chosen in the app, a choice rather than a reflex, see Grassling's `PLAN.md` 6b).
- **When the offer appears**:
  - after the Habit Moment (starting threshold: 5th completed use, to confirm by measurement);
  - a first time with a gift computed from **their** data ("Your first week");
  - afterwards, only at the places listed in `screens/plus/entry-points.tsx`.
- Never on open, during the gesture, or in onboarding. No countdown, no pre-checked box, and a declined offer sleeps for 21 days.
- **Starting prices**:

  | Plan | Price | Note |
  |---|---|---|
  | Yearly | €24.99/year | 7-day trial, "Recommended" label, not "Popular" without sales figures |
  | Monthly | €4.99/month | |
  | Lifetime | €69.99 | about 2.8 times the yearly price |

- Honest levers (`/hallmark`, applied to conversion):
  - the offer opens on the user's time bank and real week;
  - a trial timeline: today, reminder on day 5 if checked, charge on day 7;
  - entry points placed right under a moment of value.
- **Transparent subscription**, to answer the 33%:
  - exact trial end date;
  - a reminder before it ends, which the user checks themselves;
  - "Manage subscription" opening Apple's page;
  - "Restore purchases" always reachable;
  - purchase without an account.

- **Before submitting the first version that sells**: if the app was declared **non-trader for this app** (Digital Services Act, App Compliance page), the user switches it to **trader** (a legal declaration, theirs), and the account's trader verification must be done (Business > Compliance "Verified"), or the app becomes "Cannot sell" in the EU.

## RevenueCat

1. SDK `react-native-purchases` 11: version 12 only ships through Swift Package Manager, while Expo 58 stays on CocoaPods. Load it on demand, only when a key exists (`services/purchases.ts`). Keep the last known state, bounded by the end of the paid period.
2. RevenueCat project. The user can create it and paste the key; Chrome is the fallback if the extension responds. You need:
   - an entitlement named exactly `plus`;
   - the products;
   - a **current** offering with three packages `$rc_annual`, `$rc_monthly` and `$rc_lifetime`, where each package has its product **in the row for the key's store** (Test Store first).
   - **Fastkind's trap**: an empty current offering (`plus []`) yields "no Test Store products registered". Diagnose through the API: `GET https://api.revenuecat.com/v1/subscribers/<anonymous id>/offerings` with the public key, before asking the user anything.
3. Test key in `apps/mobile/.env.local` (`EXPO_PUBLIC_REVENUECAT_TEST_KEY`), never printed.
4. `logIn` on sign-in and `logOut` on sign-out. RevenueCat webhook to `/api/webhooks/revenuecat`, which writes the `entitlements` table (read-only under RLS). The route rereads the subscriber with the secret key instead of trusting the webhook body.
5. **Before release**:
   - real products in App Store Connect, at the plan's prices (Fastkind's Test Store prices were out of line: 3.99 and 53.99);
   - Apple key in RevenueCat;
   - `LEGAL.features.plus = true`;
   - full legal identity and consumer mediator, waiting on the user;
   - `?plus=on|off|reset` in the harness to capture each state.

## Plan table

- One row per plan, ordered yearly, monthly, lifetime.
- **The billed price on the right**, the most visible figure in the row: Apple requires it. The monthly equivalent and the discount go underneath, computed from the real prices and rounded down (`utils/pricing.ts`, tested).

## Done when

- The three plans show on the simulator, loaded from RevenueCat.
- A Test Store purchase turns Plus on, and "Restore" works.
- Every entry point is captured.
- The App Store Connect products are created, or listed under "waiting on the user".
