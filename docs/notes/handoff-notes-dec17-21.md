# Helping Jane: handoff notes, Dec 17–21, 2026 (adds to handoff-notes-dec16.md)

*(Project doc `claude/handoff-notes-dec17.md`. Its work log is in `WORK_LOG.md` at the repository root.)*

## Dec 21, round 7 (LIVE as of 654edaa)
- 7-day post-hospital doctor visit, clinic refusal report, backup care, Founder ops refusal report. Full details and the script wording: `HANDOFF_NOTES.md` section 4c.

## PUSHED Dec 21, 5:39 PM: commit 33b37a1 (Vercel succeeded). Round 5 + full backup is LIVE.
- Repo has `HANDOFF_NOTES.md` (what was built, architecture, database status, next steps) and `MASTER_CHECKLIST.md` updated with Dec 17–21 work + new action items. No new environment variables.
- **Round 5:** Jane is always "she" (`janeShe()` wraps `genderSwap`, protects Jane's pronouns up to the first mention of the parent in the sentence). Assessment "Free programs" chip is now a button that opens a panel (`whFreeView`): local fire department (free alarms, home visits, extinguisher training, non-emergency number), Red Cross Sound the Alarm 1-800-RED-CROSS, bed-shaker alarms, "Find Mom's fire department" (`placesSearch` with `phone:1`; `api/places-search.js` returns `phone` only when asked, since that Google field costs more), What to say + Copy (`A.whfreecopy`). Drop-in state renamed `M.dropIn` (`M.drop` belongs to the clinic drop-box link).
- Answered Danna: "Both parents' calendar" shows in the preview always (demo) and live only with two parent accounts. Ask for Help redesign proposal given; not built.

## PUSHED Dec 21, 5:02 PM: commit 5554524 (Vercel succeeded). Round 4 is LIVE.
- **View Mom's Room heads-up.** Safety check no longer opens the camera right away. Mom's screen shows "Sarah would like to check on you with video" with a 10-second countdown, a big **Okay** and **Not right now** (Jane says it aloud too). Caregiver sees the countdown plus "Open now (emergency)". No answer in 10 s → room opens; activity log notes it. "Not right now" → caregiver sees "Mom tapped Not right now at 4:54 PM" with Call Mom / Try again in 5 minutes / Open anyway (emergency only); activity log + toast. Code: `M.dropIn`, `dropStart`, `dropTick`, `dropAsk` (overlay added inside `phone()`), `A.dropmomok/dropmomno/dropnow/dropagain/dropretry`; reset when the pop-up closes. Preview has "Demo: answer as Mom" links. Real version needs the push to Mom's tablet (developer list).
- **"I need a ride" on Mom's screen**: the where / somewhere else / when questions now pop up over Mom's screen (`.pridov`), so they can't scroll away and the typing box is right there. The ride button only shows on Mom's screen at ability level 2 or 3 (`rideOK`).
- **ER "Tell Jane" pop-up shows the family texts** (`erjFamBox`): last 5 messages, "N new" badge, a "Text the family…" box that posts into the hospital family thread (`F.erjfam` → `F.crthread`, so Jane still answers there), Hide/Show, and "Open the full family chat". "See the texts with the family" now scrolls straight to the family thread card and flashes it.
- **Record a Doctor Visit** is its own tab under Health & Meds (second tab, after Mom's Medications).
- **Import contacts for Family Hub invites.** People & invites has "Import from my contacts" (phone contact picker where the phone allows; otherwise import a .vcf or .csv file, with steps for Google Contacts and iPhone/iCloud export). Import list: search names, Select all / Clear (lists over 15 start unticked), choose circle (2–4) and group, and "Send each one a Family Hub invite" (ticked). People with no phone number are added but need a number before the invite. Code: `parseCsvContacts`, `C.cfile`, `C.cimpq`, `A.cimpall`, wrapped `MODALS.cimport`/`F.cimport`.

## PUSHED Dec 21, 3:37 PM: commit 359c813 (Vercel succeeded).
### Dec 21, round 2
Danna + her brother demo'd together (caring for Dad). Fixes:
- **Med reconciliation "Compare the lists" table** ran off the card (table 1019px in an 848px box). Now `table.recon` fixed layout with column widths, wrapping badges, flat "Sorted" checkboxes; phones unchanged (stacked).
- **Past hospital & ER visits → Key times**: date/time ran into the label. `.pastlist li` first column 11.5em, time can wrap.
- **Parent screen: Jane went silent** ("my … son just took my debit card", "I need water"): the AI sometimes only calls `flag_for_family` and writes no words, or never answers. `parentLLM` now has a 25-second timeout and, if no words come back, a reply by what she flagged: request → "Of course, Dad. I've let Todd know right away."; concern → "I'm so sorry… I've let your family know…"; boundary → calm family-protection line; else the offline reply. `MONEY_RX` now also catches wallet, purse, checkbook and (debit/credit/bank) card(s).
- **Ask Jane "corrected" a true answer**: tool results weren't kept in the conversation history. `janeLLM` now saves a hidden note of what each tool returned (`entry.tnote`) and includes it in later turns; rules: trust earlier lookups, never take back an answer just because it isn't in APP DATA. Ideas (gifts, activities, recipes) come from Jane's own knowledge; never say "I can't search the web" for those.

### Dec 21, round 1
- In the hospital family thread, family questions used fixed keyword answers (`crisisReply`) and the caregiver's own thread form (`F.crthread`) never called Jane.
- Fixes: (1) hospital-thread family messages now go to Jane's AI (`janeChatGroup`) with the visit facts and every update the caregiver shared (`crisisNotesFacts` added to `chatFacts`); prompt: answer the actual question, report only what the caregiver said, say plainly when there's no more news, never guess about health. (2) Caregiver messages in the hospital thread that mention Jane now go to Jane. (3) Jane can look up a place from the chat (`find_place`: coffee, food, pharmacy) near the hospital (or home) and answers only the caregiver.

## PUSHED Dec 17, 5:30 PM: commit 12f5439 (Vercel succeeded). Rounds 12–14 LIVE.
- **Round 14:** Fall-Risk & Home Safety Audit → "Therapy that can help" (`ptHelpCard`): PT evaluation for shuffling, PT/OT strength for weak arms, how it's paid (Medicare Part B 80% after deductible with a doctor's order; Medigap the 20%; Medicare Advantage copays; Medicaid varies), free classes (A Matter of Balance, Tai Chi). Buttons: Add to Mom's doctor questions (`A.ptqs`, `PT_QS`), Find therapy help on Jane's List. **Jane's List booking is honest**: "Call to book a visit" → `bookpro` pop-up with Call (demo numbers `DIR_PH`), What to say script, "I booked it · add to calendar". `A.bookgo` replaced (set with setTimeout).
- **Round 13:** disclaimer shows every time the assessment opens (`M.whTermsOk` resets on `A.whopen`); each agreement updates `S.wha.agreed` (who + when).
- **Round 12:** "Consider…" wording everywhere in the assessment (`.whcons` label); rolling carts only for steady walkers, never for balance; detergent within arm's reach. Rule: start suggestions with "Consider…", no she/her, assume Mom lives alone.

## PUSHED Dec 17, 5:06 PM: commits 6bf2e27 + fa9ca69. Rounds 1–11 LIVE.
- First push (6bf2e27) **failed on Vercel**: a new `function cueCard` clashed with the existing discharge `cueCard(g)` (a module build rejects duplicate names; the preview runs as a classic script and silently let the new one override). Renamed to `janeCueCard` (fa9ca69). **Before every push, run `node --check` on a copy of helpingJane.js saved as .mjs.**

### Round 1: Whole Home Assessment
- Built from Danna's Pages file "Aging at Home: Room-by-Room Walkthrough & Checklist" (all rooms, all product rows, the 3 funding steps).
- Pop-up `whome`, state `S.wha {rooms:{id:{sel,h,it,vis,done,st}}, cur:{v,r}}`. Home: why the home matters, pick rooms, status per room, tiles Ways to pay less / Mom's home plan / Print. Each room: Why it matters → Free fixes → Add or swap (cost, who does it, how to pay chips, Have it · Need it · Not needed) → Pros & next steps (Jane's List, "Ask the doctor first" for Rx/LMN items). Ways to pay less (Eldercare Locator, copy what to say, `addDocQs`). Mom's home plan (every "Need it" item, one combined Letter of Medical Necessity request).
- Jane's List links go to Help → Find a Professional (`pros` / `care`) with a "Back to the assessment" bar (`M.whBack`).
- Printing via `#whprintroot` / `body.printwh` with ☐ Have/Need/No boxes and notes lines.

