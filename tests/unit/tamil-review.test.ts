// @vitest-environment node
import { readFileSync } from "node:fs";
import { buildTamilReview, reviewItems, REVIEW_SHEET } from "../../scripts/tamil-review.ts";
import { uiStrings } from "@/content/ui-strings";
import { schedule } from "@/content/schedule";
import {
  ownerSuppliedTamil,
  gate0ConfirmedTamil,
  phase5ApprovedTamil,
  phase4bApprovedTamil,
  phase6bApprovedTamil,
  phaseAApprovedTamil,
  seoApprovedTamil,
  launchApprovedTamil,
  d9ApprovedTamil,
  membershipApprovedTamil,
  membershipUatApprovedTamil,
  redesignApprovedTamil,
} from "@/content/tamil-approvals";

/**
 * Owner sign-off of 1 Nov 2026. The 22 owner-supplied strings are written out again here,
 * character for character, so a change in either place fails the test. Never "fix" them.
 */
const OWNER_SUPPLIED: Record<string, string> = {
  "schedule.main-worship": "சபை ஆராதனை",
  "schedule.sunday-school": "ஞாயிறு பள்ளி",
  "schedule.fasting-prayer": "உபவாச ஆராதனை",
  "schedule.cottage-meeting": "வீட்டு ஜெபக்கூட்டம்",
  "schedule.ladies-meeting": "ஸ்திரீகள் ஜெபக்கூட்டம்",
  "schedule.special-meetings": "விசேஷ ஆராதனைகள்",
  "preview.heroTitle": "புது வாழ்வு தமிழ் AG சபை",
  "nav.home": "முகப்பு",
  "nav.about": "சபை வரலாறு",
  "nav.worshipTimes": "ஆராதனை ஒழுங்குமுறை",
  "nav.sermons": "தேவ செய்திகள்",
  "nav.contact": "தொடர்பு கொள்ள",
  "nav.menu": "மெனு",
  "nav.closeMenu": "மெனுவை மூடு",
  "nav.primary": "முதன்மை பக்கம்",
  "nav.skipToContent": "முதன்மை பகுதிக்கு செல்லவும்",
  "cta.joinFriday": "ஆராதனையில் இணைந்துகொள்ளுங்கள்",
  "lang.label": "மொழி",
  "hero.pause": "பின்னணி அசைவை நிறுத்து",
  "hero.play": "பின்னணி அசைவை தொடங்கு",
  "verse.today": "இன்றைய தேவ வசனம்",
  "verse.placeholderChip": "மாதிரி",
};

/**
 * Phase 5 public-site wording, approved by the owner on 2 Nov 2026 exactly as shown in PR #8.
 * Written out again here, character for character, so a change in either place fails the test.
 */
const PHASE5_APPROVED: Record<string, string> = {
  "nav.ministries": "ஊழியங்கள்",
  "nav.testimonies": "சாட்சிகள்",
  "footer.nav": "இணையதள இணைப்புகள்",
  "section.announcements": "அறிவிப்புகள்",
  "section.specialMeetings": "வரவிருக்கும் விசேஷ ஆராதனைகள்",
  "section.visit": "எங்களைச் சந்திக்க வாருங்கள்",
  "section.comingSoon": "இந்தப் பகுதி விரைவில் புதுப்பிக்கப்படும்.",
  "action.viewAll": "அனைத்தையும் காண்க",
  "action.readMore": "மேலும் வாசிக்க",
  "sermon.watch": "தேவ செய்தியைப் பார்க்க",
  "testimony.anonymous": "பெயர் குறிப்பிடப்படவில்லை",
  "ministry.contact": "தொடர்பு கொள்ள",
  "special.location.tba": "இடம் பின்னர் அறிவிக்கப்படும்",
  "visit.where": "நாங்கள் கூடும் இடம்",
  "visit.when": "சபை ஆராதனை",
};

/**
 * Phase 4b account/email (38) and Phase 6b two-factor (45) wording, approved by the owner on 2 Nov 2026
 * exactly as shown in the Phase 6b report for PR #10. Written out again here, character for character,
 * so a change in either place fails the test.
 */
const PHASE4B_APPROVED: Record<string, string> = {
  "auth.signIn.title": "உள்நுழைக",
  "auth.signUp.title": "கணக்கை உருவாக்குக",
  "auth.field.name": "முழுப் பெயர்",
  "auth.field.email": "மின்னஞ்சல் முகவரி",
  "auth.field.password": "கடவுச்சொல்",
  "auth.field.newPassword": "புதிய கடவுச்சொல்",
  "auth.passwordHint": "குறைந்தது 10 எழுத்துகள்.",
  "auth.submit.signIn": "உள்நுழைக",
  "auth.submit.signUp": "கணக்கை உருவாக்கு",
  "auth.forgot.link": "கடவுச்சொல்லை மறந்துவிட்டீர்களா?",
  "auth.forgot.title": "கடவுச்சொல்லை மீட்டமைக்கவும்",
  "auth.forgot.submit": "மீட்டமைப்பு இணைப்பை அனுப்பு",
  "auth.forgot.sent": "அந்த முகவரிக்கு கணக்கு இருந்தால், ஒரு இணைப்பை அனுப்பியுள்ளோம். அது 1 மணி நேரம் செல்லுபடியாகும்.",
  "auth.signUp.sent": "உங்கள் மின்னஞ்சலைப் பாருங்கள். இந்த முகவரியைப் பதிவு செய்ய முடிந்தால், சரிபார்ப்பு இணைப்பை அனுப்பியுள்ளோம். அது 24 மணி நேரம் செல்லுபடியாகும்.",
  "auth.reset.title": "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்",
  "auth.reset.submit": "புதிய கடவுச்சொல்லைச் சேமி",
  "auth.reset.done": "உங்கள் கடவுச்சொல் மாற்றப்பட்டது. மீண்டும் உள்நுழையவும்.",
  "auth.reset.invalid": "இந்த இணைப்பு செல்லாதது அல்லது காலாவதியானது. புதிய இணைப்பைக் கோருங்கள்.",
  "auth.verify.title": "மின்னஞ்சல் சரிபார்ப்பு",
  "auth.verify.done": "உங்கள் மின்னஞ்சல் முகவரி சரிபார்க்கப்பட்டது.",
  "auth.verify.pending": "உள்நுழைவதற்கு முன் உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும். புதிய இணைப்பை அனுப்பியுள்ளோம்.",
  "auth.error.invalid": "மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது.",
  "auth.error.rateLimited": "அதிகமான முயற்சிகள். சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
  "auth.error.generic": "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்.",
  "auth.error.passwordShort": "குறைந்தது 10 எழுத்துகளைப் பயன்படுத்தவும்.",
  "auth.noAccount": "புதியவரா? கணக்கை உருவாக்குங்கள்",
  "auth.haveAccount": "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழைக",
  "account.title": "உங்கள் கணக்கு",
  "account.sessions": "உள்நுழைந்துள்ள சாதனங்கள்",
  "account.thisDevice": "இந்தச் சாதனம்",
  "account.signOut": "வெளியேறு",
  "account.signOutOthers": "மற்ற சாதனங்களிலிருந்து வெளியேறு",
  "email.verify.subject": "உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும்",
  "email.verify.body": "உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 24 மணி நேரம் செல்லுபடியாகும்.",
  "email.reset.subject": "உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்",
  "email.reset.body": "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 1 மணி நேரம் செல்லுபடியாகும்.",
  "email.ignore": "நீங்கள் இதைக் கோரவில்லை என்றால், இந்த மின்னஞ்சலைப் புறக்கணிக்கலாம்.",
  "email.footer": "இந்தச் செய்தி {church} இணையதளத்தால் தானாக அனுப்பப்பட்டது.",
};

