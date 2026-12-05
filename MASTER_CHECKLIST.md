# Helping Jane — Master Launch Checklist (v3)
**Target Launch:** February 1, 2027  
**Repository:** `DannaWhiting/HelpingJanebeta` (`main`)  
**Engine & Styles:** `src/legacy/helpingJane.js` • `src/styles.css`  
**Live Preview:** `helping-jane-vite.vercel.app`  
*(Note: Pricing tiers and Stripe billing are intentionally set aside until finalized.)*

---

## 0. Open Founder Decisions & Quick Purchases *(Unblocks Twilio, Resend & Fax)*
- [ ] **Final domain** *(confirm with your brother)* — Required before configuring Twilio SMS, Resend email, and inbound/outbound fax numbers.
- [ ] **Grab inbound `FAX-JANE` (`XXX-329-5263`) local vanity number** — Search `3295263` inside **Phaxio** or **Sinch** (~$1–$2/mo) using a Texas area code (`806`, `214`, `512`, `713`, `210`) or repeating area code (`202`, `303`, `404`, `505`, `808`). *(All 7 toll-free prefixes `800`–`833` are reserved; `855-329-5263` is on NumberBarn if toll-free is ever wanted later.)*
- [ ] **JANE text number type** — Choose between a **toll-free number ending in JANE** vs. a **6-letter short code** *(blocks Twilio setup)*.
- [ ] **Hands-free talking in the ER window** — Decide whether to build continuous auto-reopen mic now *(say `"stop listening"` or close window to end)*.
- [ ] **Opt-in location check during ER trips** — Decide whether to build (only for the person who triggered the alert, only while the app is open, so Jane can confirm which hospital you reached).
- [x] **Keep facts word-for-word in Jane's texts?** — *Decided Dec 3: No (revisit only if Jane ever alters a medicine, dose, number, or name).*

---

## Phase 1: Immediate App Fixes *(No New Services Needed — Build & Push Today)*
- [x] **Website hosting & code vault** — GitHub (`DannaWhiting/HelpingJanebeta`) and Vercel connected and updating live.
- [x] **Push preview changes live (`"push it"`):** Teal Fax button, Remote Mode (`"Where are you right now?"`, nurse page, remote checklist), and keeping right-now favors off the calendar. *(Pushed Dec 3, commit 615ac4b.)*
- [ ] **Two-parent support:** Add Dad's phone in Settings, add a **"Call Dad"** button on the help alert when caring for both parents, and fix Mom-only wording/pronouns across the nurse page, card viewer, and texts.
- [ ] **Vault & workflow upgrades:** Add a pre-filled, signed records-request form ready to fax; add a patient-portal question line; make reminders open straight to the camera; add extra vault document types.
- [ ] **Family Circle codes:** Switch Family Code and intake token from per-device to **per Family Circle**.
- [ ] *(If approved above)* **Hands-free ER mic** and **opt-in ER trip location check**.

---

