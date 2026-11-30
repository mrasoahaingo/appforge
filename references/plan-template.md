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
5. **Offline, account optional**: the device is the source of truth; the guest profile is merged into the account if the user creates one.
6. **Rules live in one place**: `packages/core`, tested.
7. What requires a native build (widget, Live Activity).
8. **The reward rules, decided with the user** (`pitch` step 5): what earns and when it is credited, what stopping early does, undo, what the streak counts.

### Deliberate departures from the guidelines

<E.g. no variable reward, no autoplay. Each departure says why.>

## 3. Stack and repo

appforge's default stack (see the README); note only the departures.

## 4. Data

Core types; Supabase tables, RLS, triggers for the optional account (user keys = Clerk ID, `text`).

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
| 1.0 | free, guest mode, optional account by code (Clerk), sync, no paywall | submitted at the end of phase 10 |
| 1.1 | <Name> Plus (RevenueCat) | after 1.0 |

## 10. Business model: <Name> Plus

Free forever / Plus (adds, never takes away); when the offer shows (after the Habit Moment); starting prices; what will never be paid.

## 11. What we measure

## 12. What depends on you

Accounts to create, legal information, trademark checks, domain.

**24-hour check** (`pitch` step 4): managed capabilities to request at minute 0 (and their usual delay), what only a real iPhone shows, accesses to ask for now.