const PHASE6B_APPROVED: Record<string, string> = {
  "twoFactor.title": "இரு-படி உள்நுழைவு",
  "twoFactor.lead": "ஒவ்வொரு முறை உள்நுழையும்போதும், உங்கள் கைப்பேசியிலுள்ள அங்கீகரிப்புச் செயலியிலிருந்து ஒரு குறியீட்டையும் உள்ளிடுவீர்கள்.",
  "twoFactor.required": "சபை நிர்வாகிகள் நிர்வாகப் பகுதியைப் பயன்படுத்தும் முன் இரு-படி உள்நுழைவை இயக்க வேண்டும்.",
  "twoFactor.status.on": "இரு-படி உள்நுழைவு இயக்கத்தில் உள்ளது.",
  "twoFactor.status.off": "இரு-படி உள்நுழைவு இயக்கத்தில் இல்லை.",
  "twoFactor.step1": "படி 1 / 3: உங்கள் கடவுச்சொல்லை உறுதிப்படுத்தவும்",
  "twoFactor.continue": "தொடரவும்",
  "twoFactor.step2": "படி 2 / 3: உங்கள் அங்கீகரிப்புச் செயலியில் NLTAG-ஐச் சேர்க்கவும்",
  "twoFactor.step2.help": "Google Authenticator அல்லது Microsoft Authenticator போன்ற அங்கீகரிப்புச் செயலியில் இந்த QR குறியீட்டை ஸ்கேன் செய்யவும். ஸ்கேன் செய்ய முடியவில்லை என்றால், அமைப்பு விசையைச் செயலியில் தட்டச்சு செய்யவும்.",
  "twoFactor.qr.label": "அங்கீகரிப்புச் செயலியில் NLTAG-ஐச் சேர்க்கும் QR குறியீடு",
  "twoFactor.setupKey": "அமைப்பு விசை",
  "twoFactor.step3": "படி 3 / 3: உங்கள் மீட்புக் குறியீடுகளைச் சேமித்து உறுதிப்படுத்தவும்",
  "twoFactor.recovery.help": "உங்கள் கைப்பேசி தொலைந்தால், இந்தக் குறியீடுகள் ஒவ்வொன்றையும் கொண்டு ஒருமுறை உள்நுழையலாம். இவற்றை அச்சிடவும் அல்லது பாதுகாப்பான இடத்தில் வைக்கவும். இவை இப்போது மட்டுமே காட்டப்படும்.",
  "twoFactor.recovery.listLabel": "உங்கள் மீட்புக் குறியீடுகள்",
  "twoFactor.recovery.download": "குறியீடுகளை உரைக் கோப்பாகப் பதிவிறக்கு",
  "twoFactor.recovery.saved": "என் மீட்புக் குறியீடுகளைப் பாதுகாப்பான இடத்தில் சேமித்துவிட்டேன்.",
  "twoFactor.recovery.savedRequired": "உங்கள் மீட்புக் குறியீடுகளைச் சேமித்ததை உறுதிப்படுத்தவும்.",
  "twoFactor.field.code": "செயலியிலுள்ள 6 இலக்கக் குறியீடு",
  "twoFactor.confirm.submit": "இரு-படி உள்நுழைவை இயக்கு",
  "twoFactor.enabled.done": "இரு-படி உள்நுழைவு இப்போது இயக்கத்தில் உள்ளது. உங்கள் மற்ற சாதனங்களிலிருந்து வெளியேற்றப்பட்டுள்ளீர்கள்.",
  "twoFactor.recovery.title": "மீட்புக் குறியீடுகள்",
  "twoFactor.recovery.remaining": "பயன்படுத்தப்படாத மீட்புக் குறியீடுகள்: 10-இல் {n}.",
  "twoFactor.regenerate.help": "புதிய குறியீடுகளை உருவாக்கினால், உங்கள் பழைய மீட்புக் குறியீடுகள் அனைத்தும் செயலிழக்கும். உங்கள் கடவுச்சொல்லையும் செயலியிலுள்ள தற்போதைய குறியீட்டையும் உள்ளிடவும்.",
  "twoFactor.regenerate.submit": "புதிய மீட்புக் குறியீடுகளை உருவாக்கு",
  "twoFactor.regenerate.done": "புதிய மீட்புக் குறியீடுகள் தயார். உங்கள் பழைய குறியீடுகள் இனி செயல்படாது.",
  "twoFactor.disable.title": "இரு-படி உள்நுழைவை நிறுத்து",
  "twoFactor.disable.help": "கைப்பேசியை மாற்றும்போது இதைப் பயன்படுத்தவும்: இதை நிறுத்தி, புதிய கைப்பேசியில் மீண்டும் அமைக்கவும். இது நிறுத்தப்பட்டிருக்கும்போது சபை நிர்வாகி நிர்வாகப் பகுதியைப் பயன்படுத்த முடியாது.",
  "twoFactor.disable.submit": "இரு-படி உள்நுழைவை நிறுத்து",
  "twoFactor.disable.done": "இரு-படி உள்நுழைவு நிறுத்தப்பட்டது.",
  "twoFactor.field.currentCode": "செயலியிலுள்ள குறியீடு அல்லது ஒரு மீட்புக் குறியீடு",
  "twoFactor.challenge.title": "உங்கள் உள்நுழைவுக் குறியீட்டை உள்ளிடவும்",
  "twoFactor.challenge.lead": "உங்கள் அங்கீகரிப்புச் செயலியைத் திறந்து, NLTAG-க்குக் காட்டப்படும் 6 இலக்கக் குறியீட்டை உள்ளிடவும்.",
  "twoFactor.field.recoveryCode": "மீட்புக் குறியீடு",
  "twoFactor.recovery.hint": "ஒவ்வொரு மீட்புக் குறியீடும் ஒருமுறை மட்டுமே செயல்படும்.",
  "twoFactor.useRecovery": "அதற்குப் பதிலாக மீட்புக் குறியீட்டைப் பயன்படுத்து",
  "twoFactor.useApp": "அதற்குப் பதிலாக அங்கீகரிப்புச் செயலியைப் பயன்படுத்து",
  "twoFactor.verify": "சரிபார்",
  "twoFactor.error.code": "அந்தக் குறியீடு சரியானதல்ல. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
  "twoFactor.error.expired": "இந்த உள்நுழைவு காலாவதியானது அல்லது அதிக முயற்சிகள் செய்யப்பட்டன. மீண்டும் உள்நுழையவும்.",
  "twoFactor.error.locked": "பல தவறான குறியீடுகள். 15 நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",
  "twoFactor.error.password": "கடவுச்சொல் சரியானதல்ல.",
  "twoFactor.error.fresh": "உங்கள் பாதுகாப்பிற்காக, இரு-படி உள்நுழைவை மாற்றும் முன் வெளியேறி மீண்டும் உள்நுழையவும்.",
  "account.twoFactor.setUp": "இரு-படி உள்நுழைவை அமைக்கவும்",
  "account.twoFactor.manage": "இரு-படி உள்நுழைவை நிர்வகிக்கவும்",
  "account.back": "உங்கள் கணக்குக்குத் திரும்பு",
};

