# Consent lines: Tamil draft (DRAFT, `draft-review`, not in the site, not in the approval record)

Status: draft by Claude, 10 Dec 2026, for the owner (and a Tamil-speaking reviewer) to correct and approve. **Update 10 Dec 2026 (owner: "make the consent line code change"):** items 1 and 2 are now in the code (Tamil still `draft-review`; prayer consent version `p-2026-12`; ). The optional sentence in item 3 was added on 10 Dec 2026 at the owner's request (testimony consent version `t-2026-12`, so both `t-` and `p-` versions moved). Approval of the Tamil and of the 12-month retention (D9) is still pending; do not publish to the public until given. Tamil starts as `draft-review`; owner-supplied Tamil is never rephrased. It follows the privacy page draft (`privacy-page-cms-entry-DRAFT.md`, `privacy-page-tamil-DRAFT.md`) and uses the same terms (சபை நிர்வாகி, ஜெபக் குழு, ஜெப விண்ணப்பம், சாட்சி). This is not legal advice; a legal adviser should read the final wording.

## Why change anything
The consent lines now on staging already have Tamil (draft-review, flagged "needs careful review"). One of them no longer matches the privacy page: the prayer consent says the request is kept "until it is deleted", while the privacy page proposes **12 months, then deleted** (D9, not yet approved). A consent line must say what the page says. Everything else can stay as it is.

## Current vs proposed

### 1. Prayer request consent (`prayer.consent`, consent version `p-2026-11`) — change proposed
| | English | Tamil |
|---|---|---|
| Current | I agree that the Church Admin and the prayer team may read this request and keep it until it is deleted. | சபை நிர்வாகியும் ஜெபக் குழுவும் இந்த விண்ணப்பத்தை வாசிக்கவும், நீக்கப்படும் வரை வைத்திருக்கவும் சம்மதிக்கிறேன். |
| **Proposed** | I agree that the Church Admin and the prayer team may read this request and keep it for up to 12 months, unless I ask for it to be deleted sooner. | சபை நிர்வாகியும் ஜெபக் குழுவும் இந்த விண்ணப்பத்தை வாசிக்கவும், நான் முன்கூட்டியே நீக்கக் கேட்காதவரை அதிகபட்சம் 12 மாதங்கள் வைத்திருக்கவும் சம்மதிக்கிறேன். |

### 2. Contact form notice (`contactForm.privacy`, not a tick box) — change proposed
| | English | Tamil |
|---|---|---|
| Current | We use these details only to reply to you. They are kept by the church and never published. | உங்களுக்குப் பதிலளிக்க மட்டுமே இந்த விவரங்களைப் பயன்படுத்துகிறோம். இவை சபையால் வைத்திருக்கப்படும்; ஒருபோதும் வெளியிடப்படாது. |
| **Proposed** | We use these details only to reply to you. The church keeps them for up to 12 months after the matter is closed, and never publishes them. | உங்களுக்குப் பதிலளிக்க மட்டுமே இந்த விவரங்களைப் பயன்படுத்துகிறோம். விஷயம் முடிந்த பிறகு அதிகபட்சம் 12 மாதங்கள் சபை அவற்றை வைத்திருக்கும்; ஒருபோதும் வெளியிடாது. |

### 3. Testimony publication consent (`testimonyForm.consentPublish`, `t-2026-11`) — optional addition
| | English | Tamil |
|---|---|---|
| Current (keep if you prefer) | I agree that the church may publish this testimony, edited for length and clarity, with the name I chose. | நான் தேர்ந்தெடுத்த பெயருடன், நீளம் மற்றும் தெளிவுக்காகத் திருத்தப்பட்டு, இந்தச் சாட்சியைச் சபை வெளியிடச் சம்மதிக்கிறேன். |
| **Optional** | I agree that the church may publish this testimony, edited for length and clarity, with the name I chose. I can ask for it to be removed at any time. | நான் தேர்ந்தெடுத்த பெயருடன், நீளம் மற்றும் தெளிவுக்காகத் திருத்தப்பட்டு, இந்தச் சாட்சியைச் சபை வெளியிடச் சம்மதிக்கிறேன். இதை வெளியீட்டிலிருந்து நீக்கும்படி நான் எப்போது வேண்டுமானாலும் கேட்கலாம். |

### 4. Testimony "no private details about others" (`testimonyForm.consentOthers`) — no change
English: I have not included private details about other people without their permission. Tamil (current): மற்றவர்களின் அனுமதி இல்லாமல் அவர்களைப் பற்றிய தனிப்பட்ட விவரங்களை நான் சேர்க்கவில்லை.

### 5. Privacy link label (`form.privacyLink`, already on staging) — no change
How we use your details / உங்கள் விவரங்களை நாங்கள் எவ்வாறு பயன்படுத்துகிறோம்

## Code consequences if approved (not done)
- Each submission stores the consent version it agreed to (`CONSENT_VERSION` in `src/server/forms/service.ts`). Changing the prayer or testimony wording needs a new version (for example `p-2026-12`, `t-2026-12`) so old submissions keep the wording they actually saw. Existing staging test records are unaffected.
- The strings change in `src/content/ui-strings.ts`; the Tamil stays `draft-review` and is listed in `tests/unit/tamil-review.test.ts` until you approve it.
- The retention wording depends on D9. If you change 12 months, change items 1 and 2 and the privacy page together. Nothing deletes automatically today (a Church Admin deletes by hand), so the church must be able to keep the promise before these lines go live.

## Decisions for the owner
1. Approve or correct the Tamil in items 1–3.
2. Confirm D9 (12 months for prayer requests and contact messages).
3. Choose whether to add the optional sentence in item 3.
4. Say when I may make the code change (new consent versions, strings).
