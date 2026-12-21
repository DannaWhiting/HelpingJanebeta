# Helping Jane: handoff notes, Dec 4, 2026 (adds to handoff-notes.md)

## Status
- **Last push: commit 5a47c6f (Dec 4, 7:35 PM)** on DannaWhiting/HelpingJanebeta, main. Everything is live on https://helping-jane-vite.vercel.app. Nothing waiting in the preview.
- Pushes on Dec 4: 5e38471 (6:46 PM, big push: new look, sign-up, calendar, Family Chat, phone/ER fixes), 8f73230 (demo tools on the beta site), c669abb (voice-to-text via OpenAI), 992487e (Ask Jane check-in, spoken replies, requests inside venting), 1d03cb8 (mic tap-to-finish, big ER mic on phones, speaker buttons, See Mom's screen), 5a47c6f (Family Circle for Jane, Call buttons, mic error messages).
- Preview artifact version at last push: 1796434553-1650. Restore point before the redesign: preview version 1796418934-7ea2.
- How the repo is built from the preview: `src/styles.css` = the preview's first `<style>` block + the `<style id="calmlook">` block appended (later CSS was appended to both); `src/legacy/helpingJane.js` = the old header comment + the preview `<script>` body (starts at `{\nconst TODAY`). Images in `public/`: logo-house.png, hj-mark.png, hj-word.png, hj-tag.png.

## Jane's voice (don't ask Danna again)
- Jane's voice is **Marin** (OpenAI). Set in Vercel with `OPENAI_TTS_VOICE`, using `OPENAI_API_KEY`.
- The preview (claude.ai) can't reach the key; on Danna's iPhone the preview uses the phone's built-in voice. Test voice on the live site only.
- Ask Jane replies are now spoken too (they weren't before), and every Jane reply has a pink speaker button to replay it.

## Voice input (live site)
- New `api/stt.js`: the phone records (MediaRecorder), OpenAI transcribes (`OPENAI_STT_MODEL`, default gpt-4o-transcribe, falls back to whisper-1). Works with background noise. Used for Ask Jane and the ER window; doctor recordings still use live browser words.
- Stops after ~2 s of quiet, on a tap (tap always sends), or after 8 s if the phone blocks the sound meter. Error toasts say why.
- **Still open:** Danna reports the app's mic button doesn't capture her on iPhone (she uses the keyboard mic instead). Next step: get the error message she sees after 5a47c6f and fix from there.

## Built Dec 4 (all live)
- **Lake House look** (`html[data-look=calm]`): background #486369, hubs #A9D6C2, current hub cream #F3DEAF, quick actions #8CC4C1, panels #FBF2DE, cards #E1ECDC, buttons sage #CFE3D4, small buttons peach #F9CBB9, primary forest #2E6B5A, ER red #C73B3B only for emergencies, Jane pink #EFA2AF with text #4A1626. No white, light blue, light pink or purple. Phone Dark Mode ignored.
- Quick actions on every page: Respite, **Safety check** (was Video), Ride, Food, Update. Phone bottom bar: Home, Calendar, Ask Jane, Health, Family, More.
- **Demo tools show on the beta site** (`IS_PREVIEW()` also true on *.vercel.app). Must be removed at launch.
- **Sign-up (19 screens)**: animated intro (logo fades, "HELPING Jane" and tagline write on, Next at 14 s), welcome (bigger house, no name), features (fades 2/4/6/8 s), about you, verify phone + email, permissions, gather list, vault + PIN, loved one, needs, level, face sheet intro, face sheet, team, calendar, terms with **care-authority certification popup** ("permission, or the legal authority through a court-appointed guardianship or other court order"; saved with date/time, shown in Settings), done.
- Face sheet sign-up: DNR → upload signed DNR/POLST; without it the face sheet says the form is NOT on file and staff will start CPR (`codeLabel()`). Decisions default Yes; No = court guardian/order with upload (treated as Yes until uploaded). Emergency contact can be anyone. Upload buttons labeled "Take photo" / "Upload file". Insurance choices reworded (Medicare via a company like UnitedHealthcare first; MBI optional for it; "I'm not sure").
- PIN boxes are text boxes with dots (`data-pin`) so iPhone doesn't offer "Use Strong Password".
- ER Jane: stuck reply fixed; capabilities load one by one; lowercase hospital names; speaks then listens; big mic + text box right under Jane's question on phones.
- **Ask Jane:** "check in with Mom" (AI tool `check_in_with_parent`; offline fallback): pink card on Mom's screen with Good day / Okay / Not so good / Talk to Jane; her answer comes back to the admin and the Activity log ("Not so good" flags the family). "Did Mom respond?" answered from `S.janeCheck`. "See Mom's screen" opens Side by side.
- Ask Jane knows the **Family Circle** (names, who they are, phones): texts a neighbor/friend via `send_family_update`, gives numbers with a Call button (`show_call_button`). Tool limit in `api/jane.js` raised to 32.
- Venting + a request in one message: vent → private journal, request → AI. "I totally hate him" counts as venting.
- If the AI fails, the backup answer says so and why; the preview retries once on "invalid_request".
- Phone layout checked on every page, all pop-ups and all sign-up screens.

## Still to do
- Mic button on iPhone (see above).
- Update MASTER_CHECKLIST: sign-up encryption claim must be made true with Supabase; role enforcement needs sign-in; phone/email verification needs Twilio/Resend; care-authority certification stored server-side with the Terms record; remove beta demo tools (vercel.app) at launch.
- Offered, not decided: a third "decisions" choice for an active medical POA (doctor says Mom can't decide right now), pending elder-law review.

## Work log (Dec 4)
| Date | Start | End | Hours | Summary |
| --- | --- | --- | --- | --- |
| Dec 4, 2026 | (see chat) | 7:36 PM | (see chat) | New Lake House look and sign-up rebuild; phone fixes on every page and pop-up; ER Jane fixes; care-authority certification; animated intro; face sheet legal wording; pushed live, demo tools on beta, OpenAI voice-to-text, Ask Jane check-in with Mom, spoken replies, Family Circle texting and Call buttons. |