/** Still awaiting owner review: shown only when Google sign-in is configured (it is not). */
// Awaiting owner review: Google sign-in (shown only if configured) and the sign-in throttle alert
// email (PR #11 follow-up, Nov 2026; sent in English only until its Tamil is confirmed).
/**
 * Membership application strings approved on 21 Dec 2026 ("Approve all as is"). Written out again
 * here, character for character, so a change in either place fails the test.
 */
const MEMBERSHIP_UAT_APPROVED: Record<string, string> = {
  "form.error.name": "எழுத்துகளை மட்டும் பயன்படுத்தவும். இடைவெளி, புள்ளி, ஒற்றை மேற்கோள் குறி, இணைப்புக் கோடு ஆகியவை அனுமதிக்கப்படும்.",
  "form.error.emoji": "எமோஜி மற்றும் குறியீடுகளை நீக்கவும்.",
  "membership.sent.download": "உங்கள் படிவத்தைப் பதிவிறக்கவும் (PDF)",
  "membership.sent.note": "30 நிமிடங்களுக்குள் பதிவிறக்கலாம். இந்தக் கோப்பில் உங்கள் தனிப்பட்ட விவரங்கள் உள்ளன, எனவே பாதுகாப்பாக வைத்திருங்கள்.",
  "membership.sent.expired": "இப்போது பதிவிறக்க இயலாது. உங்கள் விண்ணப்பம் கிடைத்துள்ளது; பிரதி தேவைப்பட்டால் சபையிடம் கேளுங்கள்.",
  "membership.phone.country": "நாட்டுக் குறியீடு",
  "membership.phone.search": "நாட்டைத் தேடுக",
  "membership.phone.none": "நாடு எதுவும் கிடைக்கவில்லை",
  "form.error.phoneIncomplete": "தொலைபேசி எண் முழுமையாக இல்லை.",
  "form.error.phoneTooLong": "தேர்ந்தெடுத்த நாட்டுக்கு இலக்கங்கள் அதிகமாக உள்ளன.",
};

const MEMBERSHIP_APPROVED: Record<string, string> = {
  "nav.membership": "உறுப்பினர் விண்ணப்பம்",
  "membership.title": "சபை உறுப்பினர் விண்ணப்பம்",
  "membership.lead": "குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபையின் உறுப்பினராக, உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் விண்ணப்பிக்க இந்தப் படிவத்தைப் பயன்படுத்துங்கள். எங்கள் சபைக் குழு இதை வாசித்து உங்களைத் தொடர்புகொள்ளும்.",
  "membership.dateHint": "தேதியை எழுதுங்கள் (சாய்கோடுகள் தாமாகவே வரும்) அல்லது நாள்காட்டியிலிருந்து தேர்ந்தெடுங்கள்.",
  "membership.eventDateHint": "தேதியை எழுதுங்கள் அல்லது நாள்காட்டியிலிருந்து தேர்ந்தெடுங்கள். நாள் நினைவில் இல்லையெனில் நாள்காட்டியில் \"மாதம், ஆண்டு மட்டும்\" அல்லது \"ஆண்டு மட்டும்\" என்பதைத் தேர்ந்தெடுங்கள்.",
  "membership.child.addFirst": "பிள்ளையைச் சேர்க்கவும்",
  "membership.child.addMore": "மேலும் சேர்க்கவும்",
  "membership.child.remove": "நீக்கு",
  "membership.date.open": "தேதியைத் தேர்ந்தெடுக்கவும்",
  "membership.date.dialog": "நாள்காட்டி",
  "membership.date.previous": "முந்தைய மாதம்",
  "membership.date.next": "அடுத்த மாதம்",
  "membership.date.month": "மாதம்",
  "membership.date.year": "ஆண்டு",
  "membership.date.close": "நாள்காட்டியை மூடு",
  "membership.date.monthOnly": "மாதம், ஆண்டு மட்டும்",
  "membership.date.yearOnly": "ஆண்டு மட்டும்",
  "membership.section.you": "உங்களைப் பற்றி",
  "membership.section.spouse": "மனைவி / கணவர்",
  "membership.section.children": "பிள்ளைகள் (அதிகபட்சம் 6)",
  "membership.section.declaration": "உறுதிமொழி",
  "membership.child": "பிள்ளை {n}",
  "membership.choose": "தேர்ந்தெடுக்கவும்",
  "membership.field.name": "பெயர்",
  "membership.field.gender": "பாலினம்",
  "membership.gender.male": "ஆண்",
  "membership.gender.female": "பெண்",
  "membership.field.marital": "திருமண நிலை",
  "membership.marital.married": "திருமணமானவர்",
  "membership.marital.single": "திருமணமாகாதவர்",
  "membership.field.homeAddress": "வீட்டு முகவரி (உங்கள் சொந்த நாட்டில்)",
  "membership.field.homeAddressHint": "உங்கள் சொந்த நாட்டிலுள்ள நிரந்தர முகவரி.",
  "membership.field.kuwaitResidence": "குவைத்தில் நீங்கள் வசிக்கும் இடம்",
  "membership.field.kuwaitResidenceHint": "பகுதி அல்லது நகரம்.",
  "membership.field.phoneHome": "வீட்டுத் தொலைபேசி",
  "membership.field.phoneMobile": "கைப்பேசி எண்",
  "membership.field.email": "மின்னஞ்சல் முகவரி",
  "membership.field.birth": "பிறந்த தேதி",
  "membership.field.salvation": "இரட்சிப்பு பெற்ற தேதி",
  "membership.field.baptized": "ஞானஸ்நானம் பெற்ற தேதி",
  "membership.field.holySpirit": "பரிசுத்த ஆவியைப் பெற்ற தேதி",
  "membership.field.marriage": "திருமண தேதி",
  "membership.consent": "இந்த விவரங்கள் உண்மையானவை என்று உறுதிப்படுத்துகிறேன். எனக்காகவும் இங்கு குறிப்பிட்டுள்ள என் குடும்ப உறுப்பினர்களுக்காகவும் குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபையின் உறுப்பினராக விண்ணப்பிக்கிறேன். சபைக் குடும்பத்தைக் கவனித்துக்கொள்ளவும் பிறந்தநாட்களை நினைவில் கொள்ளவும், பிறந்த தேதிகள் உட்பட இந்த விவரங்களை சபை நிர்வாகியும் உறுப்பினர் குழுவும் வாசிக்கவும் வைத்திருக்கவும் சம்மதிக்கிறேன்.",
  "membership.submit": "விண்ணப்பத்தை அனுப்பு",
  "membership.received": "நன்றி. உங்கள் விண்ணப்பம் கிடைத்தது. எங்கள் சபைக் குழு உங்களைத் தொடர்புகொள்ளும்.",
  "form.error.date": "சரியான தேதியை உள்ளிடவும், எடுத்துக்காட்டு: 21/12/2026.",
};

