# Helping Jane: handoff notes, Dec 7, 2026 (adds to handoff-notes.md, -dec4/5/6.md)

## Status
- **Pushed 9:42 PM: commit 732573c** on main; Vercel deployment succeeded. **Live and preview are in sync** (preview version 1796677818-f05a). Everything below (sections 2–6d) is live.
- Earlier push today: 9:58 AM, commit 799346f (Dec 5–7 morning work).
- **How to push (verified twice today):** `src/styles.css` = the preview's first `<style>` block + the `calmlook` `<style>` block, concatenated. `src/legacy/helpingJane.js` = the repo header comment + the preview `<script>` body from `{\nconst TODAY`. Syntax check with `node -e "new Function(...)"`. Copy any new image/server files too. New CSS goes at the END of the `calmlook` block (before the script), marked with the date. New JS blocks go just before the init line `if(!S.onboarded){suStart(true,true)}…`. Watch for name clashes (e.g. `telOf` and the `.psafe` class already existed).
- **Lesson (Danna asked why the ride file was lost):** Dec 6's `api/ride-options.js` lived only in that session's temporary workspace waiting for "push it"; the workspace was cleared. From now on, save any new server file the same day (side branch or project) even before "push it".
- `api/ride-options.js` rebuilt today from the Dec 6 description. Tested with fake Google answers only.
- **Project doc `claude/ask-the-attorney.md`** — running list of legal questions (16).
- **To do:** repo `MASTER_CHECKLIST.md` is behind the project copy (missing Dec 5–6 items). Write the project copy over the repo file and commit. Also add the checklist items in section 7.
- Repo was still **public** at 9:42 PM. After Danna makes it private, check the next push deploys (section 1).
- **Test on real phones now that it's live:** 15-second safety clips on iPhone and Android (microphone permission; clip + Jane's voice dictation at the same time), and the 911 / 988 / Call Sarah buttons.

## 1. Security audit (no code change)
- Scanned every file in all 23 commits for common key patterns and long literals. **Nothing found.** Only `.env.example` (blank values) was ever committed. All env vars read only in `api/*.js`. `.gitignore` correct.
- Steps given: make the repo private; Vercel Deployment Protection (Vercel Authentication + **All Deployments**); Shareable Link for her brother (Hobby: one per account). Password Protection not on Hobby.
- **After going private:** if a push shows "Deployment Blocked", author commits as `123214122+DannaWhiting@users.noreply.github.com`.
- Open API routes are a cost risk until protection is on; suggested spend limits.

## 2. Tablet: stuck in sign-up / jumbled demo tools (live)
## 3. Setup "things I can do" boxes (live)

## 4. Sign-up polish (live)
- Screen 1 slower logo; screen 2 Danna's Jane story text with timed fades; screen 5 "First, let's get your account set up." + password (never saved on device); screen 9 vault PIN wording; level warning popup readable with Back; "in one click"; tour stops 3–5 wording (stop 4 now describes the weekly report).

## 5. Chatty Jane privacy redesign (decided with Danna, 11:32 AM–1:52 PM)
- Admins no longer read Mom's conversations; Jane summarizes; words kept only for safety moments. Doctor-visit recording unchanged.
- Wording rule: "Jane keeps these chats private unless [Mom] says something that Jane believes needs a follow-up." Don't tell customers venting is never quoted. Summaries must answer "what happened and what did Jane do".
- No mental-health checklist; behavior-based support choices instead.
- 1-800-252-5400 is Texas APS only; no national APS number. 988 nationwide. No APS button on Mom's screen.
- 15-second sound clips for Mom's phone (app open) and pucks later (Danna, 1:52 PM).

## 6. Support choices, family nudges, weekly report (block `Dec 7 (5)`, live)
- Setup screen 13 "How Jane supports [Mom] day to day" (`JS_OPTS`, `S.jSupport`, also in Settings); `jsPrompt()`; family connection nudges (Mom picks who; logged; once a day); self-harm words → warm reply + 988 + alert; Jane's weekly report replaces transcripts (`transcriptsWeekly`); `tFinish` saves only `S.jweek` summaries.

## 6b. Word-for-word leftovers removed (block `Dec 7 (6)`, live)
- Verbatim log gone (`S.audit` cleared); boundary moments use `bSum(tag)`; admin Ask Jane gets `jWeekLine()`; neutral check-in answers.

## 6c. 15-second safety sound clips + Safety moments (block `Dec 7 (7)`, live)
- `S.safeAudio` off/on (default off; Settings `sfxCard`; also in setup). Ring buffer only on Mom's own visible screen; `safetyMoment()` saves ≈10 s before + 5 s after as WAV in IndexedDB; merges within 10 s; 14-day auto-delete unless Kept; Safety moments card (Activity Log tab) with what Jane heard, clip, append-only follow-up notes. Demo stand-in clip when no mic. Verified with a fake mic.

