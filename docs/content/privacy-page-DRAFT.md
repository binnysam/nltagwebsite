# DRAFT — NOT PUBLISHED — for church review and a legal check

Status: draft by Claude, 10 Dec 2026, refreshed against the staging build `7eddb88`. English only; Tamil must be written and approved by the owner (new Tamil strings start as draft-review). Nothing here is published. Square brackets [ ] are gaps the church must fill or confirm. Every statement is taken from how the site is built (src/server/forms, docs/backend, roadmap); anything not confirmed in code or by the owner is marked UNVERIFIED. This is not legal advice: Kuwait data-protection obligations need a qualified adviser before forms go live.

---

# Privacy

*New Life Tamil AG Church, Kuwait ([exact legal/registered name — CONTENT REQUIRED]) runs this website. This page explains what we collect when you use the forms, who sees it, and how to ask us to delete it.*

## What this website collects
**Browsing.** The code contains no analytics or tracking scripts today (searched 10 Dec). [Owner to confirm none will be added; if one is, this page and a consent notice must change first.] Visitors receive no cookies. The public pages need no sign-in. Signing in is only for church staff; staff accounts use a session cookie and, if you choose "remember this browser", a cookie for up to 30 days.

**Prayer requests** (only when the form is open). You write a request. Your name and contact are optional. You tick a box to agree. The request is stored encrypted. Only the Church Admin and the prayer team can read it. It is never published. We keep a request for up to 12 months, then it is deleted, or sooner if you ask. [PROPOSED retention, owner decision D9] If you ask us to contact you, we use the contact detail you gave.

**Contact messages.** Name, email, subject and message (phone optional). Only the Church Admin can read them (checked on staging 10 Nov: Content Editor and Prayer Team get a 404). We keep messages for up to 12 months after the matter is closed, then delete them, or sooner if you ask. [PROPOSED, D9]

**Testimonies.** Title, your testimony, the way you want your name shown, and optional private contact details. We read every testimony before anything is published. Nothing is published automatically. We publish only if you agreed to it on the form, we may edit for length and clarity, and we use the name you chose. Contact details are never published. A testimony we decide not to publish is deleted after 90 days. [PROPOSED, D9]

**Photos.** Photos in the gallery are published only with recorded permission. Location and camera details are removed from the copies we publish. We publish photos that show identifiable children only with a parent's or guardian's permission. [PROPOSED, D15]

**Videos and maps.** YouTube videos load only when you press play. No map is loaded today. If a map is added later, it will load only when you choose to show it.

## What we do not do
We do not sell or share your details. We do not use third-party spam services (no captcha). The forms use a hidden field, a time check, a duplicate check and a daily ceiling instead. We do not store your IP address on the forms. [UNVERIFIED wording: while `CLIENT_IP_SOURCE` stays unset the site resolves no visitor address at all; if the owner later turns it on, the staff audit log may record an address for staff sign-in and admin actions. Re-check this sentence before that change.]

## Email notices
When a prayer request arrives, the church receives a notice that says a request was received and a link to sign in. It does not contain your words. [Owner to confirm which inbox receives these notices.]

## Your choices
Ask us to correct or delete what you sent: email newlifetamilassembly@gmail.com. We aim to reply within 30 days. [PROPOSED response time; owner to confirm]. Prayer requests and messages can be deleted permanently by a Church Admin. Published testimonies can be unpublished.

## Who can see what
Church Admin: everything above. Prayer team: prayer requests only. Content editors: testimonies without contact details, never prayer requests or contact messages (checked on staging). Every staff opening of a request is recorded in an audit log (no message text).

## Contact
Phone +965 66543900, +965 99285205 · Email newlifetamilassembly@gmail.com · Facebook facebook.com/nltagkwt/ (as supplied by the owner 9 Dec 2026).

---

# DRAFT consent texts (the current staging wording is already in the site and is draft-review for Tamil; no change proposed unless the church or adviser asks)

Prayer: "I agree that the Church Admin and the prayer team may read this request and keep it until it is deleted."
Testimony 1: "I agree that the church may publish this testimony, edited for length and clarity, with the name I chose."
Testimony 2: "I have not included private details about other people without their permission."
Proposed additions for the legal adviser to judge (not implemented): a link to this page next to each consent; the retention period once D9 is decided; a plain statement that the form is open to anyone with the address only when the owner turns it on.

# Open points for the owner
1. Legal entity name and a data contact. 2. D8/D9/D15 decisions. 3. Whether analytics will be used. 4. Tamil version. 5. Whether the audit hash wording is acceptable. 6. Where the page lives (CMS page, slug e.g. /privacy) and that forms stay closed until it is approved and published.