/** Nothing is awaiting review since the owner approved the 92 redesign drafts on 24 Dec 2026. */
const PENDING: string[] = [];

/** Those 92, written out from the sheet the owner approved, so a change in either place fails. */
const REDESIGN_APPROVED: Record<string, string> = {
  "auth.google": "Google மூலம் தொடரவும்",
  "auth.or": "அல்லது",
  "email.signInThrottled.subject": "உங்கள் கணக்கில் பலமுறை தவறான உள்நுழைவு முயற்சிகள்",
  "email.signInThrottled.body": "யாரோ தவறான கடவுச்சொல்லுடன் உங்கள் கணக்கில் பலமுறை உள்நுழைய முயன்றுள்ளனர். அதனால், நீங்கள் இதுவரை பயன்படுத்தாத உலாவிகளிலிருந்து வரும் உள்நுழைவு முயற்சிகள் சிறிது நேரம் மெதுவாக்கப்பட்டுள்ளன. நீங்கள் முன்பு உள்நுழைந்த உலாவியிலிருந்து இன்னும் உள்நுழையலாம். உங்கள் கடவுச்சொல்லும், சபை நிர்வாகிகளுக்கு அங்கீகரிப்புச் செயலியின் குறியீடும் தொடர்ந்து தேவைப்படும். இது நீங்கள் இல்லையென்றால், உள்நுழைந்த பின் உங்கள் கடவுச்சொல்லை மாற்றுவதைக் கருத்தில் கொள்ளுங்கள்.",
  "nav.music": "பாடல்கள்",
  "nav.articles": "கட்டுரைகள்",
  "footer.church": "சபை",
  "footer.watch": "காண்க",
  "footer.worship": "ஆராதனை",
  "footer.touch": "தொடர்புக்கு",
  "footer.directions": "வழியைக் காண்க",
  "footer.privacy": "தனியுரிமை",
  "cta.contactUs": "தொடர்பு கொள்ள",
  "cta.backHome": "முகப்புக்குத் திரும்பவும்",
  "cta.back": "{page}: திரும்பிச் செல்லவும்",
  "join.lead": "சபை ஆராதனை: {when}, {where}.",
  "home.lead": "தேவனை ஆராதிக்கவும், அவருடைய வார்த்தையைக் கற்றுக்கொள்ளவும், விசுவாசத்தில் ஒன்றாக வளரவும் கூடிவருகிற தமிழ் பேசும் சபைக் குடும்பம் நாங்கள்.",
  "home.watchSermons": "தேவ செய்திகளைப் பார்க்க",
  "home.history.title": "எங்கள் வரலாறு",
  "home.history.lead": "தமிழில் ஆராதிக்க வேண்டும் என்ற வாஞ்சையினால், குவைத்தில் நியூ லைஃப் தமிழ் ஏ.ஜி. சபை 2005 ஜூலை 10 அன்று அதிகாரப்பூர்வமாகத் தொடங்கப்பட்டது.",
  "home.history.action": "வரலாற்றை வாசிக்க",
  "home.sermons.title": "சகோதரி செல்லாச்சி அவர்களின் தேவ செய்திகள்",
  "home.sermons.lead": "எங்கள் சபை ஸ்தாபகர் சபைக் குடும்பத்திற்காகத் தமிழில் பதிவு செய்த தேவ செய்திகள்.",
  "home.sermons.testimony": "அவருடைய சாட்சி",
  "home.music.title": "எங்கள் சபைக் குடும்பத்தின் பாடல்கள்",
  "home.schedule.title": "ஆராதனை அட்டவணை",
  "home.ministries.title": "எங்களோடு இணைந்து ஊழியம் செய்யுங்கள்",
  "card.sermon": "தேவ செய்தி",
  "card.inTamil": "தமிழில்",
  "card.musicVideo": "பாடல் காணொளி",
  "card.article": "கட்டுரை",
  "card.watch": "பார்க்க",
  "card.play": "இயக்கு",
  "card.read": "வாசிக்க",
  "card.minutes": "{n} நிமிடங்கள்",
  "rail.earlier": "முந்தைய பாடல்கள்",
  "rail.more": "மேலும் பாடல்கள்",
  "music.viewAll": "அனைத்துப் பாடல்களும்",
  "music.lead": "எங்கள் சபைக் குடும்பமும் ஞாயிறு பள்ளிப் பிள்ளைகளும் பாடிய ஆராதனைப் பாடல்கள்.",
  "music.songs": "பாடல்கள்",
  "music.playNewest": "புதிய பாடலை இயக்கு",
  "music.channel": "YouTube சேனல்",
  "music.playlist": "காணொளித் தொகுப்பு",
  "music.playAll": "அனைத்தையும் இயக்கு",
  "song.sungBy": "பாடியவர்: {name}",
  "song.field.sungBy": "பாடியவர்",
  "song.field.language": "மொழி",
  "song.field.shared": "பகிர்ந்த நாள்",
  "song.language.TA": "தமிழ்",
  "song.language.ML": "மலையாளம்",
  "song.language.EN": "ஆங்கிலம்",
  "song.language.HI": "இந்தி",
  "song.language.TA_ML": "தமிழ், மலையாளம்",
  "sermons.lead": "எங்கள் சபைக் குடும்பத்தின் தமிழ் தேவ செய்திகள்.",
  "sermons.all": "அனைத்தும்",
  "sermons.none.title": "தேவ செய்திகள் எதுவும் கிடைக்கவில்லை",
  "sermons.none.body": "“{q}” என்பதற்குப் பொருந்துவது எதுவும் இல்லை. சிறிய சொல்லை முயற்சிக்கவும், அல்லது அனைத்து தேவ செய்திகளையும் பாருங்கள்.",
  "sermons.showAll": "அனைத்து தேவ செய்திகளையும் காண்க",
  "sermon.more": "மேலும் தேவ செய்திகள்",
  "sermon.chapters": "இந்தச் செய்தியில்",
  "ministries.lead": "சபைக் குடும்பத்தின் ஒவ்வொரு பிரிவினருக்குமான ஜெபம், ஆராதனை, போதனை.",
  "ministries.serve.title": "நீங்களும் ஊழியம் செய்ய விரும்புகிறீர்களா?",
  "ministries.serve.lead": "எந்த ஊழியத்தில் உங்களுக்கு விருப்பம் என்று சொல்லுங்கள்; நாங்கள் உங்களைத் தொடர்புகொள்வோம்.",
  "testimonies.eyebrow": "சாட்சி",
  "testimonies.living.title": "ஒரு ஜீவனுள்ள சாட்சி",
  "testimonies.living.lead": "சகோதரி செல்லாச்சி அவர்கள் தம்முடைய சாட்சியை மூன்று பகுதிகளாகச் சொல்கிறார்கள்.",
  "testimonies.part": "பகுதி {n}",
  "testimonies.watchFirst": "பகுதி 1-ஐப் பார்க்க",
  "testimonies.share.lead": "எந்தச் சாட்சியும் வெளியிடப்படுவதற்கு முன் சபை அதை வாசிக்கும்.",
  "testimonies.more": "மேலும் சாட்சிகள்",
  "articles.lead": "எங்கள் சபைக் குடும்பத்தின் வரலாறு, போதனை மற்றும் செய்திகள்.",
  "articles.next": "அடுத்து வாசிக்க",
  "articles.empty": "கட்டுரைகள் விரைவில் இங்கே இடம்பெறும்.",
  "verse.downloadPicture": "படத்தைப் பதிவிறக்கு",
  "verse.earlier": "முந்தைய வசனங்கள்",
  "gallery.youtube": "அதுவரை எங்கள் காணொளிகளை YouTube-இல் பார்க்கலாம்.",
  "worship.special.empty": "அடுத்த கூட்டம் அதன் நாள், பேச்சாளர், இடம் ஆகிய விவரங்களுடன் இங்கே இடம்பெறும்.",
  "about.fact.began.value": "2005 ஜூலை 10",
  "about.fact.began.label": "சபை அதிகாரப்பூர்வமாகத் தொடங்கப்பட்ட நாள்",
  "about.fact.camp.value": "40-க்கும் மேற்பட்டோர்",
  "about.fact.camp.label": "முகாம் ஊழியத்தில் கிறிஸ்துவை ஏற்றுக்கொண்ட தமிழ் சகோதரர்கள்",
  "about.fact.neck.label": "புதிய சபைக்காக நேஷனல் இவாஞ்சலிக்கல் சர்ச் குவைத்தில் ஓர் அறை ஒழுங்குசெய்யப்பட்டது",
  "about.founder.eyebrow": "எங்கள் ஸ்தாபகர்",
  "about.founder.title": "சகோதரி செல்லாச்சி பேபி ஜோபு அவர்களை நினைவுகூருகிறோம்",
  "about.founder.lead": "அவர்கள் சபையின் ஆரம்ப வரலாற்றைப் பகிர்ந்துகொண்டதோடு, விசுவாசிகள் தாழ்மையுடன் ஊழியம் செய்யவும் ஒருமனதாயிருக்கவும் ஊக்குவித்தார்கள்.",
  "about.founder.action": "அவருடைய சாட்சியைக் கேளுங்கள்",
  "about.join.title": "எங்கள் சபைக் குடும்பத்தில் இணையுங்கள்",
  "about.join.lead": "வெள்ளிக்கிழமை எங்களோடு ஆராதிக்க வாருங்கள், அல்லது உறுப்பினராக விண்ணப்பியுங்கள்.",
  "about.join.leadShort": "வெள்ளிக்கிழமை எங்களோடு ஆராதிக்க வாருங்கள்.",
  "membership.section.faith": "உங்கள் விசுவாச வாழ்க்கை",
  "membership.section.youHint": "விருப்பத்திற்குரிய புலங்களை நீங்கள் காலியாக விடலாம்.",
  "membership.section.faithHint": "முழுத் தேதி நினைவில் இல்லையென்றால், மாதமும் ஆண்டும் போதும்.",
};