## 6d. Safety round 2 (block `Dec 7 (8)`, live)
- **Help lines by kind** (`helpLines(kind)`, admins only): always 911 + Eldercare Locator 1-800-677-1116; self-harm → 988; someone hurt her / took her money → state APS (`momState()`); scam/money → National Elder Fraud Hotline 1-833-372-8311 (weekdays 10–6 ET).
- **APS numbers:** verified only (`APS_KNOWN`: TX 1-800-252-5400, WA 1-866-363-4276, MO 1-800-392-0210). Other states: justice.gov/elderjustice/support link + Settings box (`S.apsPhone`). **Checklist: verified 50-state APS table, rechecked yearly.**
- **Safety Backup Contact** (`S.safeBackup`; Settings → [Mom]'s screen → "Safety contacts & help lines"): text for every new safety moment, logged.
- **Someone hurt me / took my money** (`ABUSE_RX`, `MONEY_RX`, `abuseFromTalk`): Jane asks "Are you safe right now?"; alerts admins + backup; money words stay a calm boundary moment when a money protection is on file.
- **Mom's screen cards** (`pSafeCard`, `.pjsafe`): I'm safe / I'm not safe (→ family alert + Call 911); self-harm → Call or text 988 / Call Sarah / I'm okay. All taps in the Safety record.
- **Mom's chat privacy line**; **setup screen 13** sound-clip choice.

## 7. Still to do (not built)
- Privacy Policy / Terms wording (attorney first).
- Checklist: verified 50-state APS table; Supabase storage for safety clips (shared, encrypted, server-side 14-day purge); puck buffer; real AI summaries + deletion; abuse-alert routing rule (attorney); real texts to the backup contact (Twilio).

## Work log (Dec 7)
| Date | Start | End | Hours | Summary |
| --- | --- | --- | --- | --- |
| Dec 7, 2026 | 9:13 AM | 9:15 AM | 0.25 | Security check: no API keys ever saved in the code or its history; .gitignore correct; steps to make the GitHub repo private and lock the live site with a share link for family. |
| Dec 7, 2026 | 9:31 AM | 9:37 AM | 0.25 | Preview: clear "Demo: skip sign-up" button so a new device can get out of sign-up; tablets get the tidy fold-up Demo tools button instead of the squeezed bar. |
| Dec 7, 2026 | 9:51 AM | 9:59 AM | 0.25 | Setup "things I can do" boxes now fit their lists. Rebuilt the missing ride-services lookup file. Pushed everything waiting in the preview (Dec 5–7) to GitHub (commit 799346f); Vercel put it live. |
| Dec 7, 2026 | 10:28 AM | 10:34 AM | 0.25 | Preview: sign-up polish (slower logo and text fade-ins, "Helping Jane is all you need", "First, let's get your account set up" with a password, new vault PIN wording); level warning popup now readable on phone and computer with a Back button. |
| Dec 7, 2026 | 11:10 AM | 11:14 AM | 0.25 | Preview: new welcome text with Jane's story and slower fade-ins; "in one click" on the face sheet screen; tour wording for the hubs and Masterclasses. |
| Dec 7, 2026 | 11:32 AM | 12:54 PM | 1.25 | Planned the Chatty Jane privacy redesign with Danna (weekly summaries instead of transcripts, safety snippets, 988, state APS numbers, Gemini's plan compared, support choices instead of mental-health questions). |
| Dec 7, 2026 | 12:54 PM | 1:00 PM | 0.25 | Preview: new setup screen "How Jane supports Mom day to day" (also in Settings); family connection nudges sent to whoever Mom picks and logged; Jane's weekly report replaces the chat transcripts. |
| Dec 7, 2026 | 1:10 PM | 1:40 PM | 0.5 | Found the leftover places that still kept Mom's exact words; removed the word-for-word log; debit-card and car-keys moments, check-in answers and Ask Jane now use helpful summaries; tour line now describes the weekly report; started the "Ask the attorney" list. |
| Dec 7, 2026 | 1:50 PM | 1:58 PM | 0.25 | Preview: 15-second safety sound clips (off until turned on in Settings; only while Mom's screen is open; saves about 10 seconds before and 5 after a safety moment; deletes after 14 days unless kept) and a new Safety moments list with what Jane heard, the clip, and follow-up notes. |
| Dec 7, 2026 | 3:05 PM | 3:12 PM | 0.25 | Preview: "Who to call" help lines on each safety moment (911, 988, state Adult Protective Services, Elder Fraud Hotline, Eldercare Locator); Safety Backup Contact; Mom's screen asks "Are you safe right now?" (with Call 911) or shows a 988 card; Jane notices "someone hit me" or "took my money"; sound-clip choice added to setup; Mom's chat privacy line. |
| Dec 7, 2026 | 9:41 PM | 9:44 PM | 0.25 | Pushed all of today's afternoon work to GitHub (commit 732573c); Vercel put it live. |
