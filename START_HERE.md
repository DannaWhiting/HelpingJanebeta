# START HERE — standing instructions for every Claude session

Danna Whiting owns Helping Jane. She is not technical: keep explanations simple. The app must be easy to use at 2 AM.

## 1. Read these first, every session
1. This file.
2. `HANDOFF_NOTES.md` — what was built, how the code is organized, database status, exact next steps.
3. `MASTER_CHECKLIST.md` — the launch to-do list (launch target Feb 1, 2027).
4. `WORK_LOG.md` — every working session and its hours.
5. `docs/notes/` — detailed session notes and `ask-the-attorney.md`.

The same files live in two places, and **both must always match**:
- **GitHub:** `DannaWhiting/HelpingJanebeta`, branch `main` (files above, in the repo root and `docs/notes/`).
- **claude.ai project "Helping Jane":** `claude/START_HERE.md`, `claude/HANDOFF_NOTES.md`, `claude/MASTER_CHECKLIST.md`, `claude/WORK_LOG.md`, `claude/ask-the-attorney.md`, and the dated `claude/handoff-notes-*.md` files.

If the two copies differ when a session starts, bring them back in step (newest information wins) before doing other work.

## 2. Keep every report and note up to date (Danna, Dec 21, 2026)
At the end of **every working session** (and whenever Danna asks), update all of these **in both places** (claude.ai project and GitHub):
- **Work log:** add a row to `WORK_LOG.md` and `WORK_LOG.csv` (Date, Start, End, Hours, Summary; Central time; hours rounded to the nearest 0.25; start = Danna's first message, end = last change, push or reply; mark estimates "(approx.)"). Update the day totals. Give Danna the new row(s) in chat, tab-separated, so she can paste them into Excel.
- **Handoff notes:** add what was built or decided, and the next steps, to `HANDOFF_NOTES.md` (and the current dated handoff notes file).
- **Checklist:** tick finished items and add new ones in `MASTER_CHECKLIST.md`.
- **Attorney list:** add new legal questions to `ask-the-attorney.md`.

Notes can go to GitHub right away, even when code is waiting for Danna's "push it": commit **only the note files** (`git add START_HERE.md HANDOFF_NOTES.md MASTER_CHECKLIST.md WORK_LOG.md WORK_LOG.csv docs/`), never the unapproved code.

**Unapproved code is never left only in a chat's workspace** (a new chat can't see it). Before a session ends, commit preview-only code to the branch `preview-pending` (never `main`). When Danna says "push it", merge `preview-pending` into `main` and push. (Claude can't delete branches from here, so the branch stays.) A new session should run `git log --oneline origin/main..origin/preview-pending`: anything listed is in the preview and waiting for Danna; nothing listed means everything is live.

Sessions happen on days Danna works; nothing runs on its own on other days.

## 3. How code changes go live
1. Make the change; test it in headless Chrome at phone width (390px) and desktop.
2. Update the preview artifact (slug `1617d5ed-390c-4207-8c69-d86bb7467d16`) so Danna can try it.
3. Wait for Danna to say **"push it"**.
4. Before pushing: copy `src/legacy/helpingJane.js` to a `.mjs` file and run `node --check` (catches duplicate names that break the Vercel build).
5. Commit and push to `main`; check Vercel's status; tell Danna it's live.

## 4. Danna's design rules
- Keep existing screens and styling unless she asks.
- Never send people out of the app to look something up; Jane looks it up inside the app.
- No pretend bookings or fake confirmations.
- Pink only for Jane; red only for urgent.
- Jane is always "she". The parent's name and pronouns follow the settings.
- Advice text: suggestions start with "Consider…", no she/her for the parent, and presume the parent lives alone with no helper.