/**
 * Website completion Phase A (PR #25), approved by the owner on 9 Nov 2026 exactly as proposed.
 * Written out again here, character for character, so a change in either place fails the test.
 */
const PHASEA_APPROVED: Record<string, string> = {
  "notFound.title": "பக்கம் கிடைக்கவில்லை",
  "notFound.body": "இந்தப் பக்கம் இல்லை, அல்லது இன்னும் வெளியிடப்படவில்லை.",
  "share.copied": "இணைப்பு நகலெடுக்கப்பட்டது",
  "sermon.search": "தேவ செய்திகளைத் தேடுக",
  "sermon.speaker": "பிரசங்கியார்",
  "filter.allSpeakers": "அனைத்து பிரசங்கியார்களும்",
  "filter.submit": "தேடு",
  "filter.clear": "தேடலை நீக்கு",
  "filter.noResults": "உங்கள் தேடலுக்குப் பொருந்தும் எதுவும் இல்லை.",
  "pagination.label": "பக்கங்கள்",
  "pagination.previous": "முந்தைய பக்கம்",
  "pagination.next": "அடுத்த பக்கம்",
  "pagination.status": "பக்கம் {page} / {total}",
};

/**
 * Website completion strings approved on 10 Dec 2026 ("Approved by church"). Written out again
 * here, character for character, so a change in either place fails the test.
 */
