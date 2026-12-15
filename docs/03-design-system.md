# Vigor Outreach — Design System (DESIGN.md)

**Design read:** internal B2B work tool · ~6 daily users (reps + manager) · tables, uploads, a step-by-step wizard, live sending status · *calm, precise, confident* · family: **dark instrument** (product minimalism, tonal elevation, mono accents).

**Theme statement:** *quiet, precise instrument.* It should feel like well-made equipment, not a marketing page. Craft reference: jiro.build (restraint, type confidence, dark surfaces). Its purple is **not** borrowed.

Binding for every UI task. Any change here needs the `architect-advisor` agent and a note in the SDD ledger.

---

## 1. Principles

1. **Data is the hero.** Numbers, names and statuses get the contrast. Chrome recedes.
2. **One accent per screen**, used only for the primary action and the active state. Status colors are semantic, not decorative.
3. **Separate with space and tone before lines.** Use a 1px border only where tone alone can't tell two areas apart (table rows, inputs).
4. **Every state is designed:** loading (skeleton in the final shape), empty (says how to fill it), error (inline, human), success (quiet).
5. **Honest UI:** real counts only. No fake charts, no invented percentages, no decorative "live" dots.

## 2. Tokens

All tokens are CSS custom properties in `src/app/globals.css`, exposed to Tailwind v4 through `@theme inline`. Components never use raw hex values or arbitrary values (`text-[13px]`, `bg-[#…]`).

### 2.1 Color — dark (default) and light

Neutrals are warm (OKLCH hue ≈ 85, chroma ≤ 0.006). Surfaces step up in lightness for elevation (tonal elevation). Dark mode has no drop shadows.

| Token | Dark | Light | Use |
|---|---|---|---|
| `--bg` | `#0F0F0E` | `#FAFAF8` | App canvas |
| `--surface-1` | `#161615` | `#FFFFFF` | Cards, table body, sidebar |
| `--surface-2` | `#1E1E1C` | `#F4F4F1` | Hover rows, inputs, nested panels |
| `--surface-3` | `#272725` | `#EBEBE7` | Popovers, dialogs, toasts (dark). In light, overlays use `--surface-1` + shadow |
| `--border` | `#2A2A27` | `#E4E3DE` | Hairlines: inputs, table rows |
| `--border-strong` | `#65645E` | `#8D8C86` | Control boundaries that must read: input hover, dropzone, stepper (≥ 3:1 on `--bg`/`--surface-1`) |
| `--text` | `#EDEDE9` | `#161615` | Primary text, numerals |
| `--text-muted` | `#A3A29B` | `#5C5B55` | Secondary text, labels |
| `--text-faint` | `#86857E` | `#6F6E67` | Placeholders, disabled, meta (≥ 4.5:1 on `--surface-1`) |
| `--accent` | `#0356AB` | `#0356AB` | **Vigor cobalt** (from the logo). Fills only: primary button, selected nav pill, meter fill. White text on it = 7.18:1 |
| `--accent-fg` | `#FFFFFF` | `#FFFFFF` | Text/icons on `--accent` |
| `--accent-text` | `#4D9BF0` | `#0356AB` | Accent as text or line: links, focus ring, active tab underline, active nav marker. Dark 6.63:1 on `--bg`, light 6.87:1 on `--bg` |
| `--accent-subtle` | `#0356AB` at 18% over `--surface-1` | `#0356AB` at 8% over white | Selected row, active tab background |
| `--success` | `#4CB782` | `#1C7349` | Sent, replied, healthy |
| `--warning` | `#D9A441` | `#8A5A00` | Warming up, near cap, lint warnings |
| `--danger` | `#EF5D5D` | `#B42318` | Bounced, failed, paused by breaker, destructive |
| `--info` | `#7AA2C7` | `#2F5F8A` | Drafted, scheduled |

**Token amendments (Task 5.5):** the original `--border-strong` (`#3A3A36` / `#CFCEC8`) was 1.7:1 / 1.5:1 against `--bg`, light `--text-faint` `#7A7972` was 4.37:1 on `--surface-1`, and light `--success` `#1F7A4D` fell under 4.5:1 on its own 10% badge tint over `--surface-2`. The values above are the nearest warm greys / greens that pass `tests/design/contrast.test.ts`.

