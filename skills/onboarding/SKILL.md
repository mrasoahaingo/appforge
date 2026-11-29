---
name: onboarding
description: appforge phase 5. Demo-First onboarding laid over the real interface, picked from three prototypes, then a motion review.
disable-model-invocation: true
---

# Phase 5: onboarding

Demo-First: no welcome screens before the app, but questions that transform the real screen live. Fastkind took four iterations; here is where it landed, so aim for it directly.

## The target: Fastkind's "Miniature" model

- **It looks like an onboarding**:
  - at the top: ‹, a segmented progress bar and **Skip**;
  - below, the real interface, scaled down, reacting to each answer: the ring redraws and lights up with the head start;
  - at the bottom, under the thumb: "Step 1 of 2", the question, answers as wide rows.
- **2 or 3 questions at most**, each with a default. **Skip** skips the current step, not the whole onboarding: the user sees every question.
- **The preview fills the free space**: its size is computed from the measured height of the question block, with no big gap between the two.
- **At the end**: a landing animation brings the interface back to full size and reveals the main button. The first tap earns the head start ("Day 1").
- Shown only on first launch, while no data exists. Reachable through the harness (`?data=empty`).
- There is always a way out: no step leads back with no exit. That was the flaw of the "3 steps that go round in circles".

## Steps

1. `/prototype` with three genuinely different tracks. Prototypes live on a dev route (`/prototypes/onboarding`), with a switcher and ↻ to replay.
2. Capture each track at each step (`sim`), then **pick alone** the one that best meets the list above. Record in the log the choice, the screenshots of all three tracks, and why. The user can ask for a change.
3. Integrate the chosen track and delete the prototype.
4. `review-animations` on the onboarding, then **fix every finding**. In Fastkind:
   - a panel that vanished abruptly: replaced by a 160 ms fade while the next line arrives in the same place;
   - a preview state that jumped to its start value: it now starts from the current state.
5. Film the landing (`xcrun simctl io <udid> recordVideo`, then an ffmpeg contact sheet) and check that nothing jumps.

## Done when

- The steps and the landing are captured or filmed.
- "Skip" is checked at every step.
- VoiceOver describes what "Skip" does.
- `pnpm check` green.
