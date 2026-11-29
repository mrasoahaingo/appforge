# Engagement checklist

The grid used by `ux-audit`. It follows the six-step engagement framework presented in the App Breakdown video ["How to design an app SO addictive people can't stop using it"](https://www.youtube.com/watch?v=NHIq3HnokOI): **Itch, Lazy Thumb, Paved Path** get people in; **Slot Machine, Bottomless Pit, Piggy Bank** keep them. Two blocks are added: onboarding and monetization, then supporting UI.

Each lever also gets an **ethics verdict**, because the framework is about habit, and habit tips easily into manipulation. A lever is either **apply** (good for the user and the app), **deliberate departure** (rejected on purpose, and justified in the plan), or **dark pattern** (remove it). The always-flag list is at the end.

Scores: **0** absent, **1** partial, **2** solid, **N/A** with a reason. Every score cites its evidence: `file:line`, a screenshot, or a quote from the store listing.

## Before scoring: the four answers

Write these down first; most items are judged against them. If one cannot be answered, that is the first finding.

1. **The feeling**: which internal trigger the app answers (boredom, stress, curiosity, feeling behind, hunger…).
2. **The core action**: the one thing the user comes to do, and **how many taps it takes from a cold open**.
3. **The reward**: what the user gets each time they do it.
4. **The loss**: what the user would lose by uninstalling today.

## 1. The Itch: making people open the app

Apps are opened through external triggers (notifications, badges) at first; the ones that last end up tied to a feeling, which becomes the trigger.

| Item | How to check | Ethics |
|---|---|---|
| The feeling is named, and the app's copy speaks to it | Read the main screen, onboarding and store listing copy | apply |
| Notifications speak to the user's feeling or to something that happened for them, not to the company ("We miss you", "Keep using our app") | List every notification text in the code (`grep` scheduling calls and push payloads) | apply; guilt or loss framing is a **dark pattern** |
| Reminders arrive when the feeling arises (time of day, context, the user's own rhythm), not at an arbitrary hour | Read the scheduling logic | apply, opt-in only |
| At least one Home Screen widget keeps the app in the user's visual routine | `expo-widgets` config, widget files, a screenshot | apply |

## 2. The Lazy Thumb: making the first action effortless

Motivation varies through the day and cannot be controlled; ease can. Make the action doable on a low-motivation day.

| Item | How to check | Ethics |
|---|---|---|
| The core action takes **one tap or gesture** from a cold open (count the steps: scrolling, menus, typing all count) | Walk through it on the simulator or in screenshots, and write down the count | apply |
| The button for it is the biggest thing on screen, at the bottom, within thumb reach | Screenshot of the opening screen | apply |
| The bar for "done" is as low as it can be (a streak counts with the smallest valid action, not the full goal) | Read the rule in the code (streak or completion logic) | apply |
| The action works without an account and without network | Run it in airplane mode, as a guest | apply |

## 3. The Paved Path: deciding for the user

People overwhelmingly keep what was picked for them. Every decision without a default is a place to drop off.

| Item | How to check | Ethics |
|---|---|---|
| Opening the app lands on the core action, not a menu, a feed of options, or a welcome screen | Cold open screenshot | apply |
| Every decision point has a recommended default (list them: settings, onboarding questions, pickers, sheets) | Inventory with `file:line` for each decision and its default | apply |
| The default is what is best for the user, not only for the business | Judgment, with a reason | a default that opts the user into spending or sharing data is a **dark pattern** |

## 4. The Slot Machine: rewards that stay interesting

Predictable rewards wear out (the tenth identical badge means nothing); variable timing and size keep attention. TikTok's internal documents name the point where a user is hooked the **Habit Moment**.

| Item | How to check | Ethics |
|---|---|---|
| The Habit Moment is defined: the number of core actions after which users stay | `docs/PLAN.md`, analytics events, any threshold in the code | apply |
| The first sessions lead to the Habit Moment as fast as possible | Count the actions a new user needs to reach it | apply |
| Rewards are not purely linear: variety in what is revealed (insights from the user's own data, milestones that change shape, organic anticipation such as "what happens at hour 12?") | List rewards and when they fire | apply for **earned** variability; random rewards in a wellbeing app are usually a **deliberate departure**; paid randomness (loot boxes) is a **dark pattern** |

## 5. The Bottomless Pit: no dead ends

Stopping cues (end of a page, end of an episode, an empty screen) are where the brain asks "should I stop?". Every place that leads nowhere is a likely exit.

| Item | How to check | Ethics |
|---|---|---|
| Inventory of dead ends: empty states, empty search results, end of lists, error states, end of a task | Every one listed with `file:line` or a screenshot | — |
| Each one leads somewhere useful (a suggestion, the next step, back to the core action) | The same list, with the redirect noted | apply |
| Finishing the core action offers the next thing to do | Screenshot of the completion screen | apply |
| Transitions keep spatial continuity (shared element, the same object moving) rather than hard cuts | Recording or code (`entering`, `sharedTransitionTag`, layout animations) | apply |
| Natural stops are respected where the product needs them (a meal after a fast, a night's sleep) | Judgment | autoplay or infinite feeds in a wellbeing app are a **dark pattern**; "no dead end" means "always a next step", not "never a stop" |

## 6. The Piggy Bank: value that builds up

Every use should leave something behind (history, preferences, progress) so that leaving feels like starting over.

| Item | How to check | Ethics |
|---|---|---|
| **The uninstall test**: uninstalling today would cost the user something they can see | The answer to "the loss" above | apply |
| Accumulated value is visible: history, progress, levels, a personal dashboard, a recommendation that improves | Screenshots | apply |
| Usage is captured to learn what users come for (events on the core action, searches, choices) | Analytics events in the code | apply only with on-device storage or consent, and an accurate App Privacy label; undisclosed tracking is a **dark pattern** |
| Nothing destroys accumulated value as a punishment: missed days are forgiven (Repair Streak), records never go down | Read the streak rules | apply; streak loss used as a threat is a **dark pattern** |
| Users can export their data, and backup is free | Settings, export code | holding data hostage is a **dark pattern** |

## 7. Onboarding and monetization

| Item | How to check | Ethics |
|---|---|---|
| The core action is available before any account (Demo-First), or the account is offered as a way to "save" what was already earned | Cold open as a new user | apply |
| No questionnaire longer than 3 steps, each step skippable with a default | Walk through onboarding | apply |
| The user gets something on the first interaction ("Day 1") and no screen shows zero | First launch screenshots | apply |
| The paywall comes after the value is felt (after the Habit Moment), never on open, during the core action or in onboarding | List every place the offer can show | a paywall in front of the core action is a **dark pattern** |
| Subscription transparency: billed price most visible, exact trial end date, reminder before it ends, "Manage subscription", "Restore purchases" | Paywall screenshot, settings | hidden auto-renewal or cancellation friction is a **dark pattern** |
| A one-time (lifetime) option exists or was considered | Plan, product list | apply |
| A leave offer, if any, shows once, without a countdown | Paywall dismissal flow | fake urgency is a **dark pattern** |

## 8. Supporting UI

| Item | How to check | Ethics |
|---|---|---|
| Haptics on the core action and main controls | Code (`expo-haptics` calls) | apply |
| Micro-interactions confirm every action (press states, springs) | Recording or code | apply |
| Large text and small screens hold up | `/break-ui` | apply |

## Always flag (dark patterns)

Report each occurrence, whatever the score:

- notifications that guilt, shame or threaten loss ("You're about to lose your streak!");
- "failed", "missed", "broken streak" wording, success rates, comparison to a goal not met;
- a paywall or account wall in front of the core action;
- trials that auto-convert without a clear date and reminder, cancellation made hard;
- countdowns, fake scarcity, pre-checked boxes, confirm-shaming ("No, I don't want to be healthy");
- infinite feeds or autoplay in an app meant for wellbeing;
- data that cannot be exported, backup sold as a feature;
- tracking not declared in the App Privacy label.
