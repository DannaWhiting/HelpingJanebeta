# Helping Jane — Handoff Notes

**Last updated:** December 21, 2026, 9:24 PM (Central time)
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

**Vercel limit: at most 12 files in `api/`.** The free (Hobby) plan rejects a 13th function, and the whole build fails. On Dec 21 `api/npi.js` was the 13th. The doctor lookup now lives in `lib/npi.js` and is called through `/api/places-search?doctor=1`. `api/` is at 12 now: put new server code in `lib/` and share an existing function, or upgrade the Vercel plan. **Before every push, count the files in `api/`, and check the Vercel status of `preview-pending`** (it had been failing since 8:22 PM).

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

## 4b. Live since Dec 21, 7:50 PM
- **"Who should Jane ask?"** on Ask for Help with Mom (first step of Danna's redesign): Jane suggests 3–4 people who fit the request as tap-to-pick chips (church → faith community and church friends; visit → neighbors and close friends; doctor/appointment → family and close friends who drive; errand → neighbors, then family; respite → family and paid aides; typed requests guessed from their words). "Ask all 4" picks them all. The full list by circle is hidden behind "Show everyone (N)". People who opted out of favors and doctors' offices are never suggested. Code: `jsugKind`, `jsugPeople`, `jsugInner`, `jsugRefresh`, wrapped `helpPeople` / `A.hkind` / `A.ptog`, actions `A.jsugp`, `A.jsugall`, `A.jsugtog`; CSS `.jsugbox`, `.jsugc`. Preview version 1797897702-ffc5. Pushed live Dec 21, 7:50 PM (merged from branch `preview-pending`; the branch stays on GitHub with nothing new on it).

## 4c. Live since Dec 21, 8:09 PM (commit 654edaa)
- **7-day doctor visit after the hospital** (Danna's feature spec). To Do item "Schedule 7-Day Post-Hospital Doctor Visit (Due by …)" always first on Home, starting when a discharge is logged, discharge papers are added, or the parent comes home. It replaces the old "Book Mom's follow-up visit" item. It clears only when an appointment is confirmed or a refusal is submitted. Neon green when `S.isPilot` (demo switch at the bottom of the 7-day screen).
- **Screens:** `appt7` (Call Doctor's Office, script, refusal button, confirm appointment), `refuse7` (one-screen report: 4 reasons, voice note + text, auto-filled doctor/NPI/clinic, insurance, hospital, call date/time), `backup7` (nurse line, what to say, urgent care near the parent, add a backup visit, 911 line).
- **Records:** `S.pcpAudit` (append-only, `event_type='pcp_7day_access_failure'`), plus `pcp_7day_access_failure` on the care-transition episode. A backup visit never counts as meeting the 7-day doctor-visit benchmark.
- **Founder ops → 7-day refusals:** grouped by insurance plan, then clinic; Export CSV and Print / save PDF. Leaves out family names, notes, recordings, member IDs, exact dates and full ZIPs. Sample data uses made-up plan names.
- **Database file ready, not applied:** `supabase/migrations/20261221_pcp_access_audit.sql` (table no one can edit or delete, indexes, export view). Tested on a local Postgres. Needs a family-membership check once accounts exist.
- **Code:** block "Dec 21 round 7", all names start `a7`. The script text is `a7Script()`.
- **Script wording (8:03 PM follow-up):** changes with the plan type. Medicare Advantage: "Her Medicare plan has to make sure she can be seen within 7 business days for this" (42 CFR 422.112: the PLAN must keep primary care waits within 7 business days for non-urgent care that needs attention; counted from the request, and it doesn't mention discharge). Traditional Medicare: "needs to be seen within 7 days, and Medicare covers it" (Transitional Care Management). Medicaid/unknown: no Medicare claim. Danna pushed it live and will send wording changes later.
- **Demo button** on Home (preview/beta only): "Demo: Mom was just discharged" (`A.a7just`) resets the stay, uses a sample Medicare Advantage plan and opens the just-home pop-up, which now has a "Call Dr. … for the 7-day visit" button.
- **Limits:** reports stay on the caregiver's device until Supabase; nothing is sent to plans or CMS. Printing is blocked inside the preview (works on the live site). Real urgent care results need the Google Maps key.

## 4d. LIVE since Dec 21, 9:22 PM (commit bd8ff86; built and tested in preview from 8:18 PM)
- Removed "Medicare holds her plan to that 7-day standard, and I'll need to let the plan know…" from the pushback script (Danna).
- **Record or Take Notes During the Call** is now on the calling screen (`a7RecBox`, `a7Note`), and stays on the refusal report. One shared note, saved as `pcp.draft`; goes into the refusal record, or into `pcp.callNote` when an appointment is confirmed.
- **Limit:** a web app can't hear a call made on the same phone. The screen explains the choices (speaker + computer/tablet, the phone's own recorder, or notes). True one-tap call recording needs Twilio: place the call through Jane's number with a recorded notice, and save the recording to the report.

- **8:24 PM round:** "Log Refusal & Open Backup Care" looked dead when no reason was tapped (it only scrolled up to a small note). Now a pop-up (`a7miss`) asks for the missing reason, doctor name or clinic address, then finishes. Reason is required; the rest can be left blank.
- Report now stores doctor first name, last name, clinic address and NPI; same in the CSV, PDF and SQL file. **NPI lookup:** new `lib/npi.js` (through `/api/places-search?doctor=1`) asks Medicare's free public NPI Registry (no key). Jane shows matches and the caregiver taps the right one; changing the name clears the NPI. The demo family gets a sample match. Not tested against the real registry yet: test on the live site.
- Backup care is on the report screen too ("How to get backup care", with a skip link), and `backup7` is now 3 numbered steps: nurse line, urgent care, calendar.

- **8:30 PM round, sharing and notices:** the caregiver must tap Yes or No to share each report (`share_consent`, wording version `A7_CONSENT`), and can stop later (`S.pcpShareOff`). Founder ops shows ONLY shared reports: doctor, clinic, plan, reason, state, month, days after discharge. Never name, birthday, member ID, hospital, notes, recordings.
- **Founder ops → 7-day refusals → Notices to clinics and health plans:** monthly or quarterly, minimum reports (default 3, protects families in small counts), "show me first" or "send automatically" (saved in `S.a7nt`). Letters written by `a7Letter()`; Print, Copy, "I sent this". Plan letters don't name clinics below the minimum. **Automatic sending is NOT built:** needs Supabase (all families' reports), Resend or fax, a scheduled job, and a contact address for each plan and clinic.
- Doctor lookup now runs when the calling screen opens and fills NPI and address by itself when the match is clear (same phone, or one match with first and last name), with "Not the right doctor" to undo.
- SQL file adds the sharing permission, a "stop sharing" table, a notices log, and an export view limited to shared reports. Tested locally.

- **8:37 PM round (replaces parts of the notes above):** Danna wants this quick and easy. The refusal screen is now "What Did the Clinic Say?": check all that apply (`reasons` list, 8 choices), folded "Add a note or recording", folded "Jane filled in the rest", and one **Save** button that always goes straight to backup care. The pop-up (`a7miss`) and the backup-care section on this screen are gone. Nothing is required.
- **Sharing permission REMOVED** from the caregiver screen (Danna will decide the process). Every report is private, so the owner's 7-day refusals and Notices pages show sample data only.
- Jane completes a partial face sheet ("Dr. Patel", "200 Health Way") from the doctor registry, then Google Places, and saves it back. Sign-up now asks for the doctor's first and last name and the full address.

- **8:45 PM round, insurance card reader:** `cardRead()` sends the card photo to Jane's AI at sign-up, from the setup list, or from the new "Add Mom's 24/7 nurse line" To Do (`a7card` pop-up). Reads plan, plan type, member ID, group, Medicare number, Member Services and nurse line; never overwrites typed answers; shows "Does it match?". Saved in `S.cardInfo`, then the face sheet (`nurseP`, `insPh`). Backup care has no form anymore: nurse line if known, else Member Services, else urgent care first. The nurse line To Do is skipped for Traditional Medicare and Medigap.
- **Urgent care complaint:** "We're going to urgent care" (or adding an urgent care visit) saves `S.ucEvents`, and for Medicare Advantage or Medicaid plans Jane writes a grievance (`a7Griev()`, screen `planmsg7`) and adds a To Do. The caregiver calls and reads it, copies or prints it, then taps "I told them" (30-day reminder). **Not sent automatically:** needs email or fax. This is the family's own complaint to their own plan, so it doesn't depend on the sharing permission.
- Tested with made-up AI answers. Still to test: a real card photo.

- **8:55 PM round, backup care rebuilt (`backup7`):** first question "How Is Mom Right Now?" (`pcp.how`). Okay: call back for the nurse or office manager → telehealth → urgent care as the last choice, by the day before the deadline (`a7GoBy`; adds a calendar reminder, and "Get Mom seen by…" stays on the To Do list). New or worse: nurse line now → urgent care today. Emergency: Call 911 + face sheet. 911 signs show on every path.
- **Urgent care guide:** what it can and can't do, cost by plan type (copays read from the insurance card when printed), and "Show the front desk" (`a7desk`: ID, insurance, allergies, conditions, medicines, discharge summary). Discharge papers aren't needed if Jane has them. If the medicine list hasn't been checked since the hospital, it says to bring every bottle.
- **Order when she's okay (Danna's catch, 9:00 PM):** medicines box first while the 48-hour medicine check is still open (call the pharmacist, or compare the lists with Jane) → nurse manager → telehealth → CVS MinuteClinic → urgent care. "What is this visit for?" explains the visit. MinuteClinic is left out when something is new or worse, because urgent care can do more tests. No MinuteClinic page confirms it offers post-hospital visits, so the script says to ask first. **Walgreens Virtual Healthcare is left out on purpose:** it doesn't take Medicare (checked Dec 21, 2026).
- **Complaint page:** calling is the main path, mail or fax second, not regular email; "reference number" explained and saved.

- **9:08 PM round (replaces the order above):** Danna spotted that urgent care contradicted itself, since it doesn't replace the follow-up visit. **She's okay:** medicines → nurse manager (first opening, cancellation list, call back) → health plan finds a visit, in person or telehealth (Traditional Medicare: hospital case manager) → CVS MinuteClinic → "Still nothing? Take the first opening, even if it's later." No urgent care. **New or worse:** nurse line → urgent care today, for the new problem. The complaint letter is written only when a clinic refusal was saved first.

- **9:16 PM round (current design, replaces the earlier orders):** Calling screen: if it's still no, don't hang up, ask for the nurse or office manager; voicemail script (`a7Vm()`). Refusal screen also asks "Did you reach the nurse or office manager?" (`manager_contact`). **She's okay = 4 steps, one open at a time:** (1) pharmacist right away, with Poison Help 1-800-222-1222; (2) give the office a day (`a7StartWait()` skips weekends and big holidays, 9 AM to 4 PM, reminder + "Did they call back?" at the top of Home when time is up; if the deadline is a day away it says to call the plan now too); (3) health plan, or hospital for Traditional Medicare, then "Did the health plan help?" (found a visit / will call back / no / couldn't get through, plus a reference number); (4) get her seen now: MinuteClinic, or switch to "new or worse" for urgent care. "Someone calls back later? Take that visit too."
- **9:20 PM round (pep talk, Danna's wording):** the backup plan opens on the "okay" path with a pep talk at the top that changes at each step ("This Is Frustrating, Sarah. You're doing everything right, so let's not lose momentum…"). The "something new or worse" and "This is an emergency" buttons sit right under it (this replaces the "How is Mom right now?" question). Pharmacist by name: `S.face.pharmWho`, asked at sign-up (optional) and in step 1; the call button and script use it. "Or go see them" shows the pharmacy address and what to bring. From 8 PM to 9 AM it says the pharmacy may be closed and offers "Find a pharmacy open now" (sample places until the Google Maps key is added). Jane doesn't know the pharmacy's real hours.
- "Get Mom a visit with Dr. …" now stays on the To Do list until a visit with the doctor's office is confirmed, even if a backup visit is set.
- **Follow-up log:** `S.accessLog` (append-only: manager_contact, manager_callback, health_plan_help, hospital_help). Owner page has a "Did the health plan's phone line help?" table, and it's in the plan letters and CSV. Sample data only until the sharing decision. SQL table `pcp_access_followup` added.

## 5. Exact next steps

0. **7-day visit is live.** Danna may send wording changes (edit `a7Script()`); check voice notes and Print / save PDF on the live site.

1. **Danna to test on the live site:** Jane's pronouns when caring for Dad; the fire-extinguisher "Free programs" panel; the safety-check heads-up; the ride pop-up; ER family texts; contacts import.
2. **Ask for Help with Mom redesign** (Danna, Dec 21: "very busy and somewhat confusing"). Step 3 ("Who should Jane ask?") is live; Danna will decide on the other steps after trying it. Proposal: one simple question at the top ("What do you need?") with big choices, Jane writes the request, a short "Who to ask" step with suggested people, and all explanations (village, levels, neighbor check) moved behind small "?" buttons or a collapsed "How this works" line. Keep every feature; show one step at a time.
3. **"Both parents' calendar"** tab shows in the preview always (demo) and on the live site only when the family has two parent accounts. No change needed unless Danna wants it hidden in the demo.
4. Start **Phase 2 (Supabase)** per `MASTER_CHECKLIST.md`: accounts and roles, move `S` data to Postgres with row-level security, unpin the demo date, strip sample data.
5. Founder decisions still open: final domain, Jane text number type, fax number (see checklist section 0).
