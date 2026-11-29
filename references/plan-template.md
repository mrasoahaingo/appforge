# <Name> — MVP plan

Written on <date>. This document records the decisions; the code is the source of truth for details. Depth model: `<reference_app>/docs/PLAN.md`, if any.

## 1. The product in one sentence

<One sentence: the single gesture and what it earns.>

| Pain point found (competitors' 1-2 star reviews) | Share | <Name>'s answer |
|---|---|---|
| | | |

## 2. Structural decisions

Numbered, each with its reason. Cover at least:

1. **One gesture** on open, under the thumb, with preselected settings (Paved Path, Lazy Thumb).
2. **What does not exist in the model** (e.g. no notion of failure).
3. **Something earned from the first interaction** ("Day 1" on the first tap, no zero-value screen).
4. **A forgiving streak** (Repair Streak) or its equivalent.
5. **Offline and account-free**: the device is the source of truth; a guest profile is merged into the account later.
6. **Rules live in one place**: `packages/core`, tested.
7. What requires a native build (widget, Live Activity).

### Deliberate departures from the guidelines

<E.g. no variable reward, no autoplay. Each departure says why.>

## 3. Stack and repo

appforge's default stack (see the README); note only the departures.

## 4. Data

Core types; and, if 1.1 is planned, Supabase tables, RLS, triggers (user keys = Clerk ID, `text`).

## 5. Screens and states

The list of routes, and the states to look at (dev fixtures): first launch, in progress, idle, extreme cases, empty history, huge history.

## 6. Onboarding

Demo-First: 2 or 3 questions at most, asked over the real screen, each skippable.

## 7. Notifications, widget, Live Activity

Only what the user asks for; never a guilt-tripping nudge.

## 8. Art direction

A theme in one phrase (e.g. "from dusk to dawn"), palette, typeface, what the icon and backgrounds show.

## 9. Version scope

| Version | Content | Release |
|---|---|---|
| 1.0 | free, guest mode, no account, no paywall | submitted at the end of phase 9 |
| 1.1 | accounts (Clerk), sync, <Name> Plus (RevenueCat) | after 1.0 |

## 10. Business model: <Name> Plus

Free forever / Plus (adds, never takes away); when the offer shows (after the Habit Moment); starting prices; what will never be paid.

## 11. What we measure

## 12. What depends on you

Accounts to create, legal information, trademark checks, domain.
