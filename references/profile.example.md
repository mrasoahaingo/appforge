# appforge profile

Copy this file to `~/.config/appforge/profile.md` and fill it in. It stays on your machine: skills read it, it is never committed. `forge` creates it with you on the first run if it is missing.

Angle-bracket placeholders in the skills (`<projects>`, `<bundle_prefix>`…) refer to these keys.

## Folders

- `projects`: parent folder of your apps (e.g. `~/Projects`).
- `guidelines`: the UX doctrine that has the final say, with an audit checklist (e.g. `<projects>/APP_GUIDELINES.md`). Optional: without it, the product rules in the README apply.
- `roadmap`: human-facing roadmap (e.g. `<projects>/APP_ROADMAP.md`). Optional.
- `projects_index`: project index where each new app gets a line (e.g. `<projects>/AGENTS.md`). Optional.
- `reference_app`: an app already built with appforge (e.g. `<projects>/my-first-app`). Optional: skills look at it for depth and examples (plan, harness, Supabase setup). New apps are generated from the plugin's starter template, not from it.

## App identity

- `bundle_prefix`: bundle identifier prefix (e.g. `com.yourname`), giving `<bundle_prefix>.<slug>`.
- `contact_email_pattern`: an app's contact address (e.g. `<slug>.app@gmail.com`).

## Apple and Expo

- `expo_account`: Expo account (`eas whoami`).
- `apple_team_id`: Apple Developer team ID.
- `apple_provider`: the label to choose when `eas` asks "Select a Provider" (if the Apple account has several).
- `distribution_certificate`: distribution certificate already on the Expo account, to reuse (ID, expiry date).
- `asc_api_key`: App Store Connect API key already on the Expo account, to reuse.

- `dsa_declared`: `yes` once the Digital Services Act trader status is declared on the Apple account (once per account).

App Store Connect API credentials and the App Review contact live in a separate JSON file, read by `scripts/asc.mjs`: `~/.config/appforge/asc.json`

```json
{ "keyId": "ABC123DEFG", "issuerId": "00000000-0000-0000-0000-000000000000",
  "keyFile": "~/.config/appforge/AuthKey_ABC123DEFG.p8",
  "review": { "firstName": "", "lastName": "", "email": "", "phone": "+1…" } }
```

Create the key once in App Store Connect > Users and Access > Integrations > App Store Connect API > Team Keys, role App Manager, and keep the `.p8` next to this file.

## Web

- `vercel_scope`: Vercel team (`vercel teams ls`).

## Git

- `git_remote_pattern`: a new app's remote (e.g. `git@github.com:yourname/<slug>.git`). Never push without being asked.

## Other

- `kie_key_file`: file holding the Kie.ai key (e.g. `~/.kie_key`).
- Free notes: simulators not to touch, ports already used by other projects, etc.