Semantic colors are never the only signal: every status pairs color with an icon and a word (colorblind-safe).

**Why two accent tokens:** `#0356AB` on the dark canvas is only 2.67:1, which is fine for a filled button (its white label carries 7.18:1) but fails for text, links and the focus ring. Those use `--accent-text`, the same hue lightened. The logo's cyan highlight (`#9BF5FF`) stays inside the logo; it is not a UI color.

**Logo:** `public/brand/vigor-logo-dark.png` (transparent, keyed from the supplied file, 184×100, rendered at 92×50). It is for dark surfaces only. In light mode the sidebar shows it on a `--brand-tile` (`#0F0F0E`, `--radius`) until a vector logo (SVG) is supplied. Never recolor, stretch or add effects to the logo.

### 2.2 Typography

- **Sans:** Geist (npm `geist`, self-hosted through `next/font/local`; no Google Fonts call at build time).
- **Mono:** Geist Mono, for email addresses, counts in tables, IDs, template placeholders, timestamps.
- Numerals use `font-variant-numeric: tabular-nums` everywhere numbers align.
- Ratio 1.2, base 14px (dense product UI).

| Token | px / line-height | Weight | Tracking | Role |
|---|---|---|---|---|
| `text-xs` | 12 / 16 | 500 | +0.01em | Badges, table meta, captions |
| `text-sm` | 14 / 20 | 400 | 0 | Body, table cells, inputs (default) |
| `text-base` | 16 / 24 | 400 | 0 | Long-form (template preview) |
| `text-lg` | 20 / 28 | 600 | -0.01em | Section headings |
| `text-xl` | 24 / 32 | 600 | -0.015em | Page titles |
| `text-2xl` | 30 / 36 | 600 | -0.02em | Wizard step titles |
| `text-display` | 40 / 44 | 500 | -0.03em | Stat numerals (Geist, tabular) |

Labels are sentence case. Uppercase only for `text-xs` table column headers (+0.04em).

### 2.3 Space, radius, elevation, motion

- **Space (4px base):** 1=4, 2=8, 3=12, 4=16, 6=24, 8=32, 12=48, 16=64. Tight inside a group (8–12), loose between groups (24–32). Page gutter 32 (desktop) / 16 (mobile).
- **Radius (locked):** `--radius-sm` 6px (badges, chips, checkbox), `--radius` 10px (buttons, inputs, cards, table container), `--radius-lg` 14px (dialogs, popovers). Nothing else; no full-pill buttons.
- **Elevation:** dark uses surface steps (`surface-1` → `surface-3`) and no shadows, except dialogs (`0 16px 48px -12px rgb(0 0 0 / .55)` plus a scrim). Light uses tinted shadows: `--shadow-1: 0 1px 2px rgb(22 22 21 / .06)`, `--shadow-2: 0 8px 24px -8px rgb(22 22 21 / .12)`.
- **Focus:** 2px `--accent-text` ring with a 2px `--bg` offset, `:focus-visible` only.
- **Motion:** `--dur-fast` 120ms (hover, press), `--dur` 180ms (popover, tab), `--dur-slow` 240ms (dialog). Easing `cubic-bezier(0.2, 0, 0, 1)`. No bounce, no parallax. `prefers-reduced-motion` cuts durations to 0.

### 2.4 Layout

- **Shell:** fixed left sidebar, 232px (collapses to a 56px icon rail under 1024px; top bar with a menu sheet under 768px). Main column max width 1200px, left-aligned in the remaining space.
- **Sidebar:** Vigor logo (see §2.1 logo rule) · nav (Home, Campaigns, Contacts, Templates; Admin section for admins: Mailboxes, Suppressions) · footer card showing **today's quota for the signed-in rep's mailbox** (`64 / 100 sent today` with a thin meter) and the user menu.
- **Page header:** title (`text-xl`), one-line description in `--text-muted`, primary action on the right. No breadcrumbs deeper than 2 levels.
- **Page body (simple UI, 2026-12-15):** Home, the campaign page and the New campaign steps use two columns at `lg`: a main column (`lg:col-span-2` of a 3-column grid) for what the person does, and a side rail for facts about the thing ("About this campaign", "Your campaign", "Today", "Your Gmail"). Under `lg` the rail stacks below. Avoid long single columns of cards stacked one after another.
- **Breakpoints:** sm 640, md 768, lg 1024, xl 1280.

