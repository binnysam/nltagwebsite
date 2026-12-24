# Component specifications — header, controls, lists, cards

All implemented in Phase 2 under `src/design-system/components/`. Visual rules come from Phase 1 §6. Tests: `tests/unit/components.test.tsx` and `tests/e2e/design-system.spec.ts`.

---

## SiteHeader
**Since 24 Dec 2026 (minimal redesign):** dark band (`--band-surface-strong`, white words and focus ring) at every size, `--site-header-height` tall (68 / 76 / 84px); five links from 1280px; below that a round menu button opens a full-width dark panel with all pages. Behaviour, keyboard rules and accessible names below are unchanged.
**Use:** once per page, first element of `<body>`.
**Anatomy:** skip link → church-approved AG micro mark (`public/brand/new-life-tamil-micro-mark-ag.svg`, as supplied, `--space-6` tall, accessible name "NLTAG — New Life Tamil AG Church", links to `/{locale}`; owner decision 10 Dec 2026, replaces the text wordmark) → primary nav (≥1280px) → LanguageSwitch → one ink pill CTA (≥768px) → menu button (<1280px) → full-width disclosure panel (nav links 48px rows + full-width CTA).
**API:** `locale`, `navItems?: {href,label}[]` (only routes that exist), `currentPath?` (sets `aria-current="page"`), `cta?: {href,label}`. With no nav items and no CTA the menu button is omitted.
**States:** resting (white, no shadow) · scrolled (`data-stuck="true"`, shadow-1) · menu open/closed · nav link hover (paper-100 pill) and current.
**Keyboard:** Tab order follows reading order. Menu button has `aria-expanded` and `aria-controls`; Escape closes the panel and returns focus to the button; following a link closes it. The panel is a disclosure, not a modal, so focus is not trapped.
**Public site (Phase 5):** four links — About, Worship times, Sermons, Contact; the wordmark is the home link and "Home" is in the footer. Measured: five Tamil links + switch + the Tamil CTA overflowed by 72px at 1280px; four fit.
**Responsive:** the inline nav appears from **1280px** (not 1024): with the Phase 2 draft Tamil labels the four links, switch and CTA wrapped at 1024–1279px. Tamil wording was approved on 1 Nov 2026; re-measure the breakpoint with the approved labels in Phase 3. Re-measured in staging QA (Nov 2026): with the approved Tamil labels the row was 34px wider than the 1200px container at every desktop width, so from 1280px the Tamil header uses `--space-2` link padding and a `--space-3` bar gap (English unchanged); `tests/e2e/public-site.spec.ts` checks the row stays inside the container at 1280 and 1440px.
**Tokens:** `--header-height`, `--z-header`, `--tracking-wordmark`, `--shadow-1`, `--color-surface-card`, `--color-border-subtle`.

## Browser tab icon (`src/app/icon.svg`)
The approved AG micro mark, unchanged in shape, in white on a rounded Deep Charcoal (`#14181F`) square, so it reads in light and dark browsers (owner request, 24 Dec 2026). The brand guidelines allow the white mark only on Gospel Navy, Heritage Crimson or Deep Charcoal. `tests/unit/brand-assets.test.ts` holds its fingerprint; a change needs the owner's approval.

## LanguageSwitch
**Use:** in the header only.
**Behaviour:** two links (it navigates), each with `lang` and `hreflang`, the current one `aria-current="true"`; keeps the equivalent page (`switchLocalePath`). The visible text ("தமிழ்", "EN") is the accessible name (WCAG 2.5.3).
**Visual:** segmented pill on paper-100, 44px control, 38px segments with a `::after` hit area extended to 44px; selected segment white + shadow-1.
**Deviation note:** Phase 1 listed `aria-pressed`; links with `aria-current` are the correct pattern for navigation, so this was used instead.

## TextField
**Use:** every text input and textarea (prayer, contact and membership forms in later phases).
**Anatomy:** label above (14px/500) with optional "(Required)" word → hint (13px ink-500) → control → error message in words.
**API:** `id`, `label`, `hint?`, `error?`, `requirementText?`, `multiline?`, plus native input/textarea props.
**States:** default (ink-400 edge) · hover (ink-700) · focus-visible (ring + ink-900 edge) · invalid (`aria-invalid`, 2px red-700 edge drawn inset, message) · disabled (paper-100, ink-400 text) · read-only (paper-100).
**Accessibility:** `<label for>`, hint and error joined in `aria-describedby`; error never colour-only. Input height 48px.

## StatusBadge / MembershipStatusBadge
**Use:** short states. Membership mapping: Draft → neutral · Email verified, Pending review → info · Correction requested → warning · Active → success · Rejected → error. Tamil labels approved 1 Nov 2026.
**Visual:** pill, 13px/500, dot + word, 700 text on 50 fill. The dot is `aria-hidden`; the word carries meaning.

