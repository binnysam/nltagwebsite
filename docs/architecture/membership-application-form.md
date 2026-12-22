# Membership application form: plan (for owner review; nothing built, nothing activated)

**Status:** plan written 21 Dec 2026 from the church's paper "Membership Application Form" (owner photo, 21 Dec 2026). The owner's request: visitors fill and submit the form online; the church receives it by email as a printable PDF; the data is stored so staff can remember and wish birthdays. Phase 4d is still *not authorised* until the decisions at the end are answered. No code, tables or migration exist.

## Principle
A **form, not accounts**: no public sign-up or login, no member dashboard. This reuses the existing forms machinery (`src/server/forms/*`: validation, abuse protection, encryption, notification, `NLTAG_PUBLIC_FORMS` mode, staff-only staging test) and the design-system `TextField`, `SelectField`, `CheckboxField`. The "Sign in" link stays staff-only.

## Fields (mirror the paper form exactly; labels in Tamil and English)
**Applicant:** name · gender (Male/Female) · marital status (Married/Single) · home address · phone (home, mobile) · email · birth date · salvation date · baptized date · Holy Spirit received date.
**Spouse (if married):** name · marriage date · birth date.
**Children (up to 6 rows, as on the paper):** name · date of birth · gender.
**Declaration + date:** the paper line "I hereby apply for membership of New Life Tamil Assemblies of God Church, Kuwait for me/and my family members whose names and details are given below" becomes a required checkbox plus the submission date. The wet signature becomes the checkbox (owner to confirm this is acceptable; the PDF can keep a blank "Signature" line for a printed countersign).
Dates are optional except birth date (D3); partial dates (day/month without year) allowed for old events.

## What happens on submit
1. Validate, abuse protection (same rate limits and honeypot as the other forms), save.
2. Store in the database (new tables, one migration, approval needed). Sensitive columns (address, phones, email, dates, children) encrypted with the existing data key, as prayer requests are.
3. Email the church mailbox a **printable PDF that looks like the paper form**, plus send the applicant a short "received" email (optional, D6).
4. Staff see the application in the admin (Church Admin only, optional Membership Team role), mark it **Received / Accepted / Declined**, and can print again.
5. Birthdays: a staff-only "Birthdays this month" list built from the stored dates. Wishes are sent by staff (no automatic emailing at first; automatic birthday email only on separate approval and only with consent, D5).

## PDF
A small PDF library is a new dependency (needs approval, cost: none, licence MIT-style). Alternative without a dependency: email a print-styled HTML attachment. Recommendation: PDF.

## Privacy and security (non-negotiable)
Birth dates, family and children's data are personal. Needs: a consent line and privacy wording on the form; privacy page updated (Tamil and English, owner approval; the current page says forms are off); data readable only by Church Admin (and any role the owner names); audit log on every view/export; retention and deletion rule; no children's data shown publicly; encrypted at rest as above; never in logs.

## Build order (each step a separate PR, owner approval in chat)
1. Owner answers D1-D8 below.
2. Migration (staging first, then production after a verified backup): application, spouse, child tables.
3. Form, validation, encryption, PDF email, admin list/detail/print, birthday list; tests; staging test with `NLTAG_PUBLIC_FORMS=staff`.
4. New Tamil strings `draft-review` and owner approval.
5. Production on only after the owner's go-ahead (`NLTAG_PUBLIC_FORMS=1`).

