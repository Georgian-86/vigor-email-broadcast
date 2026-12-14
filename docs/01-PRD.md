# PRD — Vigor Outreach (internal cold-email tool)

| | |
|---|---|
| **Owner** | Vigor Launchpad — Outreach automation |
| **Status** | Draft v1 — ready for review |
| **Date** | 2026-12-05 |
| **Users** | Outreach reps (≈5), Outreach manager / admin |
| **Platform** | Google Workspace mailboxes · Next.js on Vercel · Supabase |

---

## 1. Problem statement

Vigor's outreach reps send ~100 near-identical cold emails per day each, from their official Google Workspace mailbox. The body only changes in two places (prospect name, company name), yet every email is assembled and sent by hand. That costs each rep 2–3 hours a day, produces copy-paste errors ("Hi {Name}", wrong company), gives the team no shared view of who has already been contacted (two reps can hit the same prospect), and because sending is ad-hoc with no rate control, puts the **primary company domain's** sender reputation at risk — if it degrades, *all* Vigor email (clients, invoices) starts landing in spam.

## 2. Goals

1. **Cut rep time per 100 emails from ~2–3 h to < 10 min** of setup (upload → review → schedule).
2. **Protect the primary domain:** hard-bounce rate < 2 %, Google Postmaster spam rate < 0.1 % (never above 0.3 %), domain reputation "High"/"Medium" throughout.
3. **No accidental cross-rep collisions:** no prospect gets two simultaneous emails from two reps (the engine cancels the duplicate); a deliberate repeat within 14 days is allowed with a visible warning (Task 13).
4. **Zero broken personalisation:** no email leaves with an unresolved `{{placeholder}}` or empty greeting.
5. **Give the manager visibility:** per-rep sent / replied / bounced / unsubscribed, available in real time.

## 3. Non-goals (v1)

| Non-goal | Why |
|---|---|
| **Open / click tracking (pixels, link rewriting)** | Tracking pixels and redirect links are a top spam signal for cold email. Reply rate is the metric that matters. |
| **Third-party warm-up networks** | Fake-engagement pools violate Google's policies and risk account suspension. We warm up by *ramping real volume* instead. |
| **Non-Google mailboxes (Outlook, SMTP)** | All reps are on Google Workspace. Design the sender as an interface so it can be added later. |
| **A full CRM / pipeline** | Replies are worked in Gmail. We record status (replied / interested) but don't manage deals. |
| **AI-written personalised first lines** | Valuable, but a separate initiative once the sending engine is proven (P2). |
| **Bulk marketing newsletters** | This is 1:1 outreach from personal mailboxes, not a broadcast ESP. |

## 4. Personas & user stories

**Rep (Outreach executive)** — sends from own `@<company-domain>` mailbox.

1. As a rep, I want to upload a CSV/XLSX of prospects so that I don't retype contact details.
2. As a rep, I want to map my sheet's columns to template placeholders (`first_name`, `company`, any custom column) so that any sheet layout works.
3. As a rep, I want to upload or paste my email template with `{{placeholders}}` and preview it rendered for real rows so that I catch mistakes before anything is sent.
4. As a rep, I want to choose **"create as drafts in my Gmail"** or **"send automatically"** per campaign so that I can review high-value prospects by hand.
5. As a rep, I want to attach files (e.g., a credentials deck) so that prospects get supporting material.
6. As a rep, I want to schedule a campaign for a date/time and sending window (e.g., Mon–Fri 9:30–17:30 prospect-local) so that mails arrive in business hours.
7. As a rep, I want automatic follow-ups in the same thread after N days that **stop as soon as the prospect replies** so that I never chase someone who already answered.
8. As a rep, I want to be warned at upload if a prospect was already contacted by me or a colleague, or unsubscribed, so that I never double-email.
9. As a rep, I want to pause / resume / cancel a running campaign.
10. *Edge:* As a rep, when a row has an empty `first_name`, I want a fallback (`{{first_name|there}}`) or the row flagged, so that nobody gets "Hi ,".
11. *Edge:* As a rep, when my sheet has invalid / role / disposable addresses, I want them flagged and excluded before sending.

**Admin / Outreach manager**