## 3. Components (Phase 1 inventory)

Built on Radix primitives (`@radix-ui/react-*`) plus `class-variance-authority` and `cn`, in `src/components/ui/`. One file per component. Icons are **lucide-react only**, 16px, stroke 1.75.

| Component | Variants / sizes | States that must exist | Notes |
|---|---|---|---|
| `Button` | primary (accent), secondary (surface-2 + border), ghost, danger; sm (32h) / md (36h) | hover, active (translateY 0.5px), focus-visible, disabled, loading (spinner replaces icon, label stays, width fixed) | One primary per view |
| `Input`, `Textarea`, `Select` (Radix) | md | default, hover, focus, invalid (`--danger` border + message), disabled, read-only | Height 36; surface-2 fill |
| `Field` | — | label, optional hint, error message (`aria-describedby`) | Wraps every form control |
| `Badge` / `StatusBadge` | neutral, success, warning, danger, info | — | StatusBadge maps domain status → icon + word + color (queued, sending, sent, drafted, failed, cancelled, unknown; campaign: draft, scheduled, running, paused, completed, cancelled) |
| `Table` (`DataTable`) | dense (40px rows) | header sticky, row hover, selected, loading skeleton rows, empty state slot | Mono + tabular nums for numeric and email columns; right-align numbers |
| `Stat` | default | loading skeleton | Label (`text-xs` muted) above a `text-display` numeral; optional sub-line (e.g. "of 100 today"). No sparkline unless backed by real series data |
| `Meter` | tone `quota`: default, warning (≥ 80%), danger (≥ 100% or paused). tone `progress`: accent while active, success when done, muted when stopped | — | Quota usage and campaign progress; `role="meter"` with aria values and a spoken unit ("17 of 17 sent"). A progress meter is never red: a finished campaign is good news |
| `Stepper` | horizontal | complete, current, upcoming, error | Campaign wizard: Email → People → Follow-ups → Review & start. Old step links (template, contacts, mode, schedule) redirect to the new steps |
| `OptionCards` | 1 column, 2 columns from `md` | selected, focus-visible, disabled | A radiogroup of cards (title + one-line consequence), arrow keys move the choice. Used for template pick, Start now / Pick a day and time, Send for me / Save as Gmail drafts |
| `Disclosure` | — | open, closed, focus-visible | Native `<details>`; the summary states the current value ("Sending hours: 9:30 AM to 5:30 PM, Mon to Fri"). Hides advanced settings and detail tables without hiding the answer |
| `Tabs` (Radix) | underline | active uses accent underline (2px) | Import preview tabs with counts |
| `Dialog`, `AlertDialog` (Radix) | md, lg | — | Destructive confirms use AlertDialog with explicit verb ("Cancel campaign") |
| `Toast` | neutral, success, danger | auto-dismiss 5s; pause on hover | Transient results only, never form errors |
| `Tooltip` (Radix) | — | delay 400ms | For icon-only buttons (required) |
| `Dropzone` | idle, drag-over, uploading (progress), error, done | — | CSV/XLSX import and attachments; states accepted types and the size limit (3 MB for contact import) |
| `EmptyState` | — | — | Icon, one-sentence explanation, primary action. Never a blank table |
| `Skeleton` | text, row, stat | — | Same shape as the final content |
| `Callout` | info, warning, danger | — | Template lint results, deliverability warnings |
| `TemplateEditor` | — | focus, invalid | Textarea with an overlay that highlights `{{placeholders}}` (mono chip, accent-subtle), spintax groups (dotted underline), invalid tokens (danger underline) |
| `EmailPreview` | — | — | Renders as an email client would: From / To / Subject header block, body in `text-base`, unsubscribe footer visible |