### Round 2
- No she/her anywhere in the assessment. Room pages: All rooms · Mom's plan · Print; "Come back to it later" (`A.whlater`). Kitchen: ovens, cuts, fire extinguisher/blanket, auto shut-off toaster oven, cut-resistant glove, rocker knife, first-aid kit.

### Round 3
- Title "Aging at Home: Whole Home Assessment"; presume Mom lives alone. Kitchen: eating, drinking & medicines; easy-open first-aid box; water bottle; meal delivery. **Jane's home-safety reminders** (`WH_CUES`: oven 8 PM, water, meals, sit-then-stand, phone, weekly fridge check) turned on per habit, on the assessment home, or in Settings → Mom's screen; state `S.cues`, `S.cueLog`; Mom's screen pink card `pCueCard()`, spoken, Yes / Not yet (re-asks, family notice).

### Round 4
- Taxing.com recommendation box (`WH_TAXING`, `whTaxing()`); fire extinguisher + training, free programs chip (`whp-free`); nothing daily needs a helper (grocery delivery, pharmacy pill packs, PT home exercise plan).

### Round 5
- Taxing.com → https://sotaxing.com. Smoke & CO alarms (10-year sealed battery). New Laundry & cleaning supplies room. Every room checks walls/ceiling items and cords/outlets; water rooms add electrical-near-water and GFCI items (`WH_WATER`).