## GradientSurface
**Use:** any static gradient area (verse card, meeting art, gallery). Not the hero (see `hero.md`).
**API:** `preset`, `as?`. Sets `color: var(--color-text-on-gradient)`. Grain via `::after`, `pointer-events: none`, falls back to the plain gradient, removed in forced-colours mode.

## ScheduleList
**Use:** worship schedule (homepage section and worship-times page in Phase 5).
**Data:** `src/content/schedule.ts` only (Gate 0); later the CMS. Times, days and NECK are confirmed; Tamil gathering names were supplied by the owner and காலை/மாலை approved (1 Nov 2026). Weekday names and other formatter phrases still need confirmation (see the approval record).
**Anatomy:** `<ul role="list">` of rows: name (page language, Anek Tamil 400 / Inter Tight 400) with the other language beneath (14px ink-500, own `lang`) → when (tabular numerals) → where. Screen readers get "When:" / "Where:" prefixes.
**Responsive:** one column below a 680px container width; three columns (5fr / 5fr / 3fr) above.
**States:** row tint paper-100 on hover.
**Dividers (owner-approved 10 Nov 2026):** rows bleed by `--space-3` on each side so the hover tint has room, but the hairline divider (`::after`) runs exactly along the list's top border and the text; the bottom padding takes the hairline, so row heights are unchanged. Test: `design-system.spec.ts` "schedule list dividers".
**Rules:** NECK exactly; no address; Cottage Meeting hosts never published; Sunday School shown on Friday.

## SectionIntro (section micro-hero)
Eyebrow (14px ink-500) → display-l heading with `id` (for `aria-labelledby`) → lead (18px ink-500, 64ch / 60ch) → at most one pill CTA. Left-aligned.