## 4. Patterns

- **Forms:** labels above fields, validation on blur and submit, a server error summary at the top that links to the fields. The primary button label states the outcome ("Import 214 contacts", "Schedule campaign").
- **Destructive actions:** AlertDialog with a consequence sentence ("Cancels 312 queued emails. Sent emails are not affected.").
- **Import preview:** Tabs `New · Already contacted · Suppressed · Invalid`, each with a count. "Already contacted" rows show who contacted them and when.
- **Wizard:** Stepper on top, a question as each step's title ("Who should get it?"). Back and Continue sit in a sticky footer. Review & start opens with "What will happen", one plain sentence built from the real settings ("5 people will get this email from maya@…, starting right away, about 1 every 30 seconds.") plus short lines for hours, follow-ups and the pre-send checks. The side rail lists each choice with a Change link. The start button names the outcome ("Start sending to 5 people", "Schedule for Mon 4 Jan at 8:00 PM", "Save 5 drafts to Gmail"). Mode and sending hours live in Review, behind Disclosures, with safe defaults. CC and BCC sit on the Email step under "Copy teammates (CC and BCC)", closed unless some are saved.
- **Status sentence:** every campaign shows one sentence before any table ("Sending now. 3 of 6 emails sent, 2 still to go, about 1 every 30 seconds."). It comes from `campaignStatusSentence` and reads the same counts as the tables. Emails that need a look are listed with a plain reason; tables sit under "Show details".
- **Next step:** Home shows one Next step card with one primary button, chosen by `nextStep` (add Gmail, connect Gmail, add contacts, write an email, finish a draft, new campaign).
- **Lists:** default sort by most recently updated. Filters sit in the page header, not in a side panel.

## 5. Voice and copy

- Plain, specific verbs: *Import, Schedule, Pause, Resume, Cancel, Send test*. Never *Elevate, Seamless, Unleash, Supercharge, Journey, Magic*.
- Talk about the work, not the tool: "212 prospects will receive this between 09:30 and 17:30 (New York)".
- Numbers carry units and context ("3 bounced in the last 50 sends", not "3").
- Errors say what happened and what to do: "Row 14 has no email address. Fix the sheet or skip the row."
- No exclamation marks, no emoji, no em-dash flourishes in UI copy.
- Say it the way a person would: "Waiting to send", "Didn't send", "Stopped", "Sending hours", "India time (IST)". Not "queued", "failed", "cancelled", "Window" or "UTC day". Shared wording lives in `src/lib/copy/plain.ts`.
- Never claim more than the code does. A promise in copy (a cooldown, a check, a time) must match the engine; when unsure, describe what is checked rather than a number.

## 6. Anti-slop checklist (reviewers block on these)

- [ ] No gradient text, outer glows, neon, glassmorphism blur panels, or any accent other than Vigor cobalt.
- [ ] No three identical feature cards and no repeated section templates. This is an app, not a landing page.
- [ ] No decorative eyebrows (`01 · Overview`), fake status dots, fake sparklines, or invented metrics.
- [ ] No emoji as icons; one icon family (lucide); no hand-drawn SVG paths.
- [ ] No placeholder identities (John Doe, Acme). Seed and demo data use realistic, clearly-fake agency names.
- [ ] Every text size, color, space, radius and shadow is a token. No arbitrary Tailwind values.
- [ ] Every list, table and page has loading, empty and error states.
- [ ] Off-black and off-white only; no `#000` or `#fff` in dark mode.
- [ ] One primary button per view; accent used only for primary action, active state and focus.

## 7. Verification

- `tests/design/contrast.test.ts` computes WCAG contrast for every text-on-surface pair in §2.1, in both themes, and fails below 4.5:1 (text) or 3:1 (UI borders, focus ring).
- A Playwright visual pass at 1440×900 and 390×844, in dark and light, of: login, shell + campaigns empty state, import preview, wizard review step. Screenshots go to `e2e/__screenshots__/` and the reviewer checks them against §6.
