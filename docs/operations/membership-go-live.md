# Membership application form: production go-live checklist (owner-run)

Status: prepared 21 Dec 2026. The form is merged but **off** in production (`/ta/membership` and `/en/membership` are 404). Nothing below is done until the owner ticks it. Names only; never paste values into chat.

## A. Before anything (owner decisions, no hPanel)
- [ ] **Tamil approved.** The 46 membership strings (`membership.*`, `nav.membership`, `form.error.date`) are Claude drafts: list in `docs/content/tamil-content-review.md` (section "pending"). Reply with approval or corrections; Claude then moves them to approved (`membershipApprovedTamil`) in a PR.
- [ ] **Privacy wording.** English approved 21 Dec. Tamil in `docs/content/privacy-membership-addition-DRAFT.md` needs approval. Paste the section into the `privacy` page (Admin → Pages), English first; Tamil only once approved. The page must say it **before** real applications arrive.
- [ ] **Who gets the Membership Team role** (names and the email each will sign in with). They need an account and must set up two-factor.

## B. Backup (nothing is migrated without it)
- [ ] hPanel → Backups: a fresh account backup (files and databases) exists. Write down its id.
- [ ] phpMyAdmin → Export → SQL of the production database, saved on your computer; open the end of the file and check it finishes with the last table's data. (Claude cannot verify a backup while the Hostinger connector is disconnected.)

## C. hPanel → Websites → nltagkuwait.com → Node.js → Environment variables
Production only. Check first (the deploy fails closed): `NLTAG_PUBLIC_FORMS` and `NLTAG_DEPLOYMENT` do **not** exist; `NLTAG_MEMBERSHIP_FORM` is not `staff` (production refuses it).
- [ ] `NLTAG_DATA_KEY` = output of `openssl rand -hex 32` (any computer with OpenSSL; or a 64-character random hex string). **Keep a safe copy outside hPanel (password manager). Losing it makes every stored application unreadable.** Production never had one: this is a new value.
- [ ] `NLTAG_CHURCH_INBOX` = the church mailbox that should receive the printable PDFs (the same address the SMTP account may send to; confirm it can receive large attachments).
- [ ] `NLTAG_APPROVED_PRODUCTION_MIGRATION=1` (temporary, step D).
- [ ] Do **not** yet set `NLTAG_MEMBERSHIP_FORM`.

## D. Migrate (one build)
1. Save the variables, then Deploy / redeploy `main` in hPanel.
2. Build log must show `Migrating database…` then `Migrations applied.` Migration `0005_membership` only adds two tables and the `MEMBERSHIP_TEAM` role value; no data is dropped. Send Claude the log lines or let it read them once the connector is reconnected.
3. **Remove** `NLTAG_APPROVED_PRODUCTION_MIGRATION` (the app restarts), so later builds do not migrate.
4. Check `/ta`, `/en`, `/api/health` are 200 and `/en/membership` is still 404.

## E. Switch on
- [ ] Add `NLTAG_MEMBERSHIP_FORM=1`; restart/redeploy.
- [ ] `/en/membership` and `/ta/membership` open; "Membership" link appears in the footer.
- [ ] Admin → Staff and roles: Church Admin grants **Membership Team**; each person sets up two-factor.
- [ ] **First test (yours):** submit one application with your own details; check the PDF arrives in the church mailbox (and its Tamil/English text), the confirmation email arrives at the address you typed, and the record shows in Admin → Membership. Then delete it (Church Admin) and delete the two emails.

## F. Roll back
Remove `NLTAG_MEMBERSHIP_FORM` and redeploy: the form is 404 again; stored applications stay encrypted. The migration is additive and harmless to leave. Restore the backup only if data is damaged.

## G. Running rules (approved 21 Dec 2026)
Declined applications are deleted after 12 months (the list shows "due for deletion"); accepted ones are kept while a member and deleted on request; a Church Admin can delete any record at once; staff delete the emailed PDF copy from the church mailbox on the same schedule. Birthdays: staff list only, no automatic emails.
