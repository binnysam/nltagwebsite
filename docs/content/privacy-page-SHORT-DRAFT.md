# Privacy page, short version for today's site (DRAFT, unpublished)

Status: draft by Claude, 20 Dec 2026. English only. Covers **only what the live site does today** (forms and gallery are off in production; when they open, use the longer `privacy-page-DRAFT.md` instead). Facts checked against the code on 20 Dec 2026: no analytics or tracking scripts, fonts are self-hosted, public pages set no cookies (`Set-Cookie` count 0 on the live homepage), YouTube loads only after "Play video", and the map is a plain link.

**Gaps for the church before publishing** (square brackets below):
1. ~~The church's exact legal or registered name.~~ Done: "New Life Tamil AG Church" (owner, 20 Dec 2026).
2. ~~Confirm no analytics or advertising will be added without updating this page first.~~ Done: no analytics (owner, 20 Dec 2026); update this page first if that ever changes.
3. **Still open:** confirm the hosting-logs sentence (the church's host is Hostinger; it keeps technical logs).
4. **Still open:** Tamil needs to be written and approved by the owner. Leave the Tamil title and body **empty** in the CMS; the page then appears in English only (see `privacy-page-cms-entry-DRAFT.md`).

## CMS entry
Admin → Pages → New page (Church Admin, signed in with two-factor): address `privacy`, English title `Privacy`, Tamil title and body empty, visibility Public, **Save draft**, then Publish after the gaps are filled.

## English body (Markdown, no HTML)

```markdown
New Life Tamil AG Church, in Kuwait, runs this website. This page says what the website does with information about you.

## When you visit
We do not use analytics, advertising or tracking tools. The public pages do not set cookies. Our fonts are served from this website, not from another company. Like most websites, our hosting provider may keep standard technical logs (for example, the address a request came from) to keep the site running and secure. [Church to confirm.]

## Videos and maps
Some sermon pages link to a video on YouTube. Nothing is loaded from YouTube until you press "Play video". The map on the Contact page is a plain link to Google Maps; nothing loads from Google until you follow it. YouTube and Google have their own privacy policies.

## Church staff sign-in
Only church staff who have been given an account can sign in. For them we keep an email address, a password (stored in a protected form, never as plain text), the details needed for two-factor sign-in, and a record of what each account did on the website. Signing in sets cookies that the sign-in needs; visitors never receive them.

## When you contact us
If you phone, email or message us on Facebook, we receive what you send and use it only to reply and to care for you. Email goes to the church mailbox, newlifetamilassembly@gmail.com. We do not sell or share your details. To ask us to correct or delete something you sent us, write to that address.

## Contact
Phone +965 66543900, +965 99285205 · Email newlifetamilassembly@gmail.com · Facebook facebook.com/nltagkwt/
```