## SpecialMeetingCard
**Use:** CMS special meetings only. No sample content on public pages.
**Anatomy:** `<article>` → 16:10 gradient art with grain and a glass type pill (backdrop blur allowed: static gradient) → body: `<time>` date, Tamil title (heading, Anek Tamil 400), English title (14px ink-500), announcement.
**API:** `preset`, `typeLabel`, `dateLabel`, `dateTime`, `titleTa`, `titleEn`, `primary?` (`"ta"` default — which title is the heading; pass the page language), `location?` (public venue line: NECK, members' homes or a named place, never an address), `announcement?`, `href?`, `headingLevel?`.
**Phase 5:** the heading is the page-language title with the other language beneath (page-composition "Bilingual blocks"); if the page language has no title, the other becomes the heading and no empty line is drawn. The type pill takes the page language.
**States:** with `href` the whole card is clickable through the title link's `::after`; hover and focus-within lift −2px with shadow-2; focus ring drawn on the card.

## Primitives
`Container`, `Section`, `Stack`, `Cluster`, `Grid`, `Divider`, `Surface`, `Heading`, `Text`, `VisuallyHidden`, `Spinner`, `Skeleton`, `Icon` (`src/design-system/primitives`). Gap and padding props accept only space-scale steps. `Skeleton` is static (no shimmer). `Spinner` is a static ring (no rotation); it is decorative and must sit next to a visible label.

## Not yet built (later phases, by plan)
Toasts, tabs, accordion, radio, custom date picker (native date inputs are used), styled file upload (built when a feature needs them); breadcrumbs. Footer: built in Phase 5 (below).

## Phase 5 additions (public website)
Built from existing tokens only; in the gallery ("Entry list", footer at the bottom of the page).

### EntryList (`EntryList/`)
- **When:** lists of CMS records on the public site — announcements, sermons, ministries, testimonies. Not for the schedule (ScheduleList) or special meetings (SpecialMeetingCard).
- **Anatomy:** `<ul role="list" aria-label>` with hairline top and row dividers (same rhythm as ScheduleList, padding 24px) → each row: meta line (14px secondary, tabular numerals) → title (`h3` by default; Anek Tamil 400 / Inter Tight 400, h3 size) → body (reading measure 64ch / 60ch) → at most one action.
- **API:** `entries: { id, title, href?, titleLang?, meta?, children?, action? }[]`, `headingLevel?` (2 | 3), `label?`.
- **States:** static; no hover tint (rows are not links). With `href` (Nov 2026, Phase A) the title is a hairline-underlined link to the record's own page (44px min height, `--border-width-strong` underline on hover, colour unchanged). Links inside keep 44px targets.
- **A11y:** list named by its section; titles are headings in the page outline; Markdown headings inside a body start at h4 (`<Markdown headingLevel={4}>`).

### SiteFooter (`SiteFooter/`)
- **Since 24 Dec 2026 (minimal redesign):** dark band with the white mark, the church name in both languages and four groups of links (Church, Watch, Worship, Get in touch); groups are two columns on phones. The rule about confirmed information only is unchanged.
- **When:** once per public page, after `<main>`.
- **Anatomy:** `<footer>` on `surface-subtle` with a hairline top edge, padding 64 / 48 → church-approved primary logo (shield, `public/brand/new-life-tamil-primary-outlined-logo.svg` (text converted to paths from the approved primary logo), as supplied, `--space-9` tall, same link and accessible name as the header mark; owner decision 10 Dec 2026) → church name in the page language (h3 size) with the other language beneath (14px secondary, own `lang`) → `<nav aria-label>` of links (14px/500 `text-strong-secondary`, 44px rows, wrap) → one secondary note. Two columns (5fr / 7fr) from 1024px.
- **API:** `locale`, `name` (confirmed name in both languages), `navItems`, `note?`.
- **Rules:** confirmed information only — no address, phone, social accounts or copyright claims unless the church supplies them. Dialog (ConfirmButton), checkbox and select were added in Phase 4c (below).

## Phase 4c additions (admin and forms; usable anywhere)
Built for the CMS admin from existing tokens only; listed in the gallery (`/[locale]/design-system`, "Form fields and status").

### SelectField / CheckboxField (`TextField/SelectField.tsx`)
- **When:** choosing one option from a short fixed list; a single yes/no setting.
- **Anatomy:** SelectField = TextField anatomy (label 14/500 above, hint, 48px control, radius 12, `border-control`, error in words). CheckboxField = native checkbox (20px, `accent-color: --color-action-primary`) inside its label; the label row is the 44px target.
- **A11y:** visible label is the accessible name; hint and error via `aria-describedby`; `aria-invalid` on error.
- **CheckboxField `error` / `required` (Nov 2026):** optional, for required consents on the public forms; the error is a sentence under the box, linked by `aria-describedby`, and the box gets `aria-invalid`. Existing uses are unchanged.

### PublicForm (`src/app/[locale]/_components/forms/PublicForm.client.tsx`, Nov 2026)
- **What:** the prayer, contact and testimony forms. A composition of TextField, SelectField, CheckboxField, Button (`loading`) and Notice; no new visual values (`public-form.module.css`: tokens only, single column at `--measure-en`).
- **Behaviour:** works without JavaScript (server action POST); with it, typed text is kept on errors and focus moves to the result Notice. Errors in words in the page language. Honeypot field is `ds-visually-hidden` inside `aria-hidden`.

### VideoStage (`src/app/[locale]/_components/VideoStage.client.tsx`; VideoEmbed until 24 Dec 2026)
- **What:** click-to-load YouTube (privacy-enhanced `youtube-nocookie.com`) on sermon pages. Before "Play video" nothing is requested from YouTube or Google (no thumbnail, script or iframe). 16:9, `--radius-lg`, `--color-surface-sunken`, hairline border; static. The page's "Watch the sermon" link stays as the fallback and the no-JS path.

### Notice (`Notice/`)
- **When:** result of an action, page-level warnings, error summaries.
- **Anatomy:** status surface + status text tokens (same pairs as StatusBadge), radius 12, hairline edge, title in words + optional body. Links in an error-summary list keep 44px.
- **A11y:** `error` → `role="alert"`; other tones → `role="status"`. Never colour alone. Static (no timer).

### DataTable (`DataTable/`)
- **When:** lists staff compare across columns (content lists, audit log). Not for public schedules (use ScheduleList).
- **Anatomy:** card surface (radius 20, shadow-1), hairline row dividers, header 14/500 `text-strong-secondary`, row hover `surface-page`.
- **A11y:** `<caption>` (optionally visually hidden) names the table; the wrapper is a focusable, labelled region that scrolls sideways on narrow screens so the page never does.

### ConfirmButton (`ConfirmDialog/ConfirmDialog.client.tsx`)
- **When:** unpublish, archive, delete, remove a role, record a permission — anything that changes public output or is hard to undo.
- **Anatomy:** trigger Button; native modal `<dialog>`: card surface, radius 20, shadow-3, title (h3 style), message saying what happens and whether it can be undone, Cancel (secondary, focused) + confirm (primary).
- **A11y:** `showModal()` traps focus; Escape/Cancel close and return focus to the trigger; named by its title, described by its message.
- **Backdrop:** `--color-scrim` (ink at 40%; approved by owner 2 Nov 2026). Use it for every modal backdrop; never a new overlay colour.

## DateField (membership form, Dec 2026)
Text input with the TextField anatomy plus a calendar popover. Typing is masked to `DD/MM/YYYY` (slashes appear as each group completes; Backspace always deletes). Focus or the 44px calendar button opens a dialog: month and year selects (1900 to today), previous/next month, a 7-column day grid (44px cells, arrow keys move between days), Escape or a press outside closes it. Future days are disabled. `partial` fields (event dates) add "Month and year only" and "Year only" buttons that write `MM/YYYY` or `YYYY`. Tokens only (`--shadow-3`, `--z-menu`, `--color-action-primary`); the submitted value is the plain text, validated on the server (`parseDate`). Without JavaScript it is a plain text input. Tests: `tests/unit/date-field.test.tsx`.

## ListboxField (`Listbox/ListboxField.client.tsx`, Dec 2026, owner request)
The church's own dropdown: the SelectField anatomy (48px control, label, error in words) with a list of 44px options, optional search box, picture and short detail per option. Keyboard: Enter/Space/arrows open; arrows, Home, End move; Enter chooses; Escape closes; typing finds (without search). The value posts through a hidden input; without JavaScript a native select is rendered. Controlled (`value`, `onValueChange`). Used by every form (Dec 2026, owner request): public forms and the sermon filter, and staff screens. Without `value` it is uncontrolled (`defaultValue`). `SelectField` stays for the design-system gallery and as the fallback when no widget is given.

## PhoneField (`PhoneField/PhoneField.client.tsx`, Dec 2026, owner request)
Country dropdown (flag, name, calling code; Kuwait first) beside the national number. The calling code is not counted in the digit limit. Digits beyond the country's maximum cannot be typed or pasted; "+91 …" or "0091 …" pasted chooses the country; a domestic leading 0 is dropped. Incomplete or invalid numbers are explained on leaving the field; the server applies the same rules (`src/lib/phone-country.ts`, libphonenumber data; flags from `country-flag-icons`, loaded only in the browser). Posts `<name>` and `<name>Country`.

## IsoDateField (`TextField/IsoDateField.client.tsx`, Dec 2026, owner request)
Staff date and date-time entry: DateField with `allowFuture` (and a time input when `withTime`), posting `YYYY-MM-DD` or `YYYY-MM-DDTHH:mm` through a hidden input. Unfinished text is posted as typed so the server rejects it. Without JavaScript it is the native input.

## File choice (TextField `type="file"`)
The whole 48px field is the target; the browser's button inside it is secondary-button styled, centred; the chosen file name follows it.

## Minimal redesign components (24 Dec 2026, owner approval)
All in the gallery (`/[locale]/design-system`: "bands", "media-cards", "tracks"). Tests: `tests/unit/minimal-redesign.test.tsx`, `tests/unit/content-editor.test.tsx`, `tests/e2e/public-site.spec.ts`.

### ColorBand (`ColorBand/`)
Full-width flat colour area: `tone` `taupe` (openings), `strong` (header, footer, one feature band) or `subtle` (closing). The two dark tones set `data-on-dark`, which gives white text and a white focus ring. Buttons on it use `tone="inverse"` or `"band"`.

### Cutout (`Cutout/`)
A painted figure without background: `david`, `ruth`, `sister`, `check`. Two prepared WebP sizes each. `alt` is empty when it is decoration; `priority` only above the first scroll. The parent sets height and place.

### MediaCard (`MediaCard/`)
Card with a 16:9 or square picture, type line, title, the same title in the other language, facts and an action word. The title is the only link and covers the whole card; the action word and play mark are hidden from screen readers. Paintings and the built-in songs' thumbnails are decoration (empty alt); uploaded pictures carry the description staff wrote. `rowOnPhone` turns it into a list row on phones.

### CardRail (`CardRail/`)
One row of cards that scrolls sideways: a normal scroll area (touch, trackpad, keyboard) with two arrow buttons that appear only when there is more to see. Arrows at either end stay focusable with `aria-disabled`.

### TrackList (`TrackList/`)
Rows with a play mark, title, optional second line and length. Each row is one link, at least 44px high. Used for songs and for chapters of a sermon.

### PageMotion (`PageMotion/`)
Renders nothing; runs reveals and parallax for the attributes listed in `motion/motion.md`. Once per public page (in `PublicShell`).

### Dialog (`ConfirmDialog/Dialog.client.tsx`)
Modal for forms and picture lists, on the native `<dialog>`: title, lead, content, buttons (main action first), close button. Focus goes to the first field; Escape closes; focus returns to the opener. A sheet at the foot of the screen on phones; `wide` for lists. Use `ConfirmButton` for a plain yes/no; it now takes `cancelLabel` and `danger`.

### Requirement (`TextField/Requirement.tsx`)
The word "Required" or "Optional" at the end of a label row, shared by every field.

### PublicForm: `layout="sections"`, `next`, `full` (24 Dec 2026)
`layout="sections"` shows each group as a title with a two-column grid (one column on phones); `full` lets a field take the whole row. `next` sends the visitor to the page that confirms success.
