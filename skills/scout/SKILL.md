---
name: scout
description: Before the pitch. Explores app ideas and studies competitors with live App Store data from the App Store Tracker MCP server - charts, revenue and download estimates, keywords, ads, web funnels, reviews, onboarding and paywall screens. Ends on ranked ideas, or a rival's teardown, ready to hand to pitch.
disable-model-invocation: true
argument-hint: "idea <theme or category> | rival <app name or id> | chart [category] [country]"
---

# Scout: ideas and competitors

Read-only market study, upstream of `pitch`. `pitch` looks at what users hate in a category you already chose; `scout` helps you choose the category, and shows what a rival earns, how it acquires and how it converts.

## Before anything

1. **The server.** The tools are `mcp__appstoretracker__*` (load them with ToolSearch `+appstoretracker` if they are deferred). If they are missing, or the first call fails at sign-in (a 401, or `Dynamic Client Registration rejected (HTTP 429) … challenge`), stop and give the user one of these, then wait:
   - OAuth: `claude mcp add --transport http -s user appstoretracker https://www.appstoretracker.com/api/mcp`, then in an interactive session `/mcp` → `appstoretracker` → Authenticate, and Allow in the browser;
   - or an API key from appstoretracker.com/account/api: the same `claude mcp add` with `--header "Authorization: Bearer sk_mcp_…"` (for headless sessions, where OAuth cannot run).

   Without it, fall back on `scripts/store-research.py` (iTunes Search and RSS reviews only: no revenue, keywords, ads, funnels or designs) and say so in the report.
2. **The budget.** Every call counts against a monthly limit, and with `app_ids` each app still counts as one. Only `get_categories` (a fixed list) is free, and `send_feedback` still works once the limit is hit. Aim for 40 counted calls at most per run: use the estimates that `get_rankings` and `get_similar_apps` already return before asking for history, pass `app_ids` (25 max) rather than looping, and keep the count for the report.
3. **Paid tools.** `get_app_flow`, `get_design_history` and `get_removed_apps` need a Social Growth Engineers subscription. If one is refused, skip that family for the rest of the run and note it; `search_designs`, `list_design_apps`, `get_web_funnels` and `search_web_funnels` still work.
4. **Read-only.** `add_to_watchlist` is the only tool that writes to the user's account: never call it unless the user asks. At the end of a `rival` run you may offer to add the rival to the watchlist.

## What each tool sees

| Source | Tools | Scope |
|---|---|---|
| Apple, live | `search_apps`, `get_reviews` | whole catalogue, one storefront; reviews are the newest 50 at most, no star filter |
| Tracker charts | `get_rankings`, `get_ranking_history` | **top free only**, one storefront |
| Tracker listings | `get_app_details`, `get_timeline`, `get_keywords`, `get_similar_apps` | apps the tracker holds, one storefront |
| Estimates | `get_revenue_history`, the estimates inside other answers | **worldwide**, monthly |
| Ads | `get_ads` | Meta, Google and Apple ad libraries |
| Captured by the tracker | `search_designs`, `list_design_apps`, `get_app_flow`, `get_design_history`, `get_web_funnels`, `search_web_funnels` | only the apps and funnels it recorded; an empty answer means "not captured", not "has none" |

Reading the numbers:
- Revenue and downloads are Sensor Tower buckets: a floor of 1,000 (`revenueFloor`, `downloadsFloor`) means "under 5K"; `missing_months` is a gap in the data, not a zero; never compare months across an `estimate_break`. Write "estimate, worldwide" next to these figures, and the storefront next to positions, ratings, keywords and reviews.
- `search_apps` finds apps that the other tools may not hold: on `App not found`, note the gap and move on.
- `get_ranking_history` answers from the overall chart or from the app's category chart, whichever holds more days over the span: read its `category_id` before comparing positions, and keep the same `days` for the apps you compare.
- `get_similar_apps` is sorted by downloads, not by closeness: drop the results with a high `distance`.
- A change in `get_design_history` is a change between two captures on one phone: a redesign, a price change or one arm of a test. It never proves an A/B test.
- In web funnels, check every price against its `raw` text ("4-Week Plan $19.99" bills every 4 weeks, not weekly).

## Modes

Default storefronts: `us`, then `fr` when the language matters. `get_categories` gives the category ids for `get_rankings` (overall chart: `36`); `list_design_apps` and `get_removed_apps` take the category **name** instead ("Health & Fitness").

### `idea <theme or category>`: where is there room?

1. **The field.** `get_rankings` for the category (US, limit 100: it already gives position, previous position, rating and estimates), plus `search_apps` on 2 to 4 phrasings of the theme in English and French. Merge into one list of 20 to 30 apps; the ones found only by `search_apps` get their estimates from one `get_app_details` call with `app_ids`.
2. **The money.** From those estimates: total monthly revenue and downloads of the field, the share of the top 3 (a field the top 3 own above 80% is hard to enter), revenue per download. `get_revenue_history` with `app_ids` and `range: 1y` on the 10 to 15 that matter only, for the trend: growing, flat or fading.
3. **The weak spots.** For each app, flag the signals of room:
   - big revenue or downloads with a rating under 4.3;
   - no update in 12 months, or a rating that slid over the last versions (`get_timeline` on the 5 most promising only);
   - a hard paywall before value: `list_design_apps` with the field's `app_ids` and `pattern: paywall` says which ones were captured, then `search_designs` with `pattern: paywall` on the theme (each screen's `paywall` gives plans, prices and trial); `get_app_flow` with `pattern: onboarding` when allowed, to count the steps before value;
   - a web funnel that sells hard: `search_web_funnels` on the theme's words with `sort: revenue` (quiz length, email gate, weekly prices);
   - an app that charted and disappeared (`get_removed_apps` with the category name, when allowed): demand left without a supplier.
