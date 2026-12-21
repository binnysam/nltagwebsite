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

## Decisions needed from the owner
- **D1** Is the form for individuals and families on one form (as the paper), yes?
- **D2** Is the checkbox declaration enough instead of a signature?
- **D3** Which fields are required (suggest: name, gender, marital status, mobile, email, birth date, declaration)?
- **D4** Who may read applications (Church Admin only, or also a named Membership Team)?
- **D5** Birthdays: staff list only, or also an automatic wish email later (needs consent)?
- **D6** Send the applicant a confirmation email?
- **D7** Retention: how long to keep declined applications, and what happens when someone leaves?
- **D8** Keep the home address? (the Church Family Directory plan excluded addresses; the paper form has it.)
- Also: privacy text wording and the PDF library, and approval for the migration.

This supersedes the "no applications" scope of `church-family-directory.md` once approved; the Directory plan stays the long-term staff register.
