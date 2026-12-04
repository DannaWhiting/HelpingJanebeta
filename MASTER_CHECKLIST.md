# Helping Jane — Merged Master Launch Checklist

Target launch: **February 1, 2027** · Repo: DannaWhiting/HelpingJanebeta · Pricing/Stripe set aside for final review

Tick items off by changing `[ ]` to `[x]`. Last updated Dec 3, 2026.

## 0. Open Founder Decisions (decide first — unblocks Twilio, Resend & Fax)

| Done | Decision | Impact & action needed |
| --- | --- | --- |
| [ ] | Final domain name | Confirm with your brother; required before configuring Twilio SMS, Resend email, and inbound/outbound fax numbers. |
| [ ] | JANE text number type | Choose between a toll-free number ending in JANE vs. a 6-letter short code (blocks Twilio setup). |
| [ ] | Hands-free ER window mic | Decide whether to build continuous auto-reopen mic now (say "stop listening" or close the window to end). |
| [ ] | Opt-in ER trip location check | Decide whether to build (only for the person who triggered the alert, only while the app is open, so Jane can confirm hospital arrival). |
| [x] | Keep facts word-for-word in texts? | Decided Dec 3: No (revisit only if Jane ever alters a medicine, dose, number, or name). |

## Phase 1: Immediate App Fixes (no new services needed)

Engine: `src/legacy/helpingJane.js` · Styles: `src/styles.css`

| Done | Task | Details |
| --- | --- | --- |
| [x] | GitHub & Vercel live pipeline | DannaWhiting/HelpingJanebeta connected to Vercel with automatic live deploys. |
| [x] | Push preview changes live | Teal Fax button, Remote Mode ("Where are you right now?", nurse page, remote checklist), right-now favors kept off the calendar. Pushed Dec 3 (commit 615ac4b). |
| [ ] | Two-parent support | Add Dad's phone in Settings, add a "Call Dad" button on the help alert when caring for both parents, and fix Mom-only wording/pronouns across nurse page, card viewer, and texts. |
| [ ] | Vault & workflow upgrades | Add pre-filled, signed records-request form ready to fax; add patient-portal question line; make reminders open straight to camera; add extra vault document types. |
| [ ] | Family Circle codes | Switch Family Code and intake token from per-device to per Family Circle. |
| [ ] | Approved ER features | If approved above, wire up hands-free ER mic and opt-in ER trip location check. |

## Phase 2: Supabase — Accounts, Shared Family Data & Security

| Done | Task | Details |
| --- | --- | --- |
| [ ] | Real date & demo strip-out | Unpin demo clock (Nov 25, 2026) to use the real live date; remove all sample content (Eleanor/sample Mom, demo listings, orders, demo phone numbers, and 5 test hospitals). |
| [ ] | Sign-in & 4-tier roles | Admins (mark Primary Admin with master lock control), Family Helpers, Visiting CNA, Care Navigator, and invite links. |
| [ ] | Cloud sync & row-level security | Move data from localStorage to Postgres; lock journal entries so only the author can read them (PIN resets tied to Primary Admin); restrict CNA/Care Navigator access; isolate Mom's screen. |
| [ ] | Encrypted storage & expiring links | Store vault docs, Medical POAs, discharge/label photos, and faxes securely; generate real expiring links for 10-Second ER Face Sheet and Nurse Page (auto-expire after 4 hrs, 3 views, or visit end). |
| [ ] | Clinical & care data | Med reconciliation history; server-side OpenFDA drug label reading (fixing CORS + planning gpt-4o-mini-tts migration before Jan 6, 2027); real Jane's List & calendar feed; Chatty Jane transcripts/reports. |
| [ ] | Server-side legal & ops logs | Log Terms acceptance (timestamp, version, user ID, IP) and Safety Acknowledgments (visits, gate/door codes) on server; upgrade /ops to `platform_admins` table with live totals. |
| [ ] | Safeguards & BAA | Automated backups, user "Export / Delete My Data" controls, secrets in Vercel only, and signed Supabase HIPAA BAA. |

## Phase 3: Twilio, Fax (Phaxio/Sinch) & Email (Resend)

| Done | Task | Details |
| --- | --- | --- |
| [ ] | Twilio real texts & calls | Complete A2P 10DLC registration; group texts with two-way replies; label one-person texts "per Sarah" vs. alerts "from Jane"; text Mom's phone the nurse page link during ER visits; optional bridged call. |
| [ ] | Background reminders (app closed) | 30-min family check-in, "no updates yet" text, 48-hr med check, PCP visit, 2-hr home-safe check, caregiver break reminders, missed check-ins, and auto-reschedule/cancel on calendar changes. |
| [ ] | Inbound / outbound fax | Single toll-free fax line (1-8XX-329-5263 / FAX-JANE); inbound matched by Family Code (unmatched to "Needs Matching") filed to Vault + Rx/Orders; outbound records request + HIPAA release + Instant eFax to ER. |
| [ ] | Resend transactional email | Journal PIN reset codes and secure email delivery of 10-Second ER Face Sheet (carrying expiring links only, never raw PHI in email bodies). |

## Phase 4: Keys, Hardware & Native Mobile App (post-Supabase)

| Done | Task | Details |
| --- | --- | --- |
| [ ] | Vercel environment keys | Confirm `ANTHROPIC_API_KEY`, `GOOGLE_MAPS_API_KEY`, `OPS_ACCESS_CODE`, `OPS_SESSION_SECRET`, and optional `OPENFDA_API_KEY`. |
| [ ] | Native iPhone & Android app | Installable mobile wrapper; Siri / Google Assistant shortcut; on-device "Hey Jane" wake-word listening; native push alerts; opt-in background ER location; Mom's lock-screen nurse page & voice trigger. |
| [ ] | View Mom's Room (2-way video) | Connect real WebRTC two-way video/audio with the Jane home tablet. |
| [ ] | Stripe subscription billing | Deferred until pricing tiers are finalized. |

## Phase 5: Clinical, Legal & Pre-Launch Checks (before Feb 1, 2027)

| Done | Task | Details |
| --- | --- | --- |
| [ ] | Pharmacist & elder law reviews | Pharmacist review of Caregiver Cheat Sheet text; elder law attorney review of HIPAA release vs. Medical POA guidance. |
| [ ] | Update Terms & Privacy Policy | Update "Live Safety Drop-In" to "View Mom's Room · Instant Safety Check"; disclose texts sent on caregiver's behalf, automatic "from Jane" texts, and opt-in location. |
| [ ] | Signed HIPAA BAAs | Execute BAAs with Supabase, Twilio, fax provider (Phaxio/Sinch), and Anthropic before handling live PHI. |
| [ ] | AI stress test & launch strip-out | Test Jane's AI on messy voice messages, one-person texts, false alarms, and med doses; remove all preview/demo buttons (Founder ops, sample replies, `TEST_TOOLS=on`). |