4. **The complaints.** `get_reviews` (limit 50, US, and FR when relevant) on the 4 to 6 biggest apps; keep the 1 and 2 stars yourself, grouped into families with a quoted example. For volume, `pitch` reruns `store-research.py` later; here 150 to 300 reviews are enough to spot the itch.
5. **The angles.** Propose 3 to 5 ideas. Each one gets:
   - the one gesture on open, and who it is for;
   - the complaint or gap it answers, with its evidence (app, figure, review);
   - the incumbents it competes with and how big they are;
   - fit with the product rules (README): one gesture, something earned on the first tap, kind tone, **free 1.0** that still works in guest mode;
   - buildable as an appforge mini app in one evening: yes, with a stretch (name it), or no.

   Rank them, and recommend one.

### `rival <app name or id>`: how does it work, where does it bleed?

1. **Identity.** `search_apps` → `app_store_id`, then `get_app_details` (one call per storefront: US, and FR if relevant): listing, subtitle, rating, chart position and the one before, latest estimates.
2. **Trajectory.** `get_ranking_history` (`days: 365`), `get_revenue_history` (`range: all`), `get_timeline`. Tie the moves together: a price change, a new subtitle, new screenshots or a version right before a jump or a drop.
3. **Acquisition.** `get_keywords` (limit 200): the terms with high `popularity` and a position beyond 10 are the ASO targets to steal, those it holds in the top 3 are its moat. `get_ads` (limit 30, then `platform` if one library dominates): the angles and promises of its creatives. For each distinct `landingDomain`, `get_web_funnels` with it as `host` (or with `app_id`): landing page, quiz, email gate, web paywall and prices.
4. **Conversion.** `get_app_flow` with `pattern: onboarding`, then `paywall`: steps before value, permission asks, plans, trial days, preselected plan, close button, and the walkthrough recordings. Without the subscription: `search_designs` with the `app_id` and `pattern: onboarding` then `paywall`. `get_design_history` with `pattern: paywall` when allowed: what it changed in price, trial or default plan, and when (put it next to the trajectory).
5. **Pain.** `get_reviews` (limit 50, US and FR), the 1 and 2 stars grouped as in `idea`, and the version they cite.
6. **Peers.** `get_similar_apps` (limit 12, close ones only) with the estimates it returns: the field around it, and the next rivals to scout.
7. **Verdict.** What to copy (it works and it's ethical), what to beat (its complaints, its dark patterns per `references/engagement-checklist.md`), the keywords to target, and how a free, one-gesture 1.0 would take its unhappy users.

### `chart [category] [country]`: what is moving?

`get_rankings` (limit 200). Keep the climbers (`previous_position` far below `position`, or no previous position: a new entry); the answer already gives their rating and estimates. Then `get_app_details` with their `app_ids` for what they do, `get_revenue_history` with `app_ids` (`range: 90d`) on the top 10 climbers, and `get_ads` on the 3 biggest jumps. For each: what it does, why it is probably climbing (an update in its timeline, an ad push, a season), and whether a smaller, kinder version would make sense. End with the 2 or 3 worth an `idea` or `rival` run.

## The report

- **Inside an app repo** (`docs/` exists): `docs/research/scout-<mode>-<slug>.md`, and a line in `docs/FORGE.md` if it exists.
- **Otherwise**: `<projects>/_scout/<YYYY-MM-DD>-<mode>-<slug>.md` (`projects` from `~/.config/appforge/profile.md`; ask if there is no profile).

Contents: date, storefronts, the question asked; the app table (name, id, position and storefront, rating and count, monthly downloads and revenue estimates worldwide, last update); findings, each with its evidence and, for screens, the `page_url` App Store Tracker gives; the ideas or the verdict; the calls used, the tools refused, and the data gaps (apps not found, months missing, apps not captured).

Then tell the user in 5 to 8 lines: the recommendation, the evidence that carries it, and the next command. That is usually `/appforge:forge <the chosen idea, as a pitch>` or `/appforge:pitch`, which reads `docs/research/` and does not redo what is there; or `/appforge:ux-audit <id>` for a deeper look at one rival's product.

## Done when

- Every figure in the report comes from a tool answer of this run, marked as an estimate, with its scope (worldwide or the storefront).
- `idea`: at least 20 apps looked at, 3 to 5 angles ranked, one recommended. `rival`: all seven steps answered, or the refused tool named. `chart`: the climbers explained.
- If a tool answered wrongly or lacked something the run needed, `send_feedback` was called with what was missing (never the user's private figures).
- Nothing was written to the user's App Store Tracker account unless they asked.
