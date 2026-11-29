---
name: recap
description: Rebuilds an app's history from Claude Code sessions, git and the docs - exchanges, decisions, steps, and what is still open.
disable-model-invocation: true
argument-hint: "[app folder]"
---

# App recap

## Steps

1. **Sessions**:

   ```bash
   python3 -I ${CLAUDE_PLUGIN_ROOT}/scripts/recap-sessions.py <pattern> [<other pattern>…]
   ```

   Patterns are the folder name and the app's former names. The script finds the sessions in `~/.claude/projects/` that mention them, then prints, in chronological order, each user message and Claude's last reply after it.
2. **The repo**: `git log`, `docs/PLAN.md`, `docs/FORGE.md` if it exists, and memory (`~/.claude/projects/*/memory/`).
3. **Write the recap by day.** For each significant exchange: the time, the user's request, what was done, the decision made.
   - Separate what was checked on screen from what was only coded.
   - Ignore messages meant for another session (it happens).
4. **What is still open**, split in two: on the user's side, and the next version.
5. If `docs/FORGE.md` exists, add whatever its log is missing.

## Done when

- Every session that mentions the app is covered.
- Every commit is tied to a step.
- Offer, in one line, to turn it into a shareable page.