### Round 6
- Library tab "Assessments & Inspections" (`libAssess()`); fall audit moved there with link cards elsewhere (`assessLink()`, `A.assessgo`). Disclaimer before the assessment (`whTermsView`), wording in ask-the-attorney #19–20.

### Round 7
- Top tab Masterclasses & Guides · Assessments & Inspections (screen `assess`). Caregiver Support & Recharge only from the Caregiver Support Hub. **Mom's village, 4 circles** (`VILLAGE`, `villageWhy()`), sign-up screen `circle`, "?" and "Who can I ask?" on Ask for help (`village` pop-up).

### Round 8
- 4 circles everywhere (`ringOf`, `PTIERS`, `ptierOf`, circle drop-down `C.ring`), new group "Other family", demo village restored (`DEMO_VILLAGE`, `S.villageV`).

### Round 9
- "We see you." box (`cgHeart()`), "?" on Recharge cards (`rchQ`, `rchwhy`, `RCH_WHY`). **Ask a neighbor to check on Mom** (`nearby()`, `nbcheck`, `nbJane()`, `F.nbsend`; "Lives nearby" checkbox `r.near`); Jane offers it in the help alert and missed check-in.

### Round 10
- Invitees choose message levels Urgent / Need a favor / Social (`lvPicker`, `MSG_LV`, chips `lvChips`); saved as `lv` (F.hubj wrapper set with setTimeout). How the invite link works (web page, no app, phone code).

### Round 11
- Journal download (`A.jdl`, `jText()`). Opt-outs honored (`lvOf`, `optOut`, `tilePicker({lv})`, `crisisFam()`, `nearby()`). Do Not Disturb help (`dndBox`, `janeVcf`, placeholder `JANE_NUM` (555) 010-5263; decision: one dedicated number that texts and calls). Text mode (`lv.sms`, `A.hubsms`). Holiday nudge (`holNudge`, `holidayNext`, `S.holSeen`, preview `S.holDemo`).

## Dec 21, 9:20 PM round (LIVE since 9:22 PM, commit bd8ff86; preview version 1797909743-95ad matches)
- **9:20 PM round (pep talk, Danna's wording):** the backup plan opens on the "okay" path with a pep talk at the top that changes at each step ("This Is Frustrating, Sarah. You're doing everything right, so let's not lose momentum…"). The "something new or worse" and "This is an emergency" buttons sit right under it (this replaces the "How is Mom right now?" question). Pharmacist by name: `S.face.pharmWho`, asked at sign-up (optional) and in step 1; the call button and script use it. "Or go see them" shows the pharmacy address and what to bring. From 8 PM to 9 AM it says the pharmacy may be closed and offers "Find a pharmacy open now" (sample places until the Google Maps key is added). Jane doesn't know the pharmacy's real hours.