const LAUNCH_APPROVED: Record<string, string> = {
  "nav.prayer": "ஜெப விண்ணப்பங்கள்",
  "nav.gallery": "படத்தொகுப்பு",
  "form.field.yourName": "உங்கள் பெயர்",
  "form.field.nameHint": "பெயர் குறிப்பிட விரும்பவில்லை என்றால் காலியாக விடவும்.",
  "form.field.contact": "மின்னஞ்சல் அல்லது தொலைபேசி எண்",
  "form.field.phone": "தொலைபேசி எண்",
  "form.field.subject": "பொருள்",
  "form.field.message": "செய்தி",
  "form.error.tooLong": "இது மிக நீளமாக உள்ளது.",
  "form.error.tooShort": "இன்னும் சற்று விரிவாக எழுதவும்.",
  "form.error.email": "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்.",
  "form.error.contact": "சரியான மின்னஞ்சல் முகவரி அல்லது தொலைபேசி எண்ணை உள்ளிடவும்.",
  "form.error.phone": "சரியான தொலைபேசி எண்ணை உள்ளிடவும்.",
  "form.error.links": "இரண்டுக்கு மேற்பட்ட இணைப்புகளைச் சேர்க்க வேண்டாம்.",
  "form.error.html": "< மற்றும் > குறிகளை நீக்கவும்.",
  "form.error.consent": "தொடர இந்தப் பெட்டியைத் தேர்வு செய்யவும்.",
  "form.error.summary": "கீழே குறிக்கப்பட்ட புலங்களைச் சரிசெய்யவும். எதுவும் அனுப்பப்படவில்லை.",
  "form.busy": "தற்போது அதிகமான செய்திகள் வருகின்றன. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.",
  "form.expired": "இந்தப் படிவம் நீண்ட நேரம் திறந்திருந்தது. மீண்டும் அனுப்பவும்.",
  "form.unavailable": "இந்தப் படிவம் இன்னும் கிடைக்கவில்லை.",
  "form.failed": "உங்கள் செய்தியை அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "form.honeypot": "இந்தப் புலத்தை காலியாக விடவும்",
  "form.privacyLink": "உங்கள் விவரங்களை நாங்கள் எவ்வாறு பயன்படுத்துகிறோம்",
  "prayer.title": "ஜெப விண்ணப்பம்",
  "prayer.lead": "நாங்கள் எதற்காக ஜெபிக்க வேண்டும் என்பதைப் பகிருங்கள். உங்கள் விண்ணப்பத்தை சபை நிர்வாகியும் சபையின் ஜெபக் குழுவும் மட்டுமே வாசிப்பார்கள்; அது ஒருபோதும் வெளியிடப்படாது.",
  "prayer.field.body": "உங்கள் ஜெப விண்ணப்பம்",
  "prayer.field.contactRequested": "என்னைத் தொடர்பு கொள்ளவும்",
  "prayer.field.contactHint": "சபையிலிருந்து யாராவது உங்களைத் தொடர்பு கொள்ள விரும்பினால் மட்டும்.",
  "prayer.consent": "சபை நிர்வாகியும் ஜெபக் குழுவும் இந்த விண்ணப்பத்தை வாசிக்கவும், நான் முன்கூட்டியே நீக்கக் கேட்காதவரை அதிகபட்சம் 12 மாதங்கள் வைத்திருக்கவும் சம்மதிக்கிறேன்.",
  "prayer.submit": "ஜெப விண்ணப்பத்தை அனுப்பு",
  "prayer.received": "நன்றி. உங்கள் ஜெப விண்ணப்பம் பெறப்பட்டது.",
  "contactForm.title": "எங்களுக்குச் செய்தி அனுப்புங்கள்",
  "contactForm.privacy": "உங்களுக்குப் பதிலளிக்க மட்டுமே இந்த விவரங்களைப் பயன்படுத்துகிறோம். விஷயம் முடிந்த பிறகு அதிகபட்சம் 12 மாதங்கள் சபை அவற்றை வைத்திருக்கும்; ஒருபோதும் வெளியிடாது.",
  "contactForm.submit": "செய்தியை அனுப்பு",
  "contactForm.received": "நன்றி. உங்கள் செய்தி சபைக்கு அனுப்பப்பட்டது.",
  "testimonyForm.title": "உங்கள் சாட்சியைப் பகிருங்கள்",
  "testimonyForm.lead": "தேவன் செய்ததைப் பகிருங்கள். எதுவும் வெளியிடப்படுவதற்கு முன் ஒவ்வொரு சாட்சியையும் சபை வாசிக்கும்.",
  "testimonyForm.field.title": "தலைப்பு",
  "testimonyForm.field.body": "உங்கள் சாட்சி",
  "testimonyForm.field.display": "என் பெயரை இப்படிக் காட்டவும்",
  "testimonyForm.display.full": "முழுப் பெயர்",
  "testimonyForm.display.first": "முதல் பெயர் மட்டும்",
  "testimonyForm.display.anonymous": "பெயர் இல்லாமல்",
  "testimonyForm.field.contactHint": "தனிப்பட்டது. சபை உங்களிடம் ஏதாவது கேட்க வேண்டியிருந்தால் மட்டும்; ஒருபோதும் வெளியிடப்படாது.",
  "testimonyForm.consentPublish": "நான் தேர்ந்தெடுத்த பெயருடன், நீளம் மற்றும் தெளிவுக்காகத் திருத்தப்பட்டு, இந்தச் சாட்சியைச் சபை வெளியிடச் சம்மதிக்கிறேன். இதை வெளியீட்டிலிருந்து நீக்கும்படி நான் எப்போது வேண்டுமானாலும் கேட்கலாம்.",
  "testimonyForm.consentOthers": "மற்றவர்களின் அனுமதி இல்லாமல் அவர்களைப் பற்றிய தனிப்பட்ட விவரங்களை நான் சேர்க்கவில்லை.",
  "testimonyForm.submit": "சாட்சியை அனுப்பு",
  "testimonyForm.received": "நன்றி. எதுவும் வெளியிடப்படுவதற்கு முன் சபை உங்கள் சாட்சியை வாசிக்கும்.",
  "gallery.lead": "அனுமதியுடன் வெளியிடப்பட்ட சபை வாழ்க்கையின் படங்கள்.",
  "gallery.empty": "படங்கள் விரைவில் இங்கே இடம்பெறும்.",
  "video.play": "காணொளியை இயக்கு",
  "video.notice": "YouTube-இலிருந்து இயங்கும். நீங்கள் இயக்கும் வரை YouTube-இலிருந்து எதுவும் ஏற்றப்படாது.",
  "map.placeholder": "சபையின் இடம் உறுதிசெய்யப்பட்டதும் வரைபடமும் வழிகாட்டுதலும் சேர்க்கப்படும்.",
  "error.title": "ஏதோ தவறு நடந்தது",
  "error.body": "இந்தப் பக்கத்தைக் காட்ட முடியவில்லை. மீண்டும் முயற்சிக்கவும்.",
  "error.retry": "மீண்டும் முயற்சிக்கவும்",
};

/**
 * R4 D9 set-password strings approved on 10 Dec 2026 ("Approved all 8"). Written out again here,
 * character for character, so a change in either place fails the test.
 */
