# Helping Jane — Handoff Notes

**Last updated:** December 21, 2026, 6:05 PM (Central time)
**Read `START_HERE.md` first** (standing instructions: keep every note in both GitHub and the claude.ai project, updated every session).
**Repository:** `DannaWhiting/HelpingJanebeta`, branch `main` (auto-deploys to Vercel: https://helping-jane-vite.vercel.app)
**Owner:** Danna Whiting (non-technical; keep explanations simple; the app must be easy to use at 2 AM)
**Master to-do list:** `MASTER_CHECKLIST.md` (launch target Feb 1, 2027)
**Hours log:** `WORK_LOG.md` (and `WORK_LOG.csv` for Excel) — every session since Nov 28, 2026
**Detailed session notes:** `docs/notes/` — every handoff note from Nov 30 to Dec 21 (`handoff-notes-*.md`) and `ask-the-attorney.md` (legal questions for the attorney)

**Keeping these files current (every session):** add the session's row to `WORK_LOG.md` and `WORK_LOG.csv`; add new work and next steps here; tick or add items in `MASTER_CHECKLIST.md`; add legal questions to `docs/notes/ask-the-attorney.md`. Commit them with the code. The same files are also kept in the claude.ai project "Helping Jane" (`claude/…`), so update both.

---

## 1. How the work is done

1. Make a change in the code.
2. Test it (headless Chrome at phone width 390px and desktop 1400px).
3. Update the claude.ai **preview artifact** (a single-file copy of the app) so Danna can try it.
4. Danna tests and says **"push it"**.
5. Commit and push to `main`; Vercel builds and puts it live in about a minute.

**Before every push:** copy `src/legacy/helpingJane.js` to a `.mjs` file and run `node --check` on it. Vercel builds the file as an ES module, which rejects two functions with the same name; the preview runs it as a classic script and silently lets the second one win. (A duplicate `cueCard` broke a Vercel build on Dec 17.)

**Danna's standing rules**
- Keep existing screens and styling unless asked.
- Never send people out of the app to look something up; Jane looks it up and shows results inside the app.
- No pretend booking or fake confirmations.
- Pink only for Jane; red only for urgent.
- Jane is always "she". Parent pronouns follow the settings (Mom/Dad/name) via `swapNames()` / `genderSwap()`.
- Assessment and advice text: start suggestions with "Consider…", no she/her for the parent, and presume the parent lives alone with no helper.
- Each session: update the handoff notes and give a work-log row (Date, Start, End, Hours, Summary).

---

## 2. Architecture (current)

| Piece | What it is |
|---|---|
| Vite + React shell | `index.html`, `src/main.jsx`, `src/App.jsx` start the app engine once. |
| App engine | `src/legacy/helpingJane.js` (~2 MB vanilla JS, one big block starting `{\nconst TODAY…`). Every screen, pop-up and hub. |
| Styles | `src/styles.css`. |
| Server functions | `api/*.js` on Vercel (Jane AI, voice, speech-to-text, places search, contact form, orders/shop stubs, ops login). |

**Engine patterns**
- `S` = saved state (localStorage key `hj-state`), `M` = memory-only state.
- `A` = click actions (`data-a` / `data-v`), `F` = form submits (`data-f`), `C` = change handlers (`data-c`).
- `MODALS[name]()` returns pop-up HTML; `open(name)` shows it. `SCREENS[key]` renders pages. `HUBS` / `HUBS2` = top tabs and their sub-tabs (`A.sub`). `NEED[screen]` = plan gating.
- `render()` redraws everything. `notice()` writes to the activity log; `toast()` shows a short message.
- Code added since Dec 17 lives in one block inserted just before `document.addEventListener('click',e=>{const el=e.target.closest('[data-a]')`, starting with the comment `/* ---------- WHOLE HOME ASSESSMENT (Dec 17)`. It mostly **wraps** existing functions (`{const _x=fn; fn=(...a)=>…}`). Wrappers around things defined later in the file (hub code, `SCREENS.famchat`, `F.crthread`, etc.) are set inside `setTimeout(…,0)`.
- The app date is pinned to **Nov 25, 2026** (`TODAY`) for the demo until Supabase.

**AI**
- Live site: `/api/jane` (Anthropic). Preview: the artifact's built-in Claude sample capability.
- Jane tools include `find_place` (Google Places via `/api/places-search`, mock places when no key), `flag_for_family`, and others.

---

## 3. Database & services status

- **No database yet.** All data is sample data in the browser (`localStorage`). Supabase (accounts, roles, shared family data, row-level security, encrypted files) is Phase 2 in `MASTER_CHECKLIST.md` and unlocks almost everything else.
- **Texts/calls (Twilio), fax, email (Resend), push notifications, WebRTC video:** not connected; screens are built with demo behavior.
- **Environment variables in use** (set in Vercel only): `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `ANTHROPIC_MODEL_QUICK`, `OPENAI_API_KEY`, `OPENAI_TTS_MODEL`, `OPENAI_TTS_VOICE`, `OPENAI_TTS_INSTRUCTIONS`, `OPENAI_TTS_RATE`, `OPENAI_STT_MODEL`, `GOOGLE_MAPS_API_KEY`, `OPENFDA_API_KEY`, `OPS_ACCESS_CODE`, `OPS_SESSION_SECRET`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`, `AMAZON_ASSOCIATE_TAG`, `ORDER_PARTNER`, `ORDER_API_KEY`, `CENTRAL_EFAX_NUMBER`, `INTAKE_EMAIL_DOMAIN`.
- **No new environment variables were added Dec 17–21.** `api/places-search.js` now accepts `phone=1` to return phone numbers (Google field `places.nationalPhoneNumber`, billed at a higher Places tier). Only the fire-department lookup uses it.

---

## 4. What was built Dec 17–21, 2026 (all live)

**Dec 17**
- **Aging at Home: Whole Home Assessment** (pop-up `whome`, state `S.wha`, rooms `WH_ROOMS`): pick rooms; each room has Why it matters → Free fixes → Things to consider adding (cost, who does it, how to pay with Medicare/FSA/tax chips) → Pros & next steps (Jane's List). Disclaimer with "I understand and agree" on every open (`whTermsView`). Mom's home plan, Ways to pay less (Taxing.com → `https://sotaxing.com`), printable checklists (`#whprintroot`). Laundry room, CO alarms, wall/ceiling and electrical checks, water-room GFCI.
- **Jane home-safety reminders on Mom's screen** (`WH_CUES`, `S.cues`, `S.cueLog`, `pCueCard`).
- **Assessments & Inspections** top tab (screen `assess`); fall-risk audit moved there with PT/OT "Therapy that can help" (`ptHelpCard`).
- **Mom's village, 4 circles** (`VILLAGE`, `ringOf`, `PTIERS`, sign-up screen `circle`, `DEMO_VILLAGE`), "Other family" group.
- **Caregiver Support:** "We see you" (`cgHeart`), "?" help (`rchwhy`), journal download (`A.jdl`).
- **Ask a neighbor to check on Mom** (`nearby`, `nbcheck`, `nbJane`).
- **Family Hub message levels** (`MSG_LV`, `lvPicker`, `lvOf`, `optOut`), Do Not Disturb help (`dndBox`, `janeVcf`, placeholder `JANE_NUM`), text mode (`lv.sms`), holiday nudge (`holNudge`).
- **Jane's List call-to-book** (`bookpro` pop-up, demo numbers `DIR_PH`).

**Dec 21**
- Hospital family thread: Jane answers family questions from shared updates (`crisisNotesFacts`) and finds places near the hospital.
- Parent screen: Jane always answers (`parentLLM` 25 s timeout + fallback by flag type); Ask Jane keeps a hidden note of tool results (`entry.tnote`).
- Layout fixes: medication reconciliation table, past-visit key times.
- **Safety check heads-up:** Mom's screen shows "Sarah would like to check on you with video", a 10-second countdown, **Okay** / **Not right now**. If Mom declines, the caregiver sees it (Call Mom / Try again in 5 minutes / Open anyway for emergencies) and it goes in the activity log. State `M.dropIn` (not `M.drop`, which belongs to the clinic drop-box link).
- **Mom's "I need a ride"** questions shown as an overlay on Mom's screen (`.pridov`). The ride button appears only at ability level 2–3 (`rideOK`).
- **ER "Tell Jane" pop-up** shows the last family texts and has a text box (`erjFamBox`, `F.erjfam` → `F.crthread`); "See the texts with the family" scrolls to the thread.
- **Record a Doctor Visit** is a tab under Health & Meds.
- **Import contacts** in Family Hub → People & invites: phone contact picker (Android Chrome), .vcf or .csv import (`parseCsvContacts`), search, select all, choose circle, "Send each one a Family Hub invite".
- **Jane is always "she":** `janeShe()` protects Jane's pronouns before `genderSwap()` changes the parent's pronouns (stops at the first mention of the parent in the sentence).
- **Free fire-safety programs** in the assessment: the "Free programs" chip opens a panel (local fire department: free alarms, home visits, extinguisher training; Red Cross Sound the Alarm 1-800-RED-CROSS; bed-shaker alarms), a "Find Mom's fire department" lookup with Call buttons, and a what-to-say script with Copy.

---

## 4b. In the preview, waiting for "push it" (Dec 21, 6:00 PM)
- **"Who should Jane ask?"** on Ask for Help with Mom (first step of Danna's redesign): Jane suggests 3–4 people who fit the request as tap-to-pick chips (church → faith community and church friends; visit → neighbors and close friends; doctor/appointment → family and close friends who drive; errand → neighbors, then family; respite → family and paid aides; typed requests guessed from their words). "Ask all 4" picks them all. The full list by circle is hidden behind "Show everyone (N)". People who opted out of favors and doctors' offices are never suggested. Code: `jsugKind`, `jsugPeople`, `jsugInner`, `jsugRefresh`, wrapped `helpPeople` / `A.hkind` / `A.ptog`, actions `A.jsugp`, `A.jsugall`, `A.jsugtog`; CSS `.jsugbox`, `.jsugc`. Preview version 1797897702-ffc5. **Code saved on branch `preview-pending` (commit 4927880), not on `main`.** On "push it": merge that branch into `main`, run the `node --check` test, push, delete the branch.

## 5. Exact next steps

1. **Danna to test on the live site:** Jane's pronouns when caring for Dad; the fire-extinguisher "Free programs" panel; the safety-check heads-up; the ride pop-up; ER family texts; contacts import.
2. **Ask for Help with Mom redesign** (Danna, Dec 21: "very busy and somewhat confusing"). Step 3 ("Who should Jane ask?") is built in the preview; Danna will decide on the other steps after trying it. Proposal: one simple question at the top ("What do you need?") with big choices, Jane writes the request, a short "Who to ask" step with suggested people, and all explanations (village, levels, neighbor check) moved behind small "?" buttons or a collapsed "How this works" line. Keep every feature; show one step at a time.
3. **"Both parents' calendar"** tab shows in the preview always (demo) and on the live site only when the family has two parent accounts. No change needed unless Danna wants it hidden in the demo.
4. Start **Phase 2 (Supabase)** per `MASTER_CHECKLIST.md`: accounts and roles, move `S` data to Postgres with row-level security, unpin the demo date, strip sample data.
5. Founder decisions still open: final domain, Jane text number type, fax number (see checklist section 0).