## Owner decisions (21 Dec 2026, in chat)
- **D1** One form for an individual and their family, as the paper form: yes.
- **D2** The declaration checkbox replaces the signature: yes.
- **D3** Required: name, gender, marital status, mobile, email, birth date, declaration (Claude's recommendation, accepted).
- **D4** Readable by the Church Admin **and** a new **Membership Team** role.
- **D5** Birthdays: staff list only (recommendation accepted). No automatic wish emails without a later approval and consent.
- **D6** The applicant gets a confirmation email: yes (fixed text only, nothing the applicant typed is echoed).
- **D7** Retention (owner: "you suggest and do as you recommend"): see below.
- **D8** Home address: yes, and it means the **native-country address** (people are mostly from other countries). The form also asks for the **place of residence in Kuwait** (area, free text). Both are extra to the paper form.
- **Approved:** the database migration (staging first; production only after a verified backup), a PDF library, and drafted privacy wording. **Not covered** by "approve all": merges (each asked in chat), any hPanel change, switching the form on in production, Tamil approval, and the two-factor rule for the new role.

## Design decisions (Claude, for the owner to see)
- **Own switch.** A new `NLTAG_MEMBERSHIP_FORM` (`1`; `staff` on staging only, refused in production) with the same fail-closed rules as `NLTAG_PUBLIC_FORMS`, plus `NLTAG_DATA_KEY` and `NLTAG_CHURCH_INBOX` required. Prayer, contact, testimony and gallery stay off in production: turning on membership must not open them. With the switch off nothing queries the new tables.
- **Birthdays vs encryption.** Name, address, phones, email and all dates are encrypted (AES-256-GCM, as prayer requests). So the birthday list can be built by month, the **birth month and day only (no year, no name)** are also stored in two plain small-number columns for the applicant, spouse and each child; the year stays encrypted. The list decrypts names only for the chosen month, in the app, and opening it is audited (`membership.birthdays_viewed`).
- **Retention.** Declined or withdrawn applications: deleted by staff after 12 months (the admin list marks them "due for deletion"). Accepted applications: kept while the person is a member; deleted on request or when they leave. Any record can be deleted by a Church Admin at once (audited, id only). The PDF emailed to the church mailbox is a copy outside the database: staff delete it from the mailbox on the same schedule, and the privacy page must say so.
- **PDF.** `pdfkit` (MIT, pure JavaScript, `npm audit` clean) with Noto Sans Tamil and Noto Sans, both SIL OFL, converted from the repo's woff2 files to TTF (pdfkit cannot subset woff2). A spike on 21 Dec 2026 rendered Tamil conjuncts and vowel signs correctly; Latin punctuation needs the Latin font, so text is split into Tamil and Latin runs. The header is transcribed from the paper form and must be confirmed by the owner; the AG logo is **not** reproduced unless the church supplies the file.
- **Two-factor for the Membership Team role.** Recommended **mandatory**, as for Church Admins, because the role can read addresses and children's birth dates. Owner to confirm.
- **Staged PRs:** (1) this plan and the recorded decisions; (2) migration `0005_membership` (additive only: tables and the Membership Team role value), permissions, service, validation, PDF and mail attachment, tests; (3) public page, admin list/detail/print and birthday list; (4) Tamil strings (`draft-review`) and privacy wording.

## Still needed from the owner
1. ~~Mandatory two-factor for Membership Team~~ Answered: yes (owner, 21 Dec 2026).
2. ~~Confirm the PDF header~~ Answered: header is correct (owner, 21 Dec 2026). Wording: "NEW LIFE TAMIL ASSEMBLIES OF GOD CHURCH, KUWAIT", "Southern District Council of the South India Assemblies of God", "(Registration No. 2701 of August 17, 1951, Bombay - Under the Societies Act of 1860)". This differs from the website's legal name; which is correct for the PDF?
3. ~~The retention rule above.~~ Approved (owner, 21 Dec 2026).
4. For production later: `NLTAG_DATA_KEY` (generate with `openssl rand -hex 32`, keep a copy somewhere safe: losing it loses the data), `NLTAG_CHURCH_INBOX` (the church mailbox address), `NLTAG_MEMBERSHIP_FORM=1`. Names only here; values are set by you in hPanel.

## Form rules after the first real application (UAT, 22 Dec 2026)
- **Names** (applicant, husband/wife, children): letters (Tamil and other scripts, including combining signs), spaces, `.` `'` `’` `-` only. No digits, emoji or other symbols. The husband/wife name is **optional** (the label says so; the server no longer requires it). A child row that was started still needs a name and a birth date, and both now say "Required".
- **Phones (replaced 22 Dec 2026, owner request):** a country selector (flag, name, calling code; Kuwait by default) and the national number. Digit limits and validity follow that country's mobile and fixed-line rules (libphonenumber data); the calling code is separate and not counted. Stored as one string `+965 50000000`, as before (`src/lib/phone-country.ts`, component spec in `docs/design-system/components/other-components.md`). Gender, marital status and child gender use the same custom dropdown.
- **Emoji** are refused in every text field (names, addresses, phones, email); digits and punctuation stay allowed in addresses.
- **After a failed send** nothing is lost: text, dates and every select (gender, marital status, each child's gender) keep their value. Cause of the old glitch: React ignores a changed `defaultValue` on a select and resets the form after each send, so selects went back to "Choose". Selects now keep their choice in the form's state and are mounted again after each send.
- **Messages:** a field's old error disappears as soon as it is filled in, and returns if it is emptied again; the browser's own English pop-ups are turned off for this form so every message is ours and in the page language.
- Two new messages (`form.error.name`, `form.error.emoji`): Tamil approved by the owner on 22 Dec 2026 (`membershipUatApprovedTamil`).

## Confirmation page and the applicant's own copy (UAT item 5, 22 Dec 2026)
- After sending, the form moves to `/{locale}/membership/sent`, which offers **Download your form (PDF)**. Without JavaScript the same button appears above the form instead.
- The download is allowed by a signed token (HMAC, its own purpose) naming one application, valid **30 minutes** (owner approval) and at most 5 times. No cookie, no account. The token travels after `#` in the address (never sent to the server or written to access logs) and is then **POSTed** to `/api/membership/pdf`. Anyone who has the address within the 30 minutes (for example on a shared phone) can download that form.
- A repeat of the same application (24 h) and refused bots get the confirmation with **no** download. Altered, expired or over-used links, deleted records and a switched-off form show "no longer available" (rendered by the server at `?expired=1`).
- Each download is audited (`membership.pdf_self_downloaded`, id only). Page and route: `no-store`, `noindex`, `no-referrer`.
- No new environment variable and no migration (the token uses `BETTER_AUTH_SECRET`).