const D9_APPROVED: Record<string, string> = {
  "email.setPassword.subject": "உங்கள் கடவுச்சொல்லை அமைக்கவும்",
  "email.setPassword.body": "இந்த மின்னஞ்சல் முகவரிக்கு ஒரு கணக்கு கோரப்பட்டுள்ளது. உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 1 மணி நேரம் செல்லுபடியாகும்.",
  "auth.accountRequest.hint": "உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க ஒரு இணைப்பை மின்னஞ்சலில் அனுப்புவோம்.",
  "auth.accountRequest.sent": "உங்கள் மின்னஞ்சலைப் பாருங்கள். இந்த முகவரியைப் பதிவு செய்ய முடிந்தால், உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க ஒரு இணைப்பை அனுப்பியுள்ளோம். அது 1 மணி நேரம் செல்லுபடியாகும்.",
  "auth.accountRequest.retry": "மின்னஞ்சல் வர சில நிமிடங்கள் ஆகலாம். 10 நிமிடங்களுக்குள் எதுவும் வரவில்லை என்றால், மீண்டும் கோருங்கள்.",
  "auth.setPassword.title": "உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்",
  "auth.setPassword.submit": "கடவுச்சொல்லைச் சேமி",
  "auth.setPassword.done": "உங்கள் கடவுச்சொல் அமைக்கப்பட்டது. உள்நுழையவும்.",
};

/** The 26 recommended drafts the owner approved unchanged ("rest all is fine"). */
const APPROVED_AS_RECOMMENDED: [string, string][] = [
  ["time.evening", "மாலை"],
  ["time.morning", "காலை"],
  ["verse.placeholderText", "மறுபதிப்பு அனுமதி உறுதியானதும் வசனம் இங்கே இடம்பெறும்."],
  ["verse.placeholderReference", "வசனக் குறிப்பு"],
  ["verse.publisherCredit", "வெளியீட்டாளர் நன்றிக் குறிப்பு தேவை"],
  ["verse.share", "பகிர்"],
  ["verse.download", "PNG பதிவிறக்கு"],
  ["verse.fallback", "இன்றைய வசனம் விரைவில் வெளியிடப்படும்."],
  ["schedule.heading", "ஆராதனை அட்டவணை"],
  ["schedule.col.name", "கூடுகை"],
  ["schedule.col.when", "நேரம்"],
  ["schedule.col.where", "இடம்"],
  ["schedule.timezone", "அனைத்து நேரங்களும் குவைத் நேரம்."],
  ["status.draft", "வரைவு"],
  ["status.emailVerified", "மின்னஞ்சல் சரிபார்க்கப்பட்டது"],
  ["status.pendingReview", "பரிசீலனையில்"],
  ["status.correctionRequested", "திருத்தம் கோரப்பட்டுள்ளது"],
  ["status.active", "செயலில்"],
  ["status.rejected", "நிராகரிக்கப்பட்டது"],
  ["form.required", "அவசியம்"],
  ["form.optional", "விருப்பத்தேர்வு"],
  ["form.errorRequired", "இந்தப் புலம் அவசியம்."],
  ["form.loading", "காத்திருக்கவும்…"],
  ["site.inPreparation", "இந்த இணையதளம் தயாராகி வருகிறது."],
  ["special.typeLabel", "சிறப்புக் கூட்டம்"],
  ["special.empty", "சிறப்புக் கூட்டங்கள் தனித்தனியாக அறிவிக்கப்படும்."],
];