12. As an admin, I want to onboard a rep's mailbox once (no per-rep OAuth dance) so that setup takes minutes.
13. As an admin, I want per-mailbox daily caps and a warm-up ramp enforced by the system so that a rep can't over-send.
14. As an admin, I want the system to **auto-pause a mailbox** whose bounce rate spikes and notify me so that one bad list can't burn the domain.
15. As an admin, I want a dashboard of volume, replies, bounces, unsubscribes and mailbox health per rep and per campaign.
16. As an admin, I want a global suppression list (unsubscribes, bounces, do-not-contact domains such as existing clients and competitors).
17. As an admin, I want a pre-flight check of domain authentication (SPF, DKIM, DMARC) visible in the app.

**Prospect (recipient)**

18. As a prospect, I want a one-click way to opt out that is honoured immediately and permanently.

## 5. Requirements

### P0 — Must-have (v1 ships with these)

| ID | Requirement | Acceptance criteria |
|---|---|---|
| **R1** | **Google sign-in, domain-restricted** | Only `@<company-domain>` Google accounts can sign in (verified `hd` claim). Roles: `rep`, `admin`. A non-domain account is rejected with a clear message. |
| **R2** | **Mailbox connection via domain-wide delegation** | Admin registers rep mailboxes; app sends/creates drafts *as* that rep through the Gmail API using a service account limited to `gmail.compose` + `gmail.readonly`. App refuses to impersonate any address not in the `mailboxes` table. "Test connection" button sends a test mail to the rep. *Interim: per-user OAuth (`gmail.send` + `gmail.compose`: sends and Gmail drafts, no read access) until DWD is granted; story 12 stays the target.* |
| **R3** | **Contact import (CSV, XLSX)** | Accepts `.csv`, `.xlsx`, `.xls` ≤ 3 MB / 5,000 rows (Phase 1 cap: the file travels in the request body, which Vercel limits to 4.5 MB; direct-to-Storage upload for larger files is Phase 2). Header row auto-detected; user maps columns to fields. Emails are trimmed + lower-cased; invalid syntax, duplicates within file, role addresses (`info@`, `sales@`…) and disposable domains are flagged. Domain MX records checked; no-MX rows excluded. Import summary shows *new / duplicate / suppressed / invalid* counts before confirming. |
| **R4** | **Team dedupe & suppression** | A prospect email that *any* rep sent to (or drafted in Gmail for, or may have delivered to) in the last **14 days** is **not blocked** (owner decision 2026-12-12: reaching out is the reps' daily job): import review shows a badge "Contacted N days ago by X", and the campaign wizard and the add-contacts flow show a warning panel with who sent it, when, from which campaign, the subject and a preview of the plain-text email as sent (stored 30 days). The rep can proceed; recently contacted contacts are included by default. Campaigns are reusable: contacts can be added to an existing campaign (draft, scheduled, running, paused or completed; not cancelled), and re-adding a contact starts a new round with its own email. A contact with an email still queued or sending anywhere on the team cannot be added again, and one whose last email is unconfirmed (`unknown`) needs an explicit "may already have been delivered" acknowledgement. Unsubscribed, bounced and do-not-contact emails/domains are blocked permanently. |
| **R5** | **Template upload & editor** | Upload `.txt` / `.html` / `.md`, or paste. Supports `{{field}}`, `{{field\|fallback}}`, and spintax `{Hi\|Hello\|Hey}`. Subject line is templated too. Live preview renders against 3 random real rows. **Send is blocked** if any selected row would render an unresolved placeholder. Deliverability lint warns on: > 2 links, URL shorteners, images, ALL-CAPS, spam-trigger phrases, missing plain-text part. |
| **R6** | **Delivery mode: Draft or Send** | Per campaign. *Draft*: creates real drafts in the rep's Gmail Drafts folder (respecting the schedule). *Send*: sends via Gmail API. Both produce messages in the rep's Sent folder / threads exactly as if hand-sent. |
| **R7** | **Attachments** | Up to 3 files per template, PDF/PNG/JPG/DOCX (type checked by content, not by name; DOCX with macros refused), ≤ 15 MB each and ≤ 17 MB total (Gmail's 25 MB limit after base64 encoding), stored once in a private Supabase Storage bucket (content-addressed by SHA-256) and cached on the sending server. Attachments belong to the template, so every message of a campaign that uses it carries them. The template editor shows the budget ("12.4 MB of 17 MB") and warns: "Attachments on a first email lower inbox placement and are often blocked by recipient servers above 10 MB. Prefer a link when you can." The wizard review and the preview list the files. Files cannot change while a campaign using the template is scheduled, running or paused. |
| **R8** | **Scheduler & sending engine** | Scheduling is optional: the wizard defaults to **Send now** (starts when the rep presses the button, any hour, every day, in the rep's timezone; stored as window 00:00-24:00, all seven days). **Schedule for later** sets a start date/time, timezone, sending days and window. Either way the engine sends **one message per mailbox at a time** with randomised gaps (gap drawn 25–30 s + ≤5 s tick latency ≈ 25–35 s (owner decision 2026-12-12)), never exceeding the mailbox's daily cap. Survives restarts; idempotent (a message is never sent twice). Pause / resume / cancel take effect within 1 minute. |
| **R9** | **Deliverability guardrails** | (a) Per-mailbox daily cap (hard max 100) plus **warm-up ramp** for new mailboxes (20 → 40 → 70 → 100 over 4 weeks). (b) Domain-wide daily cap (default 500). (c) **Circuit breaker**: auto-pause a mailbox if ≥ 3 hard bounces in its last 50 sends or bounce rate > 3 % trailing 7 days; admin notified. (d) `List-Unsubscribe` (mailto + https) and `List-Unsubscribe-Post: List-Unsubscribe=One-Click` headers on every message plus a plain-text opt-out line. (e) Company postal address in footer. |
| **R10** | **Unsubscribe** | Public one-click endpoint (RFC 8058) adds the email to global suppression within seconds, cancels all pending messages to it, shows a confirmation page. Replies containing "unsubscribe / remove me / not interested" are flagged for the rep. |
| **R11** | **Follow-up sequences** | Up to 4 follow-up steps (owner request 2026-12-13), each with a delay in whole days (1–30, strictly increasing, counted from the first touch's send; default 1, 3, 7, 9) and its own template without attachments, sent automatically **in the same Gmail thread** (`threadId`, `In-Reply-To`, `References`), at least 24 h after the previous follow-up. Editable while the campaign is live; not available in draft mode. Set optionally in the wizard next to the template (off by default; turning it on offers 1, 3, 7, 9 with one template for all) or later on the campaign page. Follow-ups stop when the contact replies, and need read access (`gmail.readonly`) on OAuth mailboxes; the UI asks the rep to reconnect when it is missing. |
| **R12** | **Reply & bounce detection** | A sync job (every 10 min) checks each active thread: any inbound message not auto-generated → contact `replied`, all pending steps cancelled. Bounce notifications from `mailer-daemon` matched to the original message → contact `bounced`, added to suppression, counted for the circuit breaker. Auto-replies (`Auto-Submitted`, OOO) don't stop the sequence. |
| **R13** | **Admin dashboard** | Per rep & campaign: scheduled / sent / drafted / replied / bounced / unsubscribed, reply rate, bounce rate, mailbox status (warming / healthy / paused) and today's quota used. Filter by date range. |
| **R14** | **Audit log** | Every send, draft, pause, override and suppression change is logged with actor and timestamp. |

### P1 — Nice-to-have (fast follow)

- **P1-1** DNS health panel: live check of SPF, DKIM, DMARC (policy & `rua`) for the sending domain.
- **P1-2** Google Postmaster Tools ingestion: domain reputation & spam rate on the dashboard; auto-pause *all* sending if spam rate > 0.2 %.
- **P1-3** Company-level cooldown: block contacting a second person at the same company domain within N days unless the same rep owns the account.
- **P1-4** Third-party email verification (e.g., ZeroBounce / NeverBounce) on import.
- **P1-5** `.docx` template import (via mammoth).
- **P1-6** Draft-mode follow-through: detect when a rep sends a draft so follow-ups schedule from the actual send time.
- **P1-7** Slack / email alerts for circuit-breaker trips and daily summary.
- **P1-8** Prospect-local timezone sending from a `timezone`/`country` column.

### P2 — Future (design for, don't build)

- Additional sender providers (Microsoft 365, SMTP) behind the same `Sender` interface.
- AI-generated first-line personalisation per prospect.
- Reply classification (interested / not now / referral) and CRM sync (HubSpot).
- A/B testing of subject lines and templates.
- Secondary outreach domains with mailbox rotation.

## 6. Success metrics

| Type | Metric | Target (success / stretch) | Measured |
|---|---|---|---|
| Leading | Rep adoption (reps sending ≥ 80 % of outreach via tool) | 100 % within 2 weeks | App data, weekly |
| Leading | Setup time per 100-contact campaign | < 10 min / < 5 min | Campaign created → scheduled timestamps |
| Leading | Hard-bounce rate | < 2 % / < 1 % | Bounce events ÷ sent, trailing 7 days |
| Leading | Unresolved-placeholder emails sent | 0 | Render validator logs |
| Leading | Cross-rep duplicate contacts | 0 | Dedupe log |
| Lagging | Google Postmaster spam rate | < 0.1 %, never ≥ 0.3 % | Postmaster Tools, daily |
| Lagging | Domain reputation | High/Medium every week | Postmaster Tools |
| Lagging | Reply rate | ≥ baseline before tool (establish in week 1); +20 % stretch | Replied ÷ sent per 30 days |
| Lagging | Meetings booked from outreach | ≥ baseline | Manager report, monthly |

## 7. Open questions

| # | Question | Owner | Blocking? |
|---|---|---|---|
| Q1 | Who is the Workspace super-admin who can create the service account and grant domain-wide delegation? | Stakeholder / IT | **Yes** (blocks R2) |
| Q2 | Are SPF, DKIM (2048-bit) and DMARC already published for the primary domain? What is the current DMARC policy? | IT | **Yes** (blocks go-live) |
| Q3 | Which jurisdictions are prospects in (US, UK/EU, India…)? Confirms opt-out wording, postal address and legitimate-interest notes (CAN-SPAM, GDPR/PECR, DPDP). | Legal | Yes, before first send |
| Q4 | How old / active is each rep mailbox? Determines starting point on the warm-up ramp. | Manager | No |
| Q5 | Existing do-not-contact list (current clients, competitors, past opt-outs) to seed suppression? | Manager | No |
| Q6 | Should managers be able to send on a rep's behalf, or only view? | Stakeholder | No |
| Q7 | ~~Default follow-up cadence (e.g., +3, +7, +14 days)?~~ **Closed 2026-12-13:** days 1, 3, 7, 9 after the first touch. | Manager | No |

## 8. Timeline & phasing

| Phase | Scope | Est. |
|---|---|---|
| **0 — Foundations** | Workspace setup (Q1, Q2), DNS audit, repo, Supabase project, Vercel project, auth | Week 1 |
| **1 — MVP send** | R1–R3, R5, R6, R8, R9 (caps, jitter, headers), R10, R14 | Weeks 2–3 |
| **2 — Safety & sequences** | R4, R7, R9 circuit breaker + warm-up, R11, R12 | Weeks 4–5 |
| **3 — Visibility** | R13, P1-1, P1-2, P1-7 | Week 6 |
| **Pilot** | 1 rep, 20/day, 1 week → whole team on ramp | Weeks 4–7 |

Hard dependency: **no production sending until Q1–Q3 are closed and DNS authentication passes.**

---

## Appendix — Brainstorm outcomes (2026-12-05)

- **Reframe:** this is a *sending-hygiene* tool, not a broadcast tool. The design goal is "every email looks and behaves like a human sent it from their own mailbox, at a human pace".
- **Key decision — primary domain (accepted risk):** the team chose to send from the primary company domain rather than a secondary outreach domain. Mitigation: stricter caps (≤ 100/rep, ≤ 500/domain/day), mandatory warm-up ramp, an automatic circuit breaker, and Postmaster monitoring. **Revisit if domain reputation drops below "Medium" or volume plans exceed ~500/day.**
- **Strongest ideas added beyond the original ask:** team-wide dedupe (avoids two reps hitting the same CEO), reply-aware follow-ups, auto-pause circuit breaker, spintax for per-message uniqueness, draft mode as the safest path.
- **Riskiest assumption:** that 500/day from the primary domain stays under Google's radar. Validate in the pilot with Postmaster data before scaling.
- **Parked:** AI first lines, reply classification, CRM sync, secondary domains with rotation, A/B testing.