## Phase 2: Supabase — Accounts, Shared Family Data & Security *(Unlocks Everything Else)*
- [ ] **Real date & demo strip-out:** Unpin the demo clock (`Nov 25, 2026`) to use the real live date; remove all sample content (`Eleanor`/sample Mom, demo listings, orders, demo phone numbers, and the 5 test hospitals).
- [ ] **Sign-in & 4-tier roles:** Admins (mark **Primary Admin** with master lock control), Family Helpers, Visiting CNA, Care Navigator, and invite links.
- [ ] **Cloud sync & Row-Level Security (RLS):** Move all data out of browser `localStorage` into Postgres; lock journal entries so **only the author can read them** (with journal PIN resets tied to the Primary Admin's account); restrict CNA and Care Navigator access; keep Mom's screen isolated.
- [ ] **Encrypted storage & expiring secure links:** Store vault docs, Medical POAs, discharge photos, pharmacy label photos, and faxes securely; generate real expiring links for the **10-Second ER Face Sheet** and **Mom's Nurse Page** *(auto-expire after 4 hours, 3 views, or when the visit ends)*.
- [ ] **Clinical & care data:** Medication reconciliation history *(who answered what, when)*, server-side OpenFDA drug label reading *(fixing browser CORS + `gpt-4o-mini-tts` migration plan before Jan 6, 2027)*, Jane's List real listings/reviews + live calendar subscription link, and Chatty Jane transcripts/monthly reports.
- [ ] **Real insurance plan lookup:** The card upload, "We will look up her plan…" step and benefits card are built with sample data. Hook up AI reading of the real card photo and a plan-data source (the plan's Summary of Benefits / CMS plan benefit data) so rides, meals, OTC allowance, copays and dental/vision/hearing fill in from her actual plan.
- [ ] **Server-side legal & ops logs:** Store Terms acceptance *(timestamp, version, user ID, IP)* and Safety Acknowledgments *(home visits, gate/door codes)* on the server; upgrade `/ops` dashboard from an access code to a `platform_admins` table with live family totals.
- [ ] **Safeguards:** Automated backups, user **"Export / Delete My Data"** controls, API keys stored strictly in Vercel, and signed **Supabase HIPAA BAA**.

---

## Phase 3: Twilio, Fax (Phaxio/Sinch) & Email (Resend)
- [ ] **Twilio A2P 10DLC & real texts/calls:** Submit A2P 10DLC registration early *(7–14 day carrier review)*; wire family group texts from Jane's number with two-way replies flowing back into the thread; label one-person texts (`"text Michael..."`) `"per Sarah"` vs. automatic alerts `"from Jane"`; text Mom's phone the nurse page link during an ER visit; optional `"Call Sarah now"` bridged call from the nurse page.
- [ ] **Background reminders (app closed):** 30-min family check-in, automatic `"no updates yet"` text, 48-hr medication check, PCP visit, 2-hr home-safe check, caregiver break reminders, missed check-ins, and auto-rescheduling/canceling reminders when calendar events change.
- [ ] **Inbound/Outbound Fax (`Phaxio` or `Sinch` on `XXX-329-5263` / `FAX-JANE`):**
  - Inbound (`/api/inbound-fax`, `/api/inbound-discharge`) matched by Family Code (unmatched routed to `"Needs Matching"`), filed to Vault + Prescriptions & Orders, triggering urgent med check & `/ops` counts, plus instant text to Sarah.
  - Outbound records request + Mom's signed HIPAA release to hospital medical records, plus real **"Instant eFax to ER"** from the face sheet *(keep `"Send a test fax"` behind `TEST_TOOLS=on` and disable at launch)*.
- [ ] **Book Uber and Lyft rides inside the app (no leaving Helping Jane):** Apply to Uber Health (dashboard + API, signs HIPAA BAAs) and Lyft Healthcare / Lyft Concierge API. Both let an organization book, schedule and track rides for someone who has no app or smartphone, including door-to-door / Lyft Assisted and wheelchair options. Wire the existing "Book Uber Health / Lyft Concierge for Mom" buttons to the real APIs; decide how fares are paid (family's card on file vs. invoice) and add receipts to the expense ledger. Uber senior accounts / Lyft Silver invites can only be sent from inside the Uber or Lyft apps, so the app can only link out for those.
- [ ] **Resend transactional email:** Journal PIN reset codes and secure email delivery of the 10-Second ER Face Sheet *(carrying expiring links only, never raw PHI in email bodies)*.
- [ ] **"Contact us" → support@helpingjane.com** *(built Dec 5, `api/contact.js`; until set up, the form opens the person's email app addressed to support@helpingjane.com)*:
  1. Make sure the support@helpingjane.com inbox exists and someone checks it.
  2. Create a Resend account (resend.com).
  3. Resend → Domains → add `helpingjane.com`; add the DNS records it shows (SPF/DKIM) at the domain registrar; wait for "Verified".
  4. Resend → API Keys → create a key with Sending access.
  5. Vercel → Settings → Environment Variables → add `RESEND_API_KEY` (Production + Preview). Optional: `CONTACT_TO` (default support@helpingjane.com), `CONTACT_FROM` (default `Helping Jane <noreply@helpingjane.com>`).
  6. Redeploy, then test: bottom menu → Contact us → Send. It should say "Sent. Thank you!" and arrive at support@helpingjane.com.

- [ ] **Real supplies & grocery ordering** *(screens built Dec 5: Supplies & groceries page, running low, "Waiting for your OK", Jane orders by voice/chat, tracking + history; `api/orders.js` stub)*:
  1. **Supplies shipped to the parent** (Depends/briefs, chucks, wipes, gloves, test strips, shakes from Amazon, Walmart, Target, CVS, Walgreens): sign up with a buyer-side checkout partner such as **Rye Universal Checkout** (or Zinc) so orders are placed inside the app. Note: Amazon orders go through the partner's Amazon account, not Mom's personal Amazon login; Walmart's own APIs are seller-only.
  2. **Payment:** Stripe to save the family's card (or Mom's account card) securely; the app never stores card numbers.
  3. **Groceries delivered:** Instacart Partner API *(optional, Instacart approval required; Danna prefers not to default to it)* and/or local stores' own delivery/curbside: Jane emails or texts the approved list to the store (needs Resend/Twilio) and tracks it.
  4. **Store finder:** live results already use `GOOGLE_MAPS_API_KEY` (Places) by ZIP or address.
  5. **Tracking:** partner webhooks → Supabase → order status in the app (Placed / Shipped / Out for delivery / Delivered) + text/push "Delivered".
  6. Vercel: `ORDER_PARTNER` + `ORDER_API_KEY`, then finish `api/orders.js`. Keep the one-tap admin approval before every order.
- [ ] **Families' OWN store accounts (built Dec 5 in the preview; preferred over the checkout partner for Amazon):**
  1. **Amazon Associates (one account for Helping Jane, not per family):** sign up at affiliate-program.amazon.com, then add `AMAZON_ASSOCIATE_TAG` in Vercel. The "Add to my Amazon cart" button already works without it (`api/shop.js`); the tag adds attribution/commission.
  2. **Short share links:** `api/shop.js?resolve=` turns a.co / amzn.to / walmrt.us links into full product links on the live site (test with a real Amazon app share link).
  3. **Forward Amazon/Walmart order emails to Jane** (needs the inbound email service planned for discharge papers): Jane reads each order's items + product links (fills in links automatically), logs the order and marks it shipped/delivered. One-time auto-forward rule set up by the family.
  4. **Amazon product search (Creators API):** lets Jane find products by name or from a package photo ("Depends size M" → pictures to tap). Requires an approved Associates account with at least 10 qualifying sales in the last 30 days; turn on once families are ordering through the cart button.
  5. **"Helping Jane" Alexa skill:** "Alexa, ask Helping Jane to add Mom's order to my cart" using Alexa Shopping Actions (AddToShoppingCart / BuyShoppingProducts) with account linking to Helping Jane. Needs Amazon skill certification. (Alexa shopping-list access for outside apps ended July 1, 2024.)
  6. **Walgreens Add to Cart API** (official; add products to the family's Walgreens.com cart, then hand off to checkout). **Walmart:** confirm whether the Walmart affiliate program (Impact) supports multi-item cart links; today each item opens its Walmart product page.
  7. **Rides:** "Open Uber / Open Lyft" buttons pre-fill pickup and drop-off. Live map spots come from `GOOGLE_MAPS_API_KEY`. Optional: register Uber/Lyft developer client IDs. Test the Lyft button on a phone with the Lyft app installed.

---

## Phase 4: Keys, Hardware & Native Mobile App *(Post-Supabase)*
- [ ] **Vercel environment keys:** Confirm `ANTHROPIC_API_KEY` *(required so ER window runs on AI)*, `GOOGLE_MAPS_API_KEY` *(real hospital lookups)*, `OPS_ACCESS_CODE`, `OPS_SESSION_SECRET`, `RESEND_API_KEY` *(Contact us email)*, and optional `OPENFDA_API_KEY`.
- [ ] **Native iPhone & Android App:** Package web app into an installable mobile shell; add Siri / Google Assistant shortcut (`"Hey Siri, tell Jane..."`), on-device **"Hey Jane"** wake-word listening with battery/privacy controls, native push notifications, opt-in background ER location, and Mom's lock-screen nurse page + `"Jane, help!"` voice trigger.
- [ ] **Connect the admin's own calendar (read-only, private to her):** The setup step and gray "Your calendar" events are built (demo events in the preview). Real connection: Google Calendar sign-in (read-only calendar permission; needs Google app verification), Microsoft/Outlook sign-in (read-only calendar permission), and iPhone calendar through the phone app's "Allow calendar access" prompt (or an iCloud calendar link as a stopgap). Store the connection securely in Supabase; never write to or delete from her calendar.
- [ ] **View Mom's Room (Two-Way Video):** Connect real WebRTC two-way video/audio with the Jane home tablet.
- [ ] *(Deferred)* **Stripe subscription billing** *(held until pricing tiers are finalized)*.

---

## Phase 5: Clinical, Legal & Pre-Launch Checks *(Before Feb 1, 2027)*
- [ ] **Pharmacist review** of the Caregiver Cheat Sheet library text.
- [ ] **Elder law attorney review** of HIPAA release vs. Medical POA guidance *(remote mode & vault reminders)*.
- [ ] **Update Terms & Privacy Policy:** Update `"Live Safety Drop-In"` to `"View Mom's Room · Instant Safety Check"`; disclose texts sent on caregiver's behalf, automatic `"from Jane"` texts, and opt-in location.
- [ ] **Signed HIPAA BAAs** in place with **Supabase, Twilio, Fax provider (Phaxio/Sinch), and Anthropic** before handling live PHI.
- [ ] **Real-world AI & launch strip-out:** Test Jane's AI judgment on messy voice messages, one-person texts, false alarms, med doses, and doc requests; strip out all preview/demo buttons (`Founder ops`, `"Demo: 30 minutes..."`, sample replies, `TEST_TOOLS=on`).
