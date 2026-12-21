# Helping Jane — handoff notes (updated Dec 3, 2026, 11:58 PM)

*(Original project doc `claude/handoff-notes.md`, covering Nov 28 – Dec 4. Its work log is now in `WORK_LOG.md` at the repository root.)*

## Where things live
- **GitHub repo:** DannaWhiting/HelpingJanebeta (GitHub says the repo moved from `helpingjanebeta`; same repo, new capitalization) (branch `main`). Last push: commit **a8ae9cd** (Dec 3, 8:26 PM) — everything in "Built Dec 3" rounds 1–13 is pushed and live (Vercel deployment succeeded). Rounds 14–15 (wall calendar, new Home, Calendar / Activity Log tabs) are preview only, waiting for "push it".
- **Live site:** https://helping-jane-vite.vercel.app (Vercel auto-deploys every push to `main`).
- **Preview artifact (test here first):** https://claude.ai/artifact/3jEW2kSd3SeaAGy2BSEoVo (slug 1617d5ed-390c-4207-8c69-d86bb7467d16). index.html holds styles.css + helpingJane.js inline.
  - Dec 3: the preview was **rebuilt from the repo files** (styles.css + helpingJane.js dropped into the existing index.html shell) and republished whole with publish_files. The old dead `rwView` copies are gone. Easiest way to publish from now on: rebuild the same way (take the preview's index.html, replace the `<style>` body with styles.css and the `<script>` body with helpingJane.js starting at `{\nconst TODAY`), then publish_files index.html.
- **Main code:** `src/legacy/helpingJane.js` (whole app engine, vanilla JS) and `src/styles.css`. Vite project; `vercel.json` rewrites everything except `/api/` to index.html.
- **API routes (Vercel):**
  - `api/jane.js` (Anthropic), `api/tts.js` (OpenAI voice), `api/places-search.js` (Google Places), `api/intake-config.js` (eFax/intake settings).
  - `api/med-info.js`: Caregiver Cheat Sheet. Looks up the openFDA drug label, asks Claude for 3 plain-English lines. Uses ANTHROPIC_API_KEY; OPENFDA_API_KEY optional.
  - `api/ops-login.js` + `api/ops-session.js`: owner sign-in for `/ops` (signed 12-hour cookie).
- **Product brief:** Claude Docs doc 52cb6422-98e5-47ab-8da1-c3b866810639.
- **Danna's launch plan:** "Master App Launch Checklist & Security Blueprint v2" (launch Feb 1, 2027; Supabase, Twilio, Phaxio/Sinch, Resend, Stripe being set up with Gemini).
- **Developer list (Claude Docs, made Dec 3 because Gemini lost the old one):** https://claude.ai/artifact/FYvQdsftL1haBvBvZPdatV — everything still to build, grouped by dependency (next up, Supabase, Twilio, fax/email, phone app with true "Hey Jane", other services, legal/launch, open decisions). Keep it updated when items ship.
- **MASTER_CHECKLIST.md (in the repo's main folder, v3 as of Dec 3, commit c984193):** the merged launch checklist (decisions, Phases 1–5). Danna's main tracking list; tick items there as they ship, alongside the developer list. **A copy lives in this project as `claude/MASTER_CHECKLIST.md`** (Danna works here, not on GitHub): whenever the checklist changes, update the repo file AND project_write the same file to the project copy so they never drift.
- **Work log report (Claude Docs):** https://claude.ai/artifact/LbmSd249GdWTNrJ29uEANe — dates of pushes and preview versions.

## How we work
1. Danna asks → Claude changes code, tests in headless Chrome (phone and computer size), publishes to the **preview artifact**.
2. Danna tests in the preview.
3. Danna says **"push it"** → Claude commits and pushes to `main`; Vercel goes live.
- Rules: keep existing screens/styling unless asked; go one change at a time and confirm before big restructures (Danna prefers slower, smaller rounds). Danna is non-technical; keep it simple and usable at 2 AM. Never ask for API keys in chat; keys live only in Vercel environment variables. Never commit .env files.
- Commit trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` plus the session line.
- **Every session: update the Work log** (`WORK_LOG.md`).

## Vercel settings to add (Settings → Environment Variables)
- `OPS_ACCESS_CODE` — long private code; owners unlock `/ops` at `/api/ops-login`.
- `OPS_SESSION_SECRET` — any long random text (signs the owner cookie).
- `OPENFDA_API_KEY` — optional; only raises openFDA rate limits.
- Already documented: ANTHROPIC_API_KEY, OPENAI_API_KEY, GOOGLE_MAPS_API_KEY, CENTRAL_EFAX_NUMBER, INTAKE_EMAIL_DOMAIN.
- Planned: `TEST_TOOLS=on` to show a future "Send a test fax" button (hide by turning it off at launch; no code change).

## Design
- Warm white / light grey-blue background. Top tiles dark blue #1d4ed8. Normal buttons teal #0f766e. Crisis/ER red. Going home: teal banner. Step-down: coral-pink #f9a8b4. Light pink panels #fdf2f8 (Recharge hub, med reconciliation header/left column).
- Urgent cards (med reconciliation, PCP follow-up): `rgb(254 242 242/.8)` background, 2px #dc2626 border, red URGENT badge, solid red buttons.
- **"Jane, help!" alert (Dec 3):** bright yellow #ffe500 box, 4px red border, three compact red #dc2626 buttons on one line (Call Mom · View Mom's Room · Call 911), big solid black "All safe" button (`.btn.jhsafe`). No face sheet button. Parent side "I Need Help" and "Yes, Alert My Family" are #dc2626.
- **Face sheet buttons live only** under Medical (ER/face sheet screen and hospital flow) and in the ER visit popup ("Get the face sheet"). Removed from the help alert, room check, Call 911 window and the red-flag guide.
- "Live Safety Drop-In" is now called **View Mom's Room · Instant Safety Check** (Dad's when caring for Dad). Legal Terms/Privacy text still says "Live Safety Drop-In"; update in the next legal revision if wanted.
- Home priority tags: Urgent red, High orange, Medium yellow, Low grey.
- Second nav row (Dec 3): Masterclasses & Guides + Settings & Reports (yellow), **Caregiver Support Hub (sage green #CFE8D5)**, All tools. **Chatty Jane button removed from the top**; it now lives in Settings & Reports (badge on Settings shows chats to review).
- Diet tags on Send food: orange (#ea580c chips on #fff7ed box).
- **Only Jane buttons are pink #ec78b9.** Logo never changed.

## Built Dec 3 (live as of 0e9ff25)
- **"Jane, help!" admin alert:** new **Call Mom · (number)** button (first in the list), yellow background, red buttons, bigger black "All safe · resolve alert". Same Call / red / black buttons in the Live Safety Drop-In window. Calling logs "Sarah called Mom from the alert" in the activity log. Mom's phone is saved in Settings → Mom's profile ("Mom's phone"); demo default (555) 201-3388 (`S.parentPh`). If no number, the button sends you to that field.
- **PCP follow-up card:** button now says **Add Appointment Details**. The window shows "Already on the calendar?" with Mom's doctor appointments in the next 30 days: **This is it** (marks it as the follow-up, card goes away), **Change**, **Delete**. Or add a new visit below.
- **Calendar:** tapping any appointment now has **Change date or details** (title, date, time, where, who's taking Mom) and **Delete** (asks "Delete this appointment?" first; Keep it / Yes, delete it). Deleting the follow-up visit brings the PCP card back. Changes and deletes go to the activity log.
- **Send Mom food:** orange **diet tag bar** at the top (auto-picked from her conditions: Low Sodium — Heart Health, Diabetic Friendly, Soft / Easy to Chew; editable as checkboxes in Delivery notes). Tags also show on the order-finish window and the phone script, and are added to the copied door notes. **Meal benefit banner** ("Just left the hospital? Check if Mom's plan covers 2 weeks of free meals."), teal and prominent during the 30 days after discharge. "Check her plan" opens a call script for Member Services, Eldercare Locator 1-800-677-1116 for Meals on Wheels, and buttons: covered (adds meal delivery to the calendar) / not covered / hide.
- **Chatty Jane:** removed from the top bar; now a tab in Settings & Reports ("Chatty Jane · Mom's Chats") with all transcripts, plus a "Read the chats" card on Settings → Mom's screen. Tour step updated. Nothing removed.

## Built Dec 3, round 2 (live as of 0e9ff25)
- Settings: unread number now also on the "Chatty Jane · Mom's Chats" tab.
- Help alert: Call Mom / View Mom's Room / Call 911 fit on one line (phone too); face sheet button removed.
- View Mom's Room window: **Hear the room** (on by default) + **Talk to Mom** toggles, status on the video, End check. Demo only; real audio/video needs the Jane tablet + a video service (add to Supabase/Twilio list).
- ER popup ("Tell Jane"): small mic inside the text box; **Mute Jane** (replies shown as text only; `S.erjMute`); **Get the face sheet** left of the pink **Tell Jane**; known-hospital chips removed; whole conversation shown below in a scrolling box; "False alarm? Cancel the ER alert" / "The crisis is over" link; "See the texts with the family" link during a visit.
- **False alarm fix:** "false alarm", "Mom's okay", "the crisis is over", "never mind", etc. now get a clarifying question (yellow box). Before any texts: Yes cancels the ER alert, nothing is sent. During a visit: Yes texts the family "false alarm, Mom is okay" and closes the visit (saved in Past visits). Closing the popup with X now waits 10 minutes before asking again (it used to pop back in 20 seconds).
- **Hospital confirm:** when the caregiver names a hospital, Jane looks it up (live: `/api/places-search` Google Places near Mom's address; preview/no key: 5 test hospitals incl. two St. Mary's) and asks "Is this the right one?" with name + address + miles from Mom. Pick one → family text includes the address. "None of these" asks for the street/town and looks again; "Text the family now without the address" skips.
- Bug fixed: any "St. ___" hospital was being matched to St. Luke's. Bug fixed: Settings → Safe background helpers switches were opening the ER visit instead of toggling.
- Where family texts live: during a visit, Medical/ER screen timeline (and "See the texts with the family" in the popup); after, Past hospital & ER visits → "Texts with the family"; every text also lands in the Activity log.
- **Asked, not built (waiting on Danna):** tracking the caregiver's phone location so Jane can tell which hospital they went to. See open decisions.

## Built Dec 3, round 3 (live as of 0e9ff25)
- **ER button no longer texts automatically.** After Jane knows what happened + which hospital (and the address is confirmed), she asks: "Do you want me to start a text thread with Michael, David… so they know what's going on? Every update you give me, I'll send to them for you." **Yes, start the family thread** / **Not yet, just keep notes for me**. With it off (`S.hstay.famOn=false`), updates are saved as notes only (`h.held`), and **Start the family thread** appears in the ER window and the family thread card.
- **Text one person:** "text Michael…", "send Michael a text (message) saying…", "tell David that…", "let David know…", "text the family…" send your words to just that person (or everyone) right away and show "Sent to Michael: …". "Text Michael" alone → "What should I tell Michael?". Works before and during a hospital visit; shows in the family thread as "Sarah → Michael (via Jane)". Checked before the hospital-news sorter (that sorter had no "text this person" option, which is why Jane ignored Danna's request).
- **Family text thread:** "To" picker (Everyone / each person) and a mic button for voice texting (fills the box; tap Send).
- **Jane tracks the stage:** until arrival, the prompt is "Are you at St. Mary's yet?" with a **We're here** button (also detects "we're here", "we just arrived", "in triage"…), which logs the arrival and tells the family if the thread is on. After the first time, the prompt is short: "I'm listening. What's new?" The big hospital-page button reads "Tell Jane what's happening" until arrival.

## Built Dec 3, round 4 (live as of 0e9ff25)
- **Jane never texts a hospital update on her own anymore.** `crisisUpdate` saves the note (care team, room, diagnosis) and builds a draft (`famDraft`) with only the family news: it drops names-for-Jane ("the doctor's name is…" → used as "Dr. Smith is…"), questions, tasks and reminders (ride home?, fax, pharmacy, remind me, ask the nurse…). The draft shows as an editable box: **Send to the family** / **Don't send** (`draftBox()`), in the Tell Jane window and in the going-home (discharge) popup. Also still shows as "Ready to send" on the hospital page. Danna's real case: her discharge note was auto-texted, including things meant only for Jane.
- "We're here" now offers to tell the family instead of sending.
- Family-thread question now says "I'll write up your updates for them and check with you before I send anything."
- Fix: words like "Tell" / "Ask" were being saved as people's names on the care team.

## Built Dec 3, round 5 (live as of 0e9ff25)
- Jane now finds a texting command anywhere in a sentence (`findDirect`), not only at the start, and handles the rest separately. Danna's case: answering the family-thread question with "Yes, and send a separate text to Michael asking him to bring her glasses to the hospital" was lost (Jane re-ran the hospital lookup). Now: starts the thread, then sends Michael "Can you bring Mom's glasses to the hospital?" (`dtTidy` turns "asking him to…" / "to…" into a question and "her glasses" into "Mom's glasses").
- Typing Yes / No (or "not yet") answers the family-thread question; anything else gets a short reminder to tap Yes or Not yet.
- Typing to choose a hospital works ("the one on Lincoln" picks it).
- "She fell" (and other clear events: chest pain, fainted, can't breathe…) counts as "what happened"; Jane no longer asks again.
- 6:10 PM: ER popup layout: black mic button to the LEFT of the text box, pink Tell Jane INSIDE the box (bottom right), Get the face sheet under the box. Fix: "tell Michael nevermind on the glasses." (ending with a period) wasn't seen as a text, so "nevermind" triggered the "crisis over?" question. Texting commands now win over the stand-down check.

## Built Dec 3, round 6 — ER window now runs on the AI (live as of 0e9ff25)
- **Danna's direction (6:15 PM): stop adding keyword patches; let the AI understand natural English with the full conversation.** Every message in the ER "Tell Jane" window now goes first to `erjBrain()`: one AI call (`CAP.sample` → Claude in the preview, `/api/jane` on the live site, default tier, 20 s timeout) with the current stage (`erjStage`: starting / picking hospital / family-thread question / en route / arrived / admitted / discharge, pending draft, thread on/off), the family first names, and the last 16 lines of the conversation. It returns JSON (texts to people, family_update draft, false_alarm, answers to Jane's pending question, hospital name/what happened, arrived, people, room, dx, admitted, discharge, home_now, help_request, answer, reply). `erjBrainRun()` carries it out: sends texts (`directSend`), starts/declines the thread, picks the hospital, asks the false-alarm question, drafts family updates (never sends), etc.
- The old keyword rules (findDirect, STAND_RX, YES/NO, famDraft…) now run **only if the AI can't be reached** (no signal, timeout), so the app still works at 2 AM offline.
- Testing note: the AI can't run in Claude's test browser, so the wiring was tested with canned AI answers; real understanding must be tested in the preview (real Claude).
- **Every Jane-sent family update now starts "Update on Mom per Sarah:"** (`famLabel()` inside `famSend` and on drafts). "Sarah needs a hand…" favor requests keep their wording. One-person texts show as "Sarah → Michael (via Jane)" in the thread.
- **We're here** button is bright yellow (#ffe500, black text).

## Built Dec 3, round 7 (live as of 0e9ff25)
- **Jane can hand over documents.** The ER brain prompt now lists Mom's documents (face sheet; Medicare number / insurance / member ID from the face sheet; every vault item with uploaded / not uploaded) and the buttons Jane may show (`JANE_BTNS`: face_open/qr/email/print/fax, **card_ins**, **card_id**, doc_poa, doc_dnr, **vault_open**). She must show buttons instead of advice like "keep them together". Danna's case: she asked twice for Mom's ID and Medicare card and got only advice.
- New **card viewer** (`docCardView`, modal `doccard`): Mom's Medicare & insurance card (name, Medicare number, insurance, member ID, date of birth, big readable rows for the front desk) or ID (name, DOB, address). Missing numbers show "Not saved yet · add it" (opens the face sheet editor) — never sample numbers. If the vault has the card photos/ID copy: "Show the card photos (QR or secure link)" + "Open the vault".
- **30-minute family check-in** (`famNudgeCheck`, every minute): during an ER or admitted stay with the family thread on, if Sarah hasn't told Jane anything or texted the family in 30 minutes, a popup asks "Your family is likely worried. Any updates to share?" with **Tell Jane an update** / **Text them: "No news yet, still waiting"** / **Nothing to share yet** (asks again in 30 min). Waits if another window is open. Preview demo link in the family thread: "Demo: 30 minutes with no update". Real version needs push notifications/Twilio when the app is closed (Supabase list item 7).

## Built Dec 3, round 8 (live as of 0e9ff25)
- **Decision (Danna, 6:36 PM): leave Jane's rewording as is.** No "keep facts word for word" rule; she liked that Jane cleaned up a wonky message. Revisit only if Jane ever changes a medicine, dose, number or name.
- **"I just want to make sure I got this right"** (Danna's design): when Jane writes a one-person/everyone text that contains an exact detail (medicine or dose, room number, phone number, time, address, test result), the AI fills `check` with the reason. Jane shows (and says, if voice is on): "I just want to make sure I got this right, since it has Mom's medicine dose in it. Here's the text to Michael: '…' Look good? I'll send it in 30 seconds." Editable box, live countdown (`CONFIRM_SECS=30`), **Send now / Change it / Cancel**; tapping or typing in the box pauses it. No answer → sends anyway. Texts without such details still send instantly.
- **Automatic "no updates yet" text, signed "from Jane"** (`famAutoQuiet`): if Sarah doesn't answer the 30-minute check-in within 15 minutes → "Update on Mom from Jane: No new updates yet. Sarah may be busy with Mom or have her phone off. I've asked Sarah to share news as soon as she can." If Sarah told Jane her phone had to go off (AI `phone_off`), after 30 quiet minutes Jane sends right away, without the popup: "…Sarah had to turn off her phone. I'll pass along news as soon as Sarah shares it." "Per Sarah" = Sarah said it; "from Jane" = Jane wrote it on her own. Pronoun from `S.youRel` (Daughter → her). Demo link in the popup: "Demo: 15 minutes pass".

## Built Dec 3, round 9 — remote mode (live as of 615ac4b)
- Danna's real case: Mom went to the ER while Danna was out of town; brothers unavailable; no way to get the discharge packet; Mom unreliable with photos. Danna's mom used her **phone** (not a tablet).
- **"Where are you right now?"** at the start of the ER window, with buttons **I'm with Mom / I'm on my way to her / I can't get there** (Danna's wording fix: "with Mom" alone would make an ambulance-follower say no). The AI also infers it (`caregiver_location`). Stored as `S.hstay.me` = with / enroute / remote. **We're here** sets `with`.
- The family's first alert now says "Sarah is on the way" / "Sarah can't be there right now" / "Sarah is with her".
- **Nurse page on Mom's phone** (`nurseText`, `nurseView`, modal `nursepage`): when Sarah is on the way or remote, Jane texts Mom's phone ("Eleanor, please show this to your nurse: [secure link]") — no app or password. The page: yellow "Eleanor, please hand this phone to your nurse." → "For the nurse": who Mom is (legal name, DOB), Sarah is her primary caregiver and is out of town / on the way; **Call Sarah now** (POA phone); **fax the discharge papers here** (vault eFax + family code); paperwork buttons: face sheet, HIPAA release, medical POA (vault share); HIPAA line. Real sending needs Twilio; real link needs Supabase.
- **Remote checklist** (`remoteBox`, on the hospital page and in the ER window when remote): call the nurses' station (**What to say** script with HIPAA mention, fax number, family code, Sarah's phone; call button if the hospital phone is known), ask them to fax the papers, Mom's phone has the nurse page (See it / Text it again), how Mom gets home, pharmacy + follow-up visit; HIPAA-on-file line; "I'm on my way after all".
- **Vault reminder**: if no HIPAA release, an orange note explains it's the document that helps most days (a medical POA usually only applies when Mom can't decide); if on file, a small "update it so it names the right people" line.
- Later (with Phaxio/Twilio): Jane faxes a records request + HIPAA release to the hospital's records office herself, and texts Sarah when the discharge papers land in the vault.

## Built Dec 3, round 10 (live as of 615ac4b)
- **Favors only go on the calendar when they're for a later day or a set appointment.** `crisisAsk(text,title,date,cal)`: the ER brain returns `help_calendar` (true for "she needs a ride to her PCP tomorrow", false for "bring me coffee" / "can someone give Mom a ride home"); offline fallback = calendar only if the date is after today. The going-home "drive Mom home today" ask stays off the calendar. Jane only says "It's on the calendar" when it really is, including in the family member's "Thank you, Michael!" reply.

## Built Dec 3, round 11 (live as of a8ae9cd)
- **Doctor & nurse recordings.** Danna's case: she recorded a doctor, tapped Save, and couldn't find it (it was saved as one line deep in "Instructions & updates", and she stayed on Home). Now: button says **Record the doctor or nurse**; after Save, the app opens the hospital page and scrolls to a new **Doctor & nurse recordings** card (under the family thread and timeline), newest highlighted in pink for 8 seconds. Each recording: who + date/time + recorded by, **Takeaways** (if she tapped "Pull out the takeaways", kept with headings/line breaks via `recPlain`), **Their exact words** (expandable), **Send this / the takeaways to family**. Record button also inside the card. Timeline shows "Recorded: ER doctor" with the first lines. Recordings no longer repeat in "Instructions & updates". Past visits show them under "Doctor & nurse recordings". Code: `recCard(h,past)`, `recPlain`, `M.recNew`; CSS `.crrecs`.

## Built Dec 3, round 12 (live as of a8ae9cd)
- **Recordings keep the sound ("Listen again").** Danna's test: ER noise turned "we're getting her dressed" into "we're getting our drafts". She chose option 2 of 4 (keep the audio; other options offered, not built: stronger server-side transcription via OpenAI key on the live site, Jane flagging nonsense words with "Did they say…?", on-screen tips). While recording, a `MediaRecorder` saves the sound alongside the live words; each Start/Keep recording = one clip (`r.clips` → `note.clips` [{id,secs}]). Clips are stored **on this device only** in IndexedDB `hj-audio` / store `clips` (`audPut/audGet`), shown as players by `audPlayers()` and filled in by `audHydrate()` (MutationObserver; fixes Chrome's webm "Infinity" duration). Players appear in the record window after Stop ("Sound saved. If the words look wrong later, you can listen again.") and in each recording on the hospital page and in Past visits. If the words engine stops or fails but the sound is recording, Jane keeps saving the sound ("Saving the sound… (words can't be written down right now)"); dictation restarts itself up to 5 times. Browsers with no speech-to-text still save the sound. If the sound can't be saved, a note says the words still save. Closing the window stops recording. Saving with sound but no words is allowed.
- Needs later: Supabase secure storage for the clips so the whole family can play them on any device (today: only the phone/browser that recorded).

## Built Dec 3, round 13 (live as of a8ae9cd)
- **Venting stays private in the ER window.** Danna's case: "My brother is such a lazy jerk… Can he at least give her a ride home?!" Jane rightly texted only the ride request, but the whole rant landed word for word in "Instructions & updates" (shared with other admins). Now the ER brain returns `venting` and `log_note` (one neutral, factual line for the shared log, e.g. "Sarah asked the family for a ride home for Mom."). If venting: the raw words go only to the caregiver's **private journal** (`rtJournal`, PIN-locked, same as Ask Jane venting); the ER conversation log shows "(Private: kept only in Sarah's journal.) + the neutral line"; the shared note, timeline and activity log use only the neutral line (`crisisUpdate` `p.logNote`). Real requests in the message still go out.
- **"Sent to family" now tells the truth.** Bug: `crisisUpdate` stamped every note "Sent to family" even when nothing (or only part) was sent. Now a note is marked only when something really went out, with the exact text: "Texted the family 7:17 PM" + "What the family got: '…'" (`n.sentText`, `sentTag`, `sentWhat`; set by the help request, the approved draft via `h.pendNote`, and "Send this update to family"). Old preview notes lose their wrong badge.
- **Jane finds places inside the app.** Danna's case: asked about food, Jane told her to search a maps app (sends her out of the app). Now the ER brain returns `find_place`; Jane searches near the hospital (`erjFindPlace` → `placesSearch`, Google Places on the live site, test places in the preview) and shows the place cards (name, distance, open now) right in the ER window, saying which closest one is open. Prompt rule: never tell the caregiver to search another app. The cards' map button still opens Maps for turn-by-turn directions.
- Rule for future work (Danna): **never send people out of the app** to look something up; Jane does the lookup and shows results inside the app.

## Built Dec 3, rounds 14–15 and the late-night sign-up work
Wall-calendar look; Home redesign with Urgent / As soon as you can boxes; Calendar / Activity Log tabs; Apple-Calendar look on light sage; connect the admin's own calendar (demo); demo "Allow" screen; "Visit over?" close-out; Family Chat (GroupMe-style) with groups, people and Jane in the chat; Chatty Jane review stamps; door-to-door plan rides; insurance card → plan lookup (demo); Uber/Lyft senior-account tips; "New customer sign-up (demo)"; the full new customer sign-up flow from Danna's script (Dec 3, 11:39 PM – Dec 4, 12:20 AM); color rules (pink only for Jane, red only for urgent). Full detail of each is in the project doc `claude/handoff-notes.md` in claude.ai (Helping Jane project).

## Built Dec 1 (live as of c1ca4dc)
**Medication reconciliation** (Home red URGENT card → "Medication reconciliation after the hospital"): 3 columns (add new medications with label/discharge photo reading; Mom's combined list with Start/Stop/Keep; questions Jane spotted: duplicates, same class, allergy, interactions, discharge stop lines). Save locked until every question is answered and every stopped bottle is ticked out of the pill organizer.
**Home:** color-coded priorities; red URGENT medication card; post-discharge PCP visit card; "Waiting on" card.
**Medications page:** Caregiver Cheat Sheet per medicine (openFDA + Claude); Print / Share Med Cheat Sheet.
**Ask Jane Chief of Staff routing:** follow-ups → calendar + reminder + Waiting on; call logs → Activity log; venting → private journal only (self-harm language → 988); mixed messages split.
**Caregiver Support Hub:** private journal (PIN), self-care & respite reminders, Jane's List "Support for you".
**Hospital:** "Record the doctor" with consent reminder, live transcript and takeaways.
**Tracking & ops:** `care_transition_metrics` (local until Supabase); `/ops` Founder & Developer Ops Dashboard with de-identified payer report.

## Supabase to-do list (build once Supabase is added)
1. Use the real date (app is pinned to Nov 25, 2026 for the demo).
2. Sign-in and roles: admins, family, visiting CNA, care navigator; invites. Mark the Primary Admin.
3. Move all data from browser storage into the database (shared live copy for the family).
4. Row-level security: journal readable only by its author; CNA/navigator limited; Mom's screen separate. **Encrypt journal entries** and tie the journal PIN reset to the Primary Admin's account password/email.
5. Secure file storage for vault documents, discharge photos, label photos, faxes, and doctor/nurse recording sound clips (today in IndexedDB on one device).
6. Fax and email intake (`/api/inbound-fax`, `/api/inbound-discharge`): route by family code, unmatched → "Needs Matching", file to vault + Prescriptions & Orders, start the urgent med check; write `care_transition_metrics` rows; feed the ops intake counts. Add the `TEST_TOOLS` test-fax button.
7. Real reminders: Twilio texts / push / scheduled jobs for follow-ups, Waiting on, 48-hour med check, PCP visit, 2-hour home-safe check, break reminders, missed check-ins. Real family texts (famSend only logs today). Rescheduled/deleted calendar events must move/cancel their real reminders.
8. Med reconciliation history (who answered what, when); server-side label reading.
9. Jane's List: real listings and saved reviews.
10. Live calendar subscription link.
11. Chatty Jane transcripts, audit log and monthly reports from saved data.
12. `/ops`: replace the access-code check with the `platform_admins` table; live aggregates across families.
13. Safeguards: backups, export/delete my data, ask Supabase about a HIPAA BAA; Supabase keys only in Vercel.
14. Remove demo content (sample Mom, listings, orders, demo phone (555) 201-3388).

## Open decisions (as of Dec 3)
- Caregiver location tracking during an ER trip (opt-in, only while an ER alert is open, only for the person who started it). Web app can only track while the app is open; background tracking needs the phone app.
- Text number for "JANE": toll-free ending in JANE vs 6-letter short code.
- Final domain (with her brother) — needed before Twilio/Resend/eFax setup.
