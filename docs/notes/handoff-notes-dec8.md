# Helping Jane: handoff notes, Dec 8, 2026 (adds to handoff-notes-dec7.md)

## Status
- Live = commit **732573c** (pushed Dec 7, 9:42 PM).
- **Preview is ahead: version 1796758200-3d5a** (sections 1–3 below), waiting for "push it". Push the same way as Dec 7 (two `<style>` blocks → `src/styles.css`; `<script>` body from `{\nconst TODAY` → `src/legacy/helpingJane.js`).
- **Danna tests on her phone at helping-jane-vite.vercel.app (the live site)**, so preview-only fixes don't show there until "push it". Say so when she reports something already fixed in the preview.
- Repo still public (as of Dec 7, 9:42 PM).

## Danna's phone test (Dec 8, 12:27 PM) — Mom's screen on her own phone, live site
- **"No Ask Jane button":** by design. Sample Mom is Level 1 (Picture Frame Mode), `feats.talk:false`; Mom's "Ask Jane" shows only when `f.talk && S.chatty`. Settings → Mom's screen → Level 2 or turn on "Talk to Jane".
- Pressed I Need Help, said "I fell": help screen only accepted taps (section 1).

## 1. Help screen listens for a spoken answer (code block `Dec 8`, CSS `Dec 8`)
- Speech recognition starts 3.2 s after `A.helpstart` (after Jane's question; `HELP_ECHO_RX` ignores her own words). Help words (`HELP_HURT_RX`) → `helpEscalate('confirmed')`; "I'm okay / false alarm…" (`HELP_OK_RX`) → `A.helpno()` credited to Mom. Words saved as the Safety moment's words. Card shows "You can also just say “Help me” or “I'm okay.”" + heard words. Tested with a simulated recognizer; real test needs the live site.

## 2. Bottom bar disappeared on phones (CSS `Dec 8: keep the check-in options…`)
- Cause: Dec 7 "How Jane supports Mom" card, Proactive check-ins "How often / Quiet hours" rows were 429 px wide on a 390 px phone → phone widened the page → fixed bottom bar pushed off screen. Danna's 12:19 screenshot showed "3 times a day" sticking out of the card.
- Fix: rows can't be wider than the card. Scanned at 390 px: all main screens = 390.
- **Rule for future work:** after any new card, check phone width (`document.documentElement.scrollWidth` must equal 390).

## 3. Phone polish (1:28 PM; CSS `Dec 8 (3)`)
- Check-in options are an even grid of equal boxes (`.jssub .yn` grid, 3 or 4 columns; "Twice a / day" wraps inside its box).
- **Main buttons on phone inner screens:** before, on phones under 700 px the hub row (Calendar / Activity Log, Health & Meds, Medicare, Insurance & Vault, Family Circle, Help Mom) was hidden on every screen except Home (`html[data-look=calm] .cnav{display:none}`), so Danna saw "all the main buttons went away" when she opened Calendar. Now phones show it as a slim, sideways-scrolling row of pills under the quick buttons (like computers); the second row (Masterclasses, Settings & Reports, Support Hub, Store, All tools) stays hidden on phones (in More). Page width still 390 everywhere.
- Explained: the five quick buttons (Respite, Safety check, Ride, Food, Update) are squares with short names on phones by design (five across). Offered a slimmer style; no answer yet.

## Work log (Dec 8)
| Date | Start | End | Hours | Summary |
| --- | --- | --- | --- | --- |
| Dec 8, 2026 | 12:27 PM | 12:31 PM | 0.25 | Looked into Danna's phone test (Ask Jane hidden at Level 1 by design). Preview: the "Are you hurt?" help screen now listens, so saying "I fell" or "help" alerts the family right away and "I'm okay" cancels; her words are saved with the safety moment. Not pushed yet. |
| Dec 8, 2026 | 12:44 PM | 12:48 PM | 0.25 | Preview: fixed the bottom bar (Home, Calendar, Ask Jane…) disappearing on phones; yesterday's check-in options on Settings → Mom's screen were slightly too wide. Checked every main screen at phone width. Not pushed yet. |
| Dec 8, 2026 | 1:28 PM | 1:32 PM | 0.25 | Preview: check-in options ("3 times a day", quiet hours) now sit in even boxes inside the card; on phones the main buttons stay on inner screens as a slim row you can swipe sideways. Not pushed yet. |