describe("Tamil approval record (owner sign-off, 1 Nov 2026)", () => {
  it("approves 375 items: 22 owner-supplied, 26 recommended (1 Nov), 15 Phase 5, 38 Phase 4b and 45 Phase 6b (2 Nov), 13 Phase A (9 Nov), 4 SEO descriptions (10 Nov), 56 website-completion strings 8 R4 D9 set-password strings (10 Dec) 46 membership application strings (21 Dec) 10 membership form strings (22 Dec) and 92 redesign strings (24 Dec)", () => {
    const items = reviewItems();
    expect(items.filter((i) => i.status === "confirmed")).toHaveLength(375);
    expect(items.filter((i) => i.source === "redesign-approved")).toHaveLength(92);
    expect(items.filter((i) => i.status !== "confirmed").map((i) => i.id).sort()).toEqual([...PENDING].sort());
    for (const i of items.filter((x) => x.status !== "confirmed")) expect(i.status, i.id).toBe("draft-review");
    expect(items.filter((i) => i.source === "owner-supplied")).toHaveLength(22);
    expect(items.filter((i) => i.source === "recommended")).toHaveLength(26);
    expect(items.filter((i) => i.source === "phase5-approved")).toHaveLength(15);
    expect(items.filter((i) => i.source === "phase4b-approved")).toHaveLength(38);
    expect(items.filter((i) => i.source === "phase6b-approved")).toHaveLength(45);
    expect(items.filter((i) => i.source === "phaseA-approved")).toHaveLength(13);
    expect(items.filter((i) => i.source === "launch-approved")).toHaveLength(56);
    expect(items.filter((i) => i.source === "d9-approved")).toHaveLength(8);
    expect(items.filter((i) => i.source === "membership-approved")).toHaveLength(46);
    expect(items.filter((i) => i.source === "seo-approved")).toHaveLength(4);
  });

  it("reproduces the four approved Tamil SEO descriptions exactly (owner sign-off, 10 Nov 2026)", () => {
    const SEO_APPROVED: Record<string, string> = {
      "seo.home": "புது வாழ்வு தமிழ் AG சபை, குவைத். ஆராதனை அட்டவணை, தேவ செய்திகள், சாட்சிகள் மற்றும் வரவிருக்கும் விசேஷ ஆராதனைகள்.",
      "seo.sermons": "புது வாழ்வு தமிழ் AG சபையின் தேவ செய்திகள். தலைப்பு அல்லது பிரசங்கியார் பெயரால் தேடிப் பாருங்கள்.",
      "seo.worshipTimes": "புது வாழ்வு தமிழ் AG சபையின் ஆராதனை அட்டவணை மற்றும் வரவிருக்கும் விசேஷ ஆராதனைகள். அனைத்து நேரங்களும் குவைத் நேரம்.",
      "seo.testimonies": "புது வாழ்வு தமிழ் AG சபையின் சாட்சிகள். ஒவ்வொரு சாட்சியும் சபை வாசித்த பின், எழுதியவரின் அனுமதியுடன் வெளியிடப்படுகிறது.",
    };
    expect(seoApprovedTamil).toEqual(SEO_APPROVED);
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(SEO_APPROVED)) {
      expect(byId[id]?.ta, id).toBe(ta);
      expect(byId[id]?.source, id).toBe("seo-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
    }
  });

  it("reproduces every Phase A approved string exactly (owner sign-off, 9 Nov 2026)", () => {
    expect(Object.keys(PHASEA_APPROVED)).toHaveLength(13);
    expect(Object.keys(phaseAApprovedTamil).sort()).toEqual(Object.keys(PHASEA_APPROVED).sort());
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(PHASEA_APPROVED)) {
      expect(phaseAApprovedTamil[id as keyof typeof phaseAApprovedTamil], id).toBe(ta);
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("phaseA-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces every Phase 4b and Phase 6b approved string exactly (owner sign-off, 2 Nov 2026)", () => {
    expect(Object.keys(PHASE4B_APPROVED)).toHaveLength(38);
    expect(Object.keys(PHASE6B_APPROVED)).toHaveLength(45);
    expect(Object.keys(phase4bApprovedTamil).sort()).toEqual(Object.keys(PHASE4B_APPROVED).sort());
    expect(Object.keys(phase6bApprovedTamil).sort()).toEqual(Object.keys(PHASE6B_APPROVED).sort());
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    const record = { ...phase4bApprovedTamil, ...phase6bApprovedTamil } as Record<string, string>;
    for (const [expected, source] of [
      [PHASE4B_APPROVED, "phase4b-approved"],
      [PHASE6B_APPROVED, "phase6b-approved"],
    ] as const) {
      for (const [id, ta] of Object.entries(expected)) {
        expect(record[id], id).toBe(ta);
        const v = uiStrings[id as keyof typeof uiStrings];
        expect(v.ta, id).toBe(ta);
        expect(v.taStatus, id).toBe("confirmed");
        expect(byId[id]?.source, id).toBe(source);
        expect(ta, id).toBe(ta.normalize("NFC"));
        expect(ta, id).toBe(ta.trim());
      }
    }
    for (const id of PENDING) expect(uiStrings[id as keyof typeof uiStrings].taStatus, id).toBe("draft-review");
  });

  it("reproduces every redesign string exactly (owner approval, 24 Dec 2026)", () => {
    expect(Object.keys(REDESIGN_APPROVED)).toHaveLength(92);
    expect(redesignApprovedTamil).toEqual(REDESIGN_APPROVED);
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(REDESIGN_APPROVED)) {
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("redesign-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces every Phase 5 approved string exactly (owner sign-off, 2 Nov 2026)", () => {
    expect(Object.keys(phase5ApprovedTamil).sort()).toEqual(Object.keys(PHASE5_APPROVED).sort());
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(PHASE5_APPROVED)) {
      expect(phase5ApprovedTamil[id as keyof typeof phase5ApprovedTamil], id).toBe(ta);
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("phase5-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces every website-completion string exactly (church approval, 10 Dec 2026)", () => {
    expect(Object.keys(launchApprovedTamil).sort()).toEqual(Object.keys(LAUNCH_APPROVED).sort());
    expect(Object.keys(LAUNCH_APPROVED)).toHaveLength(56);
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(LAUNCH_APPROVED)) {
      expect(launchApprovedTamil[id as keyof typeof launchApprovedTamil], id).toBe(ta);
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("launch-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces the membership form UAT strings exactly (owner approval, 22 Dec 2026)", () => {
    expect(Object.keys(membershipUatApprovedTamil).sort()).toEqual(Object.keys(MEMBERSHIP_UAT_APPROVED).sort());
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(MEMBERSHIP_UAT_APPROVED)) {
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("membership-uat-approved");
    }
  });

  it("reproduces every membership application string exactly (owner approval, 21 Dec 2026)", () => {
    expect(Object.keys(membershipApprovedTamil).sort()).toEqual(Object.keys(MEMBERSHIP_APPROVED).sort());
    expect(Object.keys(MEMBERSHIP_APPROVED)).toHaveLength(46);
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(MEMBERSHIP_APPROVED)) {
      expect(membershipApprovedTamil[id as keyof typeof membershipApprovedTamil], id).toBe(ta);
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("membership-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces every R4 D9 set-password string exactly (owner approval, 10 Dec 2026)", () => {
    expect(Object.keys(d9ApprovedTamil).sort()).toEqual(Object.keys(D9_APPROVED).sort());
    expect(Object.keys(D9_APPROVED)).toHaveLength(8);
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(D9_APPROVED)) {
      expect(d9ApprovedTamil[id as keyof typeof d9ApprovedTamil], id).toBe(ta);
      const v = uiStrings[id as keyof typeof uiStrings];
      expect(v.ta, id).toBe(ta);
      expect(v.taStatus, id).toBe("confirmed");
      expect(byId[id]?.source, id).toBe("d9-approved");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("reproduces every owner-supplied string exactly", () => {
    expect(Object.keys(ownerSuppliedTamil).sort()).toEqual(Object.keys(OWNER_SUPPLIED).sort());
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    for (const [id, ta] of Object.entries(OWNER_SUPPLIED)) {
      expect(ownerSuppliedTamil[id as keyof typeof ownerSuppliedTamil].ta, id).toBe(ta);
      expect(byId[id]?.ta, id).toBe(ta);
      expect(byId[id]?.source, id).toBe("owner-supplied");
      expect(ta, id).toBe(ta.normalize("NFC"));
      expect(ta, id).toBe(ta.trim());
    }
  });

  it("keeps the 26 recommended drafts unchanged", () => {
    const byId = Object.fromEntries(reviewItems().map((i) => [i.id, i]));
    expect(APPROVED_AS_RECOMMENDED).toHaveLength(26);
    for (const [id, ta] of APPROVED_AS_RECOMMENDED) {
      expect(byId[id]?.ta, id).toBe(ta);
      expect(byId[id]?.source, id).toBe("recommended");
    }
  });

  it("leaves no draft-review Tamil outside the Google sign-in, throttle-alert, R4 D9 and Nov 2026 website-completion strings, and no open alternatives", () => {
    for (const [key, v] of Object.entries(uiStrings)) {
      if (v.taStatus !== "confirmed") expect(PENDING, key).toContain(key);
      expect((v as { taAlternatives?: unknown }).taAlternatives, key).toBeUndefined();
      expect((v as { taShortAlternative?: unknown }).taShortAlternative, key).toBeUndefined();
    }
    for (const s of schedule) {
      expect(s.name.taStatus, s.id).toBe("confirmed");
      expect(s.name.taAlternatives, s.id).toBeUndefined();
    }
    expect(gate0ConfirmedTamil).toEqual(["lang.ta", "lang.en"]);
  });

  it("keeps the generated approval record in sync with the source strings", () => {
    const { md } = buildTamilReview();
    expect(readFileSync(REVIEW_SHEET, "utf8")).toBe(md);
    const pending = reviewItems().filter((i) => i.status !== "confirmed").length;
    expect(md).toContain(
      "(22 owner-supplied, 26 recommended drafts approved) **and on 2026-11-02** (15 Phase 5 public-site strings; 38 Phase 4b account and email strings and 45 Phase 6b two-factor strings, 2026-11-02) **and on 2026-11-09** (13 website Phase A strings) **and on 2026-11-10** (4 SEO descriptions) **and on 2026-12-10** (56 website-completion strings) **and on 2026-12-10** (8 R4 D9 set-password strings) **and on 2026-12-21** (46 membership application strings)",
    );
    expect(pending).toBe(PENDING.length);
    expect(md).toContain(`375 of ${reviewItems().length} items approved; none awaiting review`);
    for (const line of md.split("\n").filter((l) => l.includes("draft-review") && l.startsWith("| "))) {
      expect(PENDING).toContain(line.split("|")[1]!.trim());
    }
  });
});
