# Privacy page: membership application section (APPROVED 21 Dec 2026, not yet in the CMS)

Status: English and Tamil **approved by the owner in chat on 21 Dec 2026** ("Approve as drafted"); reproduce exactly, do not rephrase. Not yet pasted into the CMS (Church Admin action, see below). Needed **before** the membership form is switched on in production (`docs/architecture/membership-application-form.md`). Add as a new `##` section to the `privacy` CMS page (blank line after the heading). Paste both into the existing `privacy` page: Admin → Pages → `privacy` → add the English block at the end of the English body (after the "When you contact us" section, before "Contact") and the Tamil block at the same place in the Tamil body, each with a blank line after the `##` heading, then Save and Publish. Do this before the membership form is switched on.

Facts checked against the code: fields in `src/server/membership/validation.ts`; encrypted storage and retention in `docs/backend/data-and-auth.md` → "Membership application form"; owner decisions of 21 Dec 2026 (readers: Church Admin and Membership Team; birthdays for staff only, no automatic wish emails; confirmation email; declined applications deleted after 12 months).

## Addition for the applicant's own PDF copy (approved 22 Dec 2026, paste when PR #62 is live)
Add after the sentence that says only the Church Admin and Membership Team can read the application. Reproduce exactly.

- English: After you send the form, you can download your own copy for 30 minutes; anyone who has that page open or its address during that time can download it too.
- Tamil: படிவத்தை அனுப்பிய பிறகு, 30 நிமிடங்களுக்கு உங்கள் நகலைப் பதிவிறக்கலாம்; அந்த நேரத்தில் அந்தப் பக்கம் அல்லது அதன் முகவரி யாரிடம் இருந்தாலும் அவர்களும் பதிவிறக்க முடியும்.

## English (Markdown)

```markdown
## Membership application

If you fill in the membership application form, we receive what you enter: your name, gender, marital status, your address in your home country and where you live in Kuwait, phone numbers, email address, date of birth, your spouse's and children's names and dates of birth if you add them, and the dates of your salvation, baptism, Holy Spirit baptism and marriage if you give them. You confirm by ticking a declaration instead of signing.

The application is stored encrypted in our database and a printable copy (PDF) is emailed to the church mailbox. Only the Church Admin and the church's Membership Team, who sign in with two-factor, can read it. We use it to register you as a member, to contact you, and to remember birthdays so the church can wish you; staff look at the birthday list themselves and no automatic emails are sent. You receive one confirmation email that repeats nothing from your form.

We keep an accepted application while you are a member, and delete it when you ask. A declined application is deleted after 12 months. The emailed PDF copy sits in the church mailbox, outside the website's database, and staff delete it on the same schedule. To correct or delete your application, write to newlifetamilassembly@gmail.com. We do not sell or share your details.
```

## Tamil (approved)

```markdown
## உறுப்பினர் விண்ணப்பம்

உறுப்பினர் விண்ணப்பப் படிவத்தை நீங்கள் நிரப்பினால், நீங்கள் உள்ளிடுவதை நாங்கள் பெறுகிறோம்: உங்கள் பெயர், பாலினம், திருமண நிலை, உங்கள் சொந்த நாட்டிலுள்ள முகவரி, குவைத்தில் நீங்கள் வசிக்கும் இடம், தொலைபேசி எண்கள், மின்னஞ்சல் முகவரி, பிறந்த தேதி, நீங்கள் சேர்த்தால் உங்கள் துணைவர் மற்றும் பிள்ளைகளின் பெயர்கள் மற்றும் பிறந்த தேதிகள், நீங்கள் தந்தால் உங்கள் இரட்சிப்பு, ஞானஸ்நானம், பரிசுத்த ஆவியின் அபிஷேகம், திருமணம் ஆகியவற்றின் தேதிகள். கையொப்பமிடுவதற்குப் பதிலாக ஓர் உறுதிமொழியில் டிக் செய்து உறுதிப்படுத்துகிறீர்கள்.

விண்ணப்பம் எங்கள் தரவுத்தளத்தில் குறியாக்கம் செய்யப்பட்டுச் சேமிக்கப்படுகிறது; அச்சிடத்தக்க நகல் (PDF) சபையின் அஞ்சல்பெட்டிக்கு மின்னஞ்சலாக அனுப்பப்படுகிறது. இரண்டு-படி சரிபார்ப்புடன் உள்நுழையும் சபை நிர்வாகியும் சபையின் உறுப்பினர் குழுவும் மட்டுமே இதைப் படிக்க முடியும். உங்களை உறுப்பினராகப் பதிவு செய்யவும், உங்களைத் தொடர்புகொள்ளவும், சபை உங்களை வாழ்த்துவதற்காகப் பிறந்தநாட்களை நினைவில் வைக்கவும் இதைப் பயன்படுத்துகிறோம்; ஊழியர்களே பிறந்தநாள் பட்டியலைப் பார்க்கிறார்கள், தானியங்கி மின்னஞ்சல்கள் அனுப்பப்படுவதில்லை. உங்கள் படிவத்திலிருந்து எதையும் திரும்பச் சொல்லாத ஒரு உறுதிப்படுத்தல் மின்னஞ்சலை நீங்கள் பெறுவீர்கள்.

ஏற்றுக்கொள்ளப்பட்ட விண்ணப்பத்தை நீங்கள் உறுப்பினராக இருக்கும் வரை வைத்திருக்கிறோம்; நீங்கள் கேட்டால் நீக்குவோம். நிராகரிக்கப்பட்ட விண்ணப்பம் 12 மாதங்களுக்குப் பிறகு நீக்கப்படும். மின்னஞ்சலாக அனுப்பப்பட்ட PDF நகல் இணையதளத்தின் தரவுத்தளத்துக்கு வெளியே சபையின் அஞ்சல்பெட்டியில் இருக்கும்; ஊழியர்கள் அதை அதே அட்டவணையில் நீக்குவார்கள். உங்கள் விண்ணப்பத்தைத் திருத்தவோ நீக்கவோ newlifetamilassembly@gmail.com முகவரிக்கு எழுதுங்கள். உங்கள் விவரங்களை நாங்கள் விற்பதில்லை, பகிர்வதும் இல்லை.
```
