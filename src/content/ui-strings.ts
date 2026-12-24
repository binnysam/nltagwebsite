/**
 * NLTAG interface strings (UI chrome only — never church facts).
 *
 * Review status:
 *   - "confirmed"     → approved by the church/owner (Gate 0 or later).
 *   - "proposed"      → English interface wording written by the project team; owner may edit.
 *   - "draft-review"  → Tamil wording awaiting church review. Must not go live on a public
 *                        page until changed to "confirmed". New strings start here.
 *
 * The reviewed Tamil was approved by the owner on 1 Nov 2026; the Phase 5 public-site wording and the
 * Phase 4b account/email and Phase 6b two-factor wording on 2 Nov 2026 (src/content/tamil-approvals.ts).
 * Owner-supplied Tamil is reproduced exactly; never rephrase it. The approval record lives in
 * docs/content/tamil-content-review.md and is generated from the same entries. Do not add church facts (names, times, addresses) here: those belong in
 * src/content/schedule.ts or the CMS.
 */

export type ReviewStatus = "confirmed" | "proposed" | "draft-review";

export interface UiString {
  en: string;
  ta: string;
  enStatus: ReviewStatus;
  taStatus: ReviewStatus;
  /** Alternative Tamil wording offered to reviewers. */
  taAlternatives?: readonly string[];
  /** Note for the church reviewer. */
  note?: string;
  /**
   * Shorter Tamil wording offered where the recommended text does not fit its control
   * (for example a one-line pill at 390px). Highlighted separately in the review sheet.
   * Draft only: it is never rendered until the church picks it and taStatus is "confirmed".
   */
  taShortAlternative?: string;
}

const s = (
  en: string,
  ta: string,
  extra: Partial<Pick<UiString, "taAlternatives" | "taShortAlternative" | "note" | "enStatus" | "taStatus">> = {},
): UiString => ({ en, ta, enStatus: "proposed", taStatus: "draft-review", ...extra });

/** Tamil approved by the owner (1 Nov 2026; Phase 5, 4b and 6b wording 2 Nov 2026). Use `s()` for any new string. */
const c = (
  en: string,
  ta: string,
  extra: Partial<Pick<UiString, "note" | "enStatus">> = {},
): UiString => ({ en, ta, enStatus: "proposed", taStatus: "confirmed", ...extra });

export const uiStrings = {
  // Navigation
  "nav.home": c("Home", "முகப்பு"),
  "nav.about": c("About", "சபை வரலாறு"),
  "nav.worshipTimes": c("Worship times", "ஆராதனை ஒழுங்குமுறை"),
  "nav.sermons": c("Sermons", "தேவ செய்திகள்"),
  "nav.contact": c("Contact", "தொடர்பு கொள்ள"),
  "nav.menu": c("Menu", "மெனு"),
  "nav.closeMenu": c("Close menu", "மெனுவை மூடு"),
  "nav.primary": c("Main navigation", "முதன்மை பக்கம்"),
  "nav.skipToContent": c("Skip to main content", "முதன்மை பகுதிக்கு செல்லவும்"),

  // Calls to action
  "cta.joinFriday": c("Join us this Friday", "ஆராதனையில் இணைந்துகொள்ளுங்கள்", {
    enStatus: "confirmed",
    note: "Gate 0 replaced 'Join us this Sunday' with the English wording. Tamil supplied by the owner on 1 Nov 2026.",
  }),

  // Language switch
  "lang.label": c("Language", "மொழி"),
  "lang.ta": s("தமிழ்", "தமிழ்", { enStatus: "confirmed", taStatus: "confirmed" }),
  "lang.en": s("English", "English", { enStatus: "confirmed", taStatus: "confirmed" }),

  // Hero motion control (WCAG 2.2.2)
  "hero.pause": c("Pause background animation", "பின்னணி அசைவை நிறுத்து"),
  "hero.play": c("Play background animation", "பின்னணி அசைவை தொடங்கு"),

  // Bible Verse Showcase Card
  "verse.today": c("Today's verse", "இன்றைய தேவ வசனம்"),
  "verse.placeholderChip": c("Placeholder", "மாதிரி", {
    note: "Shown until Bible reproduction permission is confirmed.",
  }),
  "verse.placeholderText": c(
    "Verse text appears here once reproduction permission is confirmed.",
    "மறுபதிப்பு அனுமதி உறுதியானதும் வசனம் இங்கே இடம்பெறும்.",
  ),
  "verse.placeholderReference": c("Reference", "வசனக் குறிப்பு"),
  "verse.publisherCredit": c(
    "Publisher credit line required",
    "வெளியீட்டாளர் நன்றிக் குறிப்பு தேவை",
    { note: "Exact credit lines come from the BSI and NKJV permission letters." },
  ),
  "verse.share": c("Share", "பகிர்"),
  "verse.download": c("Download PNG", "PNG பதிவிறக்கு"),
  "verse.fallback": c(
    "Today's verse will be published soon.",
    "இன்றைய வசனம் விரைவில் வெளியிடப்படும்.",
  ),

  // Schedule
  "schedule.heading": c("Worship schedule", "ஆராதனை அட்டவணை", { enStatus: "confirmed" }),
  "schedule.col.name": c("Gathering", "கூடுகை"),
  "schedule.col.when": c("When", "நேரம்"),
  "schedule.col.where": c("Where", "இடம்"),
  "schedule.timezone": c("All times are Kuwait time.", "அனைத்து நேரங்களும் குவைத் நேரம்."),

  // Membership status
  "status.draft": c("Draft", "வரைவு"),
  "status.emailVerified": c("Email verified", "மின்னஞ்சல் சரிபார்க்கப்பட்டது"),
  "status.pendingReview": c("Pending review", "பரிசீலனையில்"),
  "status.correctionRequested": c("Correction requested", "திருத்தம் கோரப்பட்டுள்ளது"),
  "status.active": c("Active", "செயலில்"),
  "status.rejected": c("Rejected", "நிராகரிக்கப்பட்டது"),

  // Forms
  "form.required": c("Required", "அவசியம்"),
  "form.optional": c("Optional", "விருப்பத்தேர்வு"),
  "form.errorRequired": c("This field is required.", "இந்தப் புலம் அவசியம்."),
  "form.loading": c("Please wait…", "காத்திருக்கவும்…"),

  // Holding page (pre-launch)
  "site.inPreparation": c("This website is being prepared.", "இந்த இணையதளம் தயாராகி வருகிறது."),

  // Special meetings
  "special.typeLabel": c("Special meeting", "சிறப்புக் கூட்டம்"),
  "special.empty": c(
    "Special meetings are announced individually.",
    "சிறப்புக் கூட்டங்கள் தனித்தனியாக அறிவிக்கப்படும்.",
  ),

  // Public website (Phase 5, 2 Nov 2026). Tamil approved by the owner on 2 Nov 2026 (phase5ApprovedTamil).
  "nav.ministries": c("Ministries", "ஊழியங்கள்"),
  "nav.testimonies": c("Testimonies", "சாட்சிகள்"),
  "footer.nav": c("Site links", "இணையதள இணைப்புகள்"),
  "section.announcements": c("Announcements", "அறிவிப்புகள்"),
  "section.specialMeetings": c("Upcoming special meetings", "வரவிருக்கும் விசேஷ ஆராதனைகள்", {
    note: "Uses the owner-approved name விசேஷ ஆராதனைகள் (schedule.special-meetings). Previous draft: வரவிருக்கும் சிறப்புக் கூட்டங்கள்.",
  }),
  "section.visit": c("Visit us", "எங்களைச் சந்திக்க வாருங்கள்"),
  "section.comingSoon": c(
    "This section will be updated soon.",
    "இந்தப் பகுதி விரைவில் புதுப்பிக்கப்படும்.",
    { note: "Shown wherever the church has not published content for a section yet." },
  ),
  "action.viewAll": c("View all", "அனைத்தையும் காண்க"),
  "action.readMore": c("Read more", "மேலும் வாசிக்க"),
  "sermon.watch": c("Watch the sermon", "தேவ செய்தியைப் பார்க்க", {
    note: "Uses the owner-approved term தேவ செய்தி (nav.sermons); bare செய்தி also means news. Previous draft: செய்தியைப் பார்க்க.",
  }),
  "testimony.anonymous": c("Name withheld", "பெயர் குறிப்பிடப்படவில்லை"),
  "ministry.contact": c("Contact", "தொடர்பு கொள்ள", {
    note: "Same wording as the owner-approved nav.contact. Previous draft: தொடர்புக்கு.",
  }),
  "special.location.tba": c("Venue to be announced", "இடம் பின்னர் அறிவிக்கப்படும்"),
  "visit.where": c("Where we meet", "நாங்கள் கூடும் இடம்"),
  "visit.when": c("Main worship", "சபை ஆராதனை", {
    note: "Exactly the owner-approved name of the main worship service (schedule.main-worship). Previous draft: சபை ஆராதனை நேரம்.",
  }),

  // Website completion, Phase A (Nov 2026). English proposed; Tamil approved by the owner on 9 Nov 2026
  // exactly as proposed (phaseAApprovedTamil).
  "notFound.title": c("Page not found", "பக்கம் கிடைக்கவில்லை", { note: "Heading of the 404 page." }),
  "notFound.body": c(
    "This page does not exist or is not published yet.",
    "இந்தப் பக்கம் இல்லை, அல்லது இன்னும் வெளியிடப்படவில்லை.",
    { note: "404 page, under the heading. Followed by links to the home page and the site links." },
  ),
  "share.copied": c("Link copied", "இணைப்பு நகலெடுக்கப்பட்டது", {
    note: "Shown after the Share button (approved verse.share) copies the page link, on browsers without a share sheet.",
  }),
  "sermon.search": c("Search sermons", "தேவ செய்திகளைத் தேடுக", {
    note: "Search box label on the Sermons page. Uses the approved term தேவ செய்தி (nav.sermons).",
  }),
  "sermon.speaker": c("Speaker", "பிரசங்கியார்", { note: "Filter label: who preached the sermon." }),
  "filter.allSpeakers": c("All speakers", "அனைத்து பிரசங்கியார்களும்", { note: "First option of the speaker filter." }),
  "filter.submit": c("Search", "தேடு", { note: "Button that applies the sermon search and filter." }),
  "filter.clear": c("Clear search", "தேடலை நீக்கு", { note: "Link that removes the search and filter." }),
  "filter.noResults": c("Nothing matches your search.", "உங்கள் தேடலுக்குப் பொருந்தும் எதுவும் இல்லை."),
  "pagination.label": c("Pages", "பக்கங்கள்", { note: "Screen-reader name of the page links below a list." }),
  "pagination.previous": c("Previous page", "முந்தைய பக்கம்"),
  "pagination.next": c("Next page", "அடுத்த பக்கம்"),
  "pagination.status": c("Page {page} of {total}", "பக்கம் {page} / {total}", {
    note: "{page} and {total} are numbers, e.g. Page 2 of 5.",
  }),

  // Website completion, Nov 2026 (forms, gallery, video, map placeholder, error page). English proposed;
  // Tamil draft-review: not for the live site until the owner approves it (staging only until then).
  "nav.prayer": c("Prayer requests", "ஜெப விண்ணப்பங்கள்", { note: "Footer and page link to the prayer request form." }),
  "nav.gallery": c("Gallery", "படத்தொகுப்பு", { note: "Footer link and page heading for the photo gallery." }),
  "form.field.yourName": c("Your name", "உங்கள் பெயர்"),
  "form.field.nameHint": c("Leave blank to stay anonymous.", "பெயர் குறிப்பிட விரும்பவில்லை என்றால் காலியாக விடவும்."),
  "form.field.contact": c("Email or phone", "மின்னஞ்சல் அல்லது தொலைபேசி எண்"),
  "form.field.phone": c("Phone", "தொலைபேசி எண்"),
  "form.field.subject": c("Subject", "பொருள்"),
  "form.field.message": c("Message", "செய்தி"),
  "form.error.tooLong": c("This is too long.", "இது மிக நீளமாக உள்ளது."),
  "form.error.tooShort": c("Please write a little more.", "இன்னும் சற்று விரிவாக எழுதவும்."),
  "form.error.email": c("Enter a valid email address.", "சரியான மின்னஞ்சல் முகவரியை உள்ளிடவும்."),
  "form.error.contact": c("Enter a valid email address or phone number.", "சரியான மின்னஞ்சல் முகவரி அல்லது தொலைபேசி எண்ணை உள்ளிடவும்."),
  "form.error.phone": c("Enter a valid phone number.", "சரியான தொலைபேசி எண்ணை உள்ளிடவும்."),
  "form.error.links": c("Please include no more than two links.", "இரண்டுக்கு மேற்பட்ட இணைப்புகளைச் சேர்க்க வேண்டாம்."),
  "form.error.html": c("Please remove the < and > characters.", "< மற்றும் > குறிகளை நீக்கவும்."),
  "form.error.consent": c("Please tick this box to continue.", "தொடர இந்தப் பெட்டியைத் தேர்வு செய்யவும்."),
  "form.error.summary": c("Please correct the fields marked below. Nothing was sent.", "கீழே குறிக்கப்பட்ட புலங்களைச் சரிசெய்யவும். எதுவும் அனுப்பப்படவில்லை."),
  "form.busy": c("Many messages are arriving right now. Please try again later.", "தற்போது அதிகமான செய்திகள் வருகின்றன. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."),
  "form.expired": c("This form was open for a long time. Please send it again.", "இந்தப் படிவம் நீண்ட நேரம் திறந்திருந்தது. மீண்டும் அனுப்பவும்."),
  "form.unavailable": c("This form is not available yet.", "இந்தப் படிவம் இன்னும் கிடைக்கவில்லை."),
  "form.failed": c("Your message could not be sent. Please try again.", "உங்கள் செய்தியை அனுப்ப முடியவில்லை. மீண்டும் முயற்சிக்கவும்."),
  "form.honeypot": c("Leave this field empty", "இந்தப் புலத்தை காலியாக விடவும்", { note: "Hidden from people and screen readers; catches automated spam." }),
  // Nov/Dec 2026: link to the privacy page under the form consents (Tamil draft-review; privacy page itself is an unpublished draft).
  "form.privacyLink": c("How we use your details", "உங்கள் விவரங்களை நாங்கள் எவ்வாறு பயன்படுத்துகிறோம்"),
  // Membership application form (owner approval 21 Dec 2026). Tamil written by Claude: draft-review.
  "nav.membership": c("Membership", "உறுப்பினர் விண்ணப்பம்"),
  "membership.title": c("Membership application", "சபை உறுப்பினர் விண்ணப்பம்"),
  "membership.lead": c("Use this form to apply for membership of New Life Tamil AG Church, Kuwait, for yourself and your family. Our church team will read it and contact you.", "குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபையின் உறுப்பினராக, உங்களுக்கும் உங்கள் குடும்பத்தினருக்கும் விண்ணப்பிக்க இந்தப் படிவத்தைப் பயன்படுத்துங்கள். எங்கள் சபைக் குழு இதை வாசித்து உங்களைத் தொடர்புகொள்ளும்."),
  "membership.dateHint": c("Type the date (the slashes appear by themselves) or pick it from the calendar.", "தேதியை எழுதுங்கள் (சாய்கோடுகள் தாமாகவே வரும்) அல்லது நாள்காட்டியிலிருந்து தேர்ந்தெடுங்கள்."),
  "membership.eventDateHint": c("Type the date or pick it from the calendar. If you do not remember the day, choose \"Month and year only\" or \"Year only\" in the calendar.", "தேதியை எழுதுங்கள் அல்லது நாள்காட்டியிலிருந்து தேர்ந்தெடுங்கள். நாள் நினைவில் இல்லையெனில் நாள்காட்டியில் \"மாதம், ஆண்டு மட்டும்\" அல்லது \"ஆண்டு மட்டும்\" என்பதைத் தேர்ந்தெடுங்கள்."),
  "membership.child.addFirst": c("Add a child", "பிள்ளையைச் சேர்க்கவும்"),
  "membership.child.addMore": c("Add more", "மேலும் சேர்க்கவும்"),
  "membership.child.remove": c("Remove", "நீக்கு"),
  "membership.date.open": c("Choose a date", "தேதியைத் தேர்ந்தெடுக்கவும்"),
  "membership.date.dialog": c("Calendar", "நாள்காட்டி"),
  "membership.date.previous": c("Previous month", "முந்தைய மாதம்"),
  "membership.date.next": c("Next month", "அடுத்த மாதம்"),
  "membership.date.month": c("Month", "மாதம்"),
  "membership.date.year": c("Year", "ஆண்டு"),
  "membership.date.close": c("Close calendar", "நாள்காட்டியை மூடு"),
  "membership.date.monthOnly": c("Month and year only", "மாதம், ஆண்டு மட்டும்"),
  "membership.date.yearOnly": c("Year only", "ஆண்டு மட்டும்"),
  "membership.section.you": c("About you", "உங்களைப் பற்றி"),
  "membership.section.spouse": c("Wife or husband", "மனைவி / கணவர்"),
  "membership.section.children": c("Children (up to 6)", "பிள்ளைகள் (அதிகபட்சம் 6)"),
  "membership.section.declaration": c("Declaration", "உறுதிமொழி"),
  "membership.child": c("Child {n}", "பிள்ளை {n}"),
  "membership.choose": c("Select", "தேர்ந்தெடுக்கவும்"),
  "membership.field.name": c("Name", "பெயர்"),
  "membership.field.gender": c("Gender", "பாலினம்"),
  "membership.gender.male": c("Male", "ஆண்"),
  "membership.gender.female": c("Female", "பெண்"),
  "membership.field.marital": c("Marital status", "திருமண நிலை"),
  "membership.marital.married": c("Married", "திருமணமானவர்"),
  "membership.marital.single": c("Single", "திருமணமாகாதவர்"),
  "membership.field.homeAddress": c("Home address (in your home country)", "வீட்டு முகவரி (உங்கள் சொந்த நாட்டில்)"),
  "membership.field.homeAddressHint": c("Your permanent address in your native country.", "உங்கள் சொந்த நாட்டிலுள்ள நிரந்தர முகவரி."),
  "membership.field.kuwaitResidence": c("Where you live in Kuwait", "குவைத்தில் நீங்கள் வசிக்கும் இடம்"),
  "membership.field.kuwaitResidenceHint": c("The area or town.", "பகுதி அல்லது நகரம்."),
  "membership.field.phoneHome": c("Home phone", "வீட்டுத் தொலைபேசி"),
  "membership.field.phoneMobile": c("Mobile phone", "கைப்பேசி எண்"),
  "membership.field.email": c("Email address", "மின்னஞ்சல் முகவரி"),
  "membership.field.birth": c("Date of birth", "பிறந்த தேதி"),
  "membership.field.salvation": c("Salvation date", "இரட்சிப்பு பெற்ற தேதி"),
  "membership.field.baptized": c("Baptized date", "ஞானஸ்நானம் பெற்ற தேதி"),
  "membership.field.holySpirit": c("Holy Spirit received date", "பரிசுத்த ஆவியைப் பெற்ற தேதி"),
  "membership.field.marriage": c("Marriage date", "திருமண தேதி"),
  "membership.consent": c("I confirm that these details are true. I apply for membership of New Life Tamil AG Church, Kuwait for myself and the family members listed here. I agree that the Church Admin and the Membership Team may read and keep these details, including birth dates, to care for our church family and to remember birthdays.", "இந்த விவரங்கள் உண்மையானவை என்று உறுதிப்படுத்துகிறேன். எனக்காகவும் இங்கு குறிப்பிட்டுள்ள என் குடும்ப உறுப்பினர்களுக்காகவும் குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபையின் உறுப்பினராக விண்ணப்பிக்கிறேன். சபைக் குடும்பத்தைக் கவனித்துக்கொள்ளவும் பிறந்தநாட்களை நினைவில் கொள்ளவும், பிறந்த தேதிகள் உட்பட இந்த விவரங்களை சபை நிர்வாகியும் உறுப்பினர் குழுவும் வாசிக்கவும் வைத்திருக்கவும் சம்மதிக்கிறேன்.", { note: "Declaration and consent, version m-2026-12 (replaces the signature on the paper form). Needs careful review." }),
  "membership.submit": c("Send application", "விண்ணப்பத்தை அனுப்பு"),
  "membership.received": c("Thank you. Your application has been received. Our church team will contact you.", "நன்றி. உங்கள் விண்ணப்பம் கிடைத்தது. எங்கள் சபைக் குழு உங்களைத் தொடர்புகொள்ளும்."),
  "membership.sent.download": c("Download your form (PDF)", "உங்கள் படிவத்தைப் பதிவிறக்கவும் (PDF)"),
  "membership.sent.note": c("The download works for 30 minutes. The file contains your personal details, so keep it safe.", "30 நிமிடங்களுக்குள் பதிவிறக்கலாம். இந்தக் கோப்பில் உங்கள் தனிப்பட்ட விவரங்கள் உள்ளன, எனவே பாதுகாப்பாக வைத்திருங்கள்."),
  "membership.sent.expired": c("This download is no longer available. Your application has been received; you can ask the church for a copy.", "இப்போது பதிவிறக்க இயலாது. உங்கள் விண்ணப்பம் கிடைத்துள்ளது; பிரதி தேவைப்பட்டால் சபையிடம் கேளுங்கள்."),
  "membership.phone.country": c("Country code", "நாட்டுக் குறியீடு"),
  "membership.phone.search": c("Search country", "நாட்டைத் தேடுக"),
  "membership.phone.none": c("No country found", "நாடு எதுவும் கிடைக்கவில்லை"),
  "form.error.phoneIncomplete": c("The phone number is incomplete.", "தொலைபேசி எண் முழுமையாக இல்லை."),
  "form.error.phoneTooLong": c("That is too many digits for the selected country.", "தேர்ந்தெடுத்த நாட்டுக்கு இலக்கங்கள் அதிகமாக உள்ளன."),
  "form.error.name": c("Use letters only. Spaces, full stops, apostrophes and hyphens are allowed.", "எழுத்துகளை மட்டும் பயன்படுத்தவும். இடைவெளி, புள்ளி, ஒற்றை மேற்கோள் குறி, இணைப்புக் கோடு ஆகியவை அனுமதிக்கப்படும்."),
  "form.error.emoji": c("Please remove emoji and symbols.", "எமோஜி மற்றும் குறியீடுகளை நீக்கவும்."),
  "form.error.date": c("Enter a valid date, for example 21/12/2026.", "சரியான தேதியை உள்ளிடவும், எடுத்துக்காட்டு: 21/12/2026."),

  "prayer.title": c("Prayer request", "ஜெப விண்ணப்பம்"),
  "prayer.lead": c("Share what you would like us to pray for. Your request is read only by the Church Admin and the church's prayer team, and is never published.", "நாங்கள் எதற்காக ஜெபிக்க வேண்டும் என்பதைப் பகிருங்கள். உங்கள் விண்ணப்பத்தை சபை நிர்வாகியும் சபையின் ஜெபக் குழுவும் மட்டுமே வாசிப்பார்கள்; அது ஒருபோதும் வெளியிடப்படாது."),
  "prayer.field.body": c("Your prayer request", "உங்கள் ஜெப விண்ணப்பம்"),
  "prayer.field.contactRequested": c("Please contact me", "என்னைத் தொடர்பு கொள்ளவும்"),
  "prayer.field.contactHint": c("Only if you would like someone from the church to contact you.", "சபையிலிருந்து யாராவது உங்களைத் தொடர்பு கொள்ள விரும்பினால் மட்டும்."),
  "prayer.consent": c("I agree that the Church Admin and the prayer team may read this request and keep it for up to 12 months, unless I ask for it to be deleted sooner.", "சபை நிர்வாகியும் ஜெபக் குழுவும் இந்த விண்ணப்பத்தை வாசிக்கவும், நான் முன்கூட்டியே நீக்கக் கேட்காதவரை அதிகபட்சம் 12 மாதங்கள் வைத்திருக்கவும் சம்மதிக்கிறேன்.", { note: "Consent text, version p-2026-12 (12-month retention proposed, D9; owner to approve). Needs careful review." }),
  "prayer.submit": c("Send prayer request", "ஜெப விண்ணப்பத்தை அனுப்பு"),
  "prayer.received": c("Thank you. Your prayer request has been received.", "நன்றி. உங்கள் ஜெப விண்ணப்பம் பெறப்பட்டது."),
  "contactForm.title": c("Send us a message", "எங்களுக்குச் செய்தி அனுப்புங்கள்"),
  "contactForm.privacy": c("We use these details only to reply to you. The church keeps them for up to 12 months after the matter is closed, and never publishes them.", "உங்களுக்குப் பதிலளிக்க மட்டுமே இந்த விவரங்களைப் பயன்படுத்துகிறோம். விஷயம் முடிந்த பிறகு அதிகபட்சம் 12 மாதங்கள் சபை அவற்றை வைத்திருக்கும்; ஒருபோதும் வெளியிடாது."),
  "contactForm.submit": c("Send message", "செய்தியை அனுப்பு"),
  "contactForm.received": c("Thank you. Your message has been sent to the church.", "நன்றி. உங்கள் செய்தி சபைக்கு அனுப்பப்பட்டது."),
  "testimonyForm.title": c("Share your testimony", "உங்கள் சாட்சியைப் பகிருங்கள்"),
  "testimonyForm.lead": c("Tell us what God has done. The church reads every testimony before anything is published.", "தேவன் செய்ததைப் பகிருங்கள். எதுவும் வெளியிடப்படுவதற்கு முன் ஒவ்வொரு சாட்சியையும் சபை வாசிக்கும்."),
  "testimonyForm.field.title": c("Title", "தலைப்பு"),
  "testimonyForm.field.body": c("Your testimony", "உங்கள் சாட்சி"),
  "testimonyForm.field.display": c("Show my name as", "என் பெயரை இப்படிக் காட்டவும்"),
  "testimonyForm.display.full": c("Full name", "முழுப் பெயர்"),
  "testimonyForm.display.first": c("First name only", "முதல் பெயர் மட்டும்"),
  "testimonyForm.display.anonymous": c("Anonymous (no name)", "பெயர் இல்லாமல்"),
  "testimonyForm.field.contactHint": c("Private. Only if the church needs to ask you something; never published.", "தனிப்பட்டது. சபை உங்களிடம் ஏதாவது கேட்க வேண்டியிருந்தால் மட்டும்; ஒருபோதும் வெளியிடப்படாது."),
  "testimonyForm.consentPublish": c("I agree that the church may publish this testimony, edited for length and clarity, with the name I chose. I can ask for it to be removed at any time.", "நான் தேர்ந்தெடுத்த பெயருடன், நீளம் மற்றும் தெளிவுக்காகத் திருத்தப்பட்டு, இந்தச் சாட்சியைச் சபை வெளியிடச் சம்மதிக்கிறேன். இதை வெளியீட்டிலிருந்து நீக்கும்படி நான் எப்போது வேண்டுமானாலும் கேட்கலாம்.", { note: "Consent text, version t-2026-12. Needs careful review." }),
  "testimonyForm.consentOthers": c("I have not included private details about other people without their permission.", "மற்றவர்களின் அனுமதி இல்லாமல் அவர்களைப் பற்றிய தனிப்பட்ட விவரங்களை நான் சேர்க்கவில்லை.", { note: "Consent text, version t-2026-12 (wording unchanged). Needs careful review." }),
  "testimonyForm.submit": c("Send testimony", "சாட்சியை அனுப்பு"),
  "testimonyForm.received": c("Thank you. The church will read your testimony before anything is published.", "நன்றி. எதுவும் வெளியிடப்படுவதற்கு முன் சபை உங்கள் சாட்சியை வாசிக்கும்."),
  "gallery.lead": c("Photos from church life, published with permission.", "அனுமதியுடன் வெளியிடப்பட்ட சபை வாழ்க்கையின் படங்கள்."),
  "gallery.empty": c("Photos will appear here soon.", "படங்கள் விரைவில் இங்கே இடம்பெறும்."),
  "video.play": c("Play video", "காணொளியை இயக்கு"),
  "video.notice": c("Plays from YouTube. Nothing loads from YouTube until you press play.", "YouTube-இலிருந்து இயங்கும். நீங்கள் இயக்கும் வரை YouTube-இலிருந்து எதுவும் ஏற்றப்படாது."),
  "map.placeholder": c("A map and directions will be added once the church's location is confirmed.", "சபையின் இடம் உறுதிசெய்யப்பட்டதும் வரைபடமும் வழிகாட்டுதலும் சேர்க்கப்படும்."),
  "error.title": c("Something went wrong", "ஏதோ தவறு நடந்தது"),
  "error.body": c("This page could not be shown. Please try again.", "இந்தப் பக்கத்தைக் காட்ட முடியவில்லை. மீண்டும் முயற்சிக்கவும்."),
  "error.retry": c("Try again", "மீண்டும் முயற்சிக்கவும்"),

  // Accounts and sign-in (Phase 4b). Tamil approved by the owner on 2 Nov 2026 (phase4bApprovedTamil),
  // except auth.google and auth.or (draft-review; shown only if Google sign-in is configured).
  "auth.signIn.title": c("Sign in", "உள்நுழைக"),
  "auth.signUp.title": c("Create an account", "கணக்கை உருவாக்குக"),
  "auth.field.name": c("Full name", "முழுப் பெயர்"),
  "auth.field.email": c("Email address", "மின்னஞ்சல் முகவரி"),
  "auth.field.password": c("Password", "கடவுச்சொல்"),
  "auth.field.newPassword": c("New password", "புதிய கடவுச்சொல்"),
  "auth.passwordHint": c("At least 10 characters.", "குறைந்தது 10 எழுத்துகள்."),
  "auth.submit.signIn": c("Sign in", "உள்நுழைக"),
  "auth.submit.signUp": c("Create account", "கணக்கை உருவாக்கு"),
  "auth.google": c("Continue with Google", "Google மூலம் தொடரவும்", { note: "Shown only when Google sign-in is configured." }),
  "auth.or": c("or", "அல்லது"),
  "auth.forgot.link": c("Forgot your password?", "கடவுச்சொல்லை மறந்துவிட்டீர்களா?"),
  "auth.forgot.title": c("Reset your password", "கடவுச்சொல்லை மீட்டமைக்கவும்"),
  "auth.forgot.submit": c("Send reset link", "மீட்டமைப்பு இணைப்பை அனுப்பு"),
  "auth.forgot.sent": c(
    "If an account exists for that address, we have sent a link. It works for 1 hour.",
    "அந்த முகவரிக்கு கணக்கு இருந்தால், ஒரு இணைப்பை அனுப்பியுள்ளோம். அது 1 மணி நேரம் செல்லுபடியாகும்.",
    { note: "Same message whether or not the address is registered (prevents account discovery)." },
  ),
  "auth.signUp.sent": c(
    "Check your email. If this address can be registered, we have sent a verification link. It works for 24 hours.",
    "உங்கள் மின்னஞ்சலைப் பாருங்கள். இந்த முகவரியைப் பதிவு செய்ய முடிந்தால், சரிபார்ப்பு இணைப்பை அனுப்பியுள்ளோம். அது 24 மணி நேரம் செல்லுபடியாகும்.",
    { note: "Same message whether or not the address is already registered." },
  ),
  "auth.reset.title": c("Choose a new password", "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்"),
  "auth.reset.submit": c("Save new password", "புதிய கடவுச்சொல்லைச் சேமி"),
  "auth.reset.done": c("Your password has been changed. Please sign in.", "உங்கள் கடவுச்சொல் மாற்றப்பட்டது. மீண்டும் உள்நுழையவும்."),
  "auth.reset.invalid": c(
    "This link is invalid or has expired. Please request a new one.",
    "இந்த இணைப்பு செல்லாதது அல்லது காலாவதியானது. புதிய இணைப்பைக் கோருங்கள்.",
  ),
  // R4 mailbox-first registration (D1, D9; Nov 2026). English proposed; Tamil draft-review, owner
  // approval (gate G-D) before the first Church Admin activation.
  "auth.accountRequest.hint": c(
    "We will email you a link to choose your password.",
    "உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க ஒரு இணைப்பை மின்னஞ்சலில் அனுப்புவோம்.",
    { note: "R4 D1. Shown on the create-account form, which now asks only for an email address." },
  ),
  "auth.accountRequest.sent": c(
    "Check your email. If this address can be registered, we have sent a link to choose your password. It works for 1 hour.",
    "உங்கள் மின்னஞ்சலைப் பாருங்கள். இந்த முகவரியைப் பதிவு செய்ய முடிந்தால், உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க ஒரு இணைப்பை அனுப்பியுள்ளோம். அது 1 மணி நேரம் செல்லுபடியாகும்.",
    { note: "R4 D1. Same message for every address (prevents account discovery). Replaces auth.signUp.sent on the form." },
  ),
  "auth.accountRequest.retry": c(
    "The email may take a few minutes to arrive. If nothing arrives within 10 minutes, please request again.",
    "மின்னஞ்சல் வர சில நிமிடங்கள் ஆகலாம். 10 நிமிடங்களுக்குள் எதுவும் வரவில்லை என்றால், மீண்டும் கோருங்கள்.",
    { note: "R4 v6.1 §2.6 retry guidance, shown with auth.accountRequest.sent." },
  ),
  "auth.setPassword.title": c("Choose your password", "உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்கவும்", {
    note: "R4 D9. Page reached from the set-password email.",
  }),
  "auth.setPassword.submit": c("Save password", "கடவுச்சொல்லைச் சேமி", { note: "R4 D9." }),
  "auth.setPassword.done": c("Your password is set. Please sign in.", "உங்கள் கடவுச்சொல் அமைக்கப்பட்டது. உள்நுழையவும்.", { note: "R4 D9." }),
  "auth.verify.title": c("Email verification", "மின்னஞ்சல் சரிபார்ப்பு"),
  "auth.verify.done": c("Your email address is verified.", "உங்கள் மின்னஞ்சல் முகவரி சரிபார்க்கப்பட்டது."),
  "auth.verify.pending": c(
    "Please verify your email address before signing in. We have sent you a new link.",
    "உள்நுழைவதற்கு முன் உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும். புதிய இணைப்பை அனுப்பியுள்ளோம்.",
  ),
  "auth.error.invalid": c("Email or password is incorrect.", "மின்னஞ்சல் அல்லது கடவுச்சொல் தவறானது."),
  "auth.error.rateLimited": c("Too many attempts. Please try again later.", "அதிகமான முயற்சிகள். சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்."),
  "auth.error.generic": c("Something went wrong. Please try again.", "ஏதோ தவறு நடந்தது. மீண்டும் முயற்சிக்கவும்."),
  "auth.error.passwordShort": c("Use at least 10 characters.", "குறைந்தது 10 எழுத்துகளைப் பயன்படுத்தவும்."),
  "auth.noAccount": c("New here? Create an account", "புதியவரா? கணக்கை உருவாக்குங்கள்"),
  "auth.haveAccount": c("Already have an account? Sign in", "ஏற்கனவே கணக்கு உள்ளதா? உள்நுழைக"),
  "account.title": c("Your account", "உங்கள் கணக்கு"),
  "account.sessions": c("Signed-in devices", "உள்நுழைந்துள்ள சாதனங்கள்"),
  "account.thisDevice": c("This device", "இந்தச் சாதனம்"),
  "account.signOut": c("Sign out", "வெளியேறு"),
  "account.signOutOthers": c("Sign out of other devices", "மற்ற சாதனங்களிலிருந்து வெளியேறு"),

  // Two-factor sign-in (Phase 6b). Tamil approved by the owner on 2 Nov 2026 (phase6bApprovedTamil).
  // Terms: "two-factor sign-in" = இரு-படி உள்நுழைவு; "authenticator app" = அங்கீகரிப்புச் செயலி.
  "twoFactor.title": c("Two-factor sign-in", "இரு-படி உள்நுழைவு", {
    note: "Name of the feature on every two-factor screen. Other possible wording: இரு காரணி உள்நுழைவு, இரண்டு-படி சரிபார்ப்பு.",
  }),
  "twoFactor.lead": c(
    "Each time you sign in, you also enter a code from an authenticator app on your phone.",
    "ஒவ்வொரு முறை உள்நுழையும்போதும், உங்கள் கைப்பேசியிலுள்ள அங்கீகரிப்புச் செயலியிலிருந்து ஒரு குறியீட்டையும் உள்ளிடுவீர்கள்.",
    { note: "அங்கீகரிப்புச் செயலி = authenticator app (other possible wording: Authenticator செயலி). App names stay in English." },
  ),
  "twoFactor.required": c(
    "Church Admins must turn on two-factor sign-in before they can use the admin.",
    "சபை நிர்வாகிகள் நிர்வாகப் பகுதியைப் பயன்படுத்தும் முன் இரு-படி உள்நுழைவை இயக்க வேண்டும்.",
  ),
  "twoFactor.status.on": c("Two-factor sign-in is on.", "இரு-படி உள்நுழைவு இயக்கத்தில் உள்ளது."),
  "twoFactor.status.off": c("Two-factor sign-in is off.", "இரு-படி உள்நுழைவு இயக்கத்தில் இல்லை."),
  "twoFactor.step1": c("Step 1 of 3: Confirm your password", "படி 1 / 3: உங்கள் கடவுச்சொல்லை உறுதிப்படுத்தவும்"),
  "twoFactor.continue": c("Continue", "தொடரவும்"),
  "twoFactor.step2": c("Step 2 of 3: Add NLTAG to your authenticator app", "படி 2 / 3: உங்கள் அங்கீகரிப்புச் செயலியில் NLTAG-ஐச் சேர்க்கவும்"),
  "twoFactor.step2.help": c(
    "Scan the QR code with an authenticator app, such as Google Authenticator or Microsoft Authenticator. If you cannot scan it, type the setup key into the app instead.",
    "Google Authenticator அல்லது Microsoft Authenticator போன்ற அங்கீகரிப்புச் செயலியில் இந்த QR குறியீட்டை ஸ்கேன் செய்யவும். ஸ்கேன் செய்ய முடியவில்லை என்றால், அமைப்பு விசையைச் செயலியில் தட்டச்சு செய்யவும்.",
  ),
  "twoFactor.qr.label": c("QR code that adds NLTAG to an authenticator app", "அங்கீகரிப்புச் செயலியில் NLTAG-ஐச் சேர்க்கும் QR குறியீடு"),
  "twoFactor.setupKey": c("Setup key", "அமைப்பு விசை"),
  "twoFactor.step3": c("Step 3 of 3: Save your recovery codes and confirm", "படி 3 / 3: உங்கள் மீட்புக் குறியீடுகளைச் சேமித்து உறுதிப்படுத்தவும்"),
  "twoFactor.recovery.help": c(
    "If you lose your phone, each of these codes lets you sign in once. Print them or keep them somewhere safe. They are shown only now.",
    "உங்கள் கைப்பேசி தொலைந்தால், இந்தக் குறியீடுகள் ஒவ்வொன்றையும் கொண்டு ஒருமுறை உள்நுழையலாம். இவற்றை அச்சிடவும் அல்லது பாதுகாப்பான இடத்தில் வைக்கவும். இவை இப்போது மட்டுமே காட்டப்படும்.",
  ),
  "twoFactor.recovery.listLabel": c("Your recovery codes", "உங்கள் மீட்புக் குறியீடுகள்"),
  "twoFactor.recovery.download": c("Download the codes as a text file", "குறியீடுகளை உரைக் கோப்பாகப் பதிவிறக்கு"),
  "twoFactor.recovery.saved": c("I have saved my recovery codes in a safe place.", "என் மீட்புக் குறியீடுகளைப் பாதுகாப்பான இடத்தில் சேமித்துவிட்டேன்."),
  "twoFactor.recovery.savedRequired": c("Please confirm that you have saved your recovery codes.", "உங்கள் மீட்புக் குறியீடுகளைச் சேமித்ததை உறுதிப்படுத்தவும்."),
  "twoFactor.field.code": c("6-digit code from the app", "செயலியிலுள்ள 6 இலக்கக் குறியீடு"),
  "twoFactor.confirm.submit": c("Turn on two-factor sign-in", "இரு-படி உள்நுழைவை இயக்கு"),
  "twoFactor.enabled.done": c(
    "Two-factor sign-in is now on. You have been signed out of your other devices.",
    "இரு-படி உள்நுழைவு இப்போது இயக்கத்தில் உள்ளது. உங்கள் மற்ற சாதனங்களிலிருந்து வெளியேற்றப்பட்டுள்ளீர்கள்.",
  ),
  "twoFactor.recovery.title": c("Recovery codes", "மீட்புக் குறியீடுகள்"),
  "twoFactor.recovery.remaining": c("Unused recovery codes: {n} of 10.", "பயன்படுத்தப்படாத மீட்புக் குறியீடுகள்: 10-இல் {n}.", {
    note: "{n} is replaced with a number.",
  }),
  "twoFactor.regenerate.help": c(
    "Making new codes stops all your old recovery codes from working. Enter your password and a current code from the app.",
    "புதிய குறியீடுகளை உருவாக்கினால், உங்கள் பழைய மீட்புக் குறியீடுகள் அனைத்தும் செயலிழக்கும். உங்கள் கடவுச்சொல்லையும் செயலியிலுள்ள தற்போதைய குறியீட்டையும் உள்ளிடவும்.",
  ),
  "twoFactor.regenerate.submit": c("Make new recovery codes", "புதிய மீட்புக் குறியீடுகளை உருவாக்கு"),
  "twoFactor.regenerate.done": c("New recovery codes are ready. Your old codes no longer work.", "புதிய மீட்புக் குறியீடுகள் தயார். உங்கள் பழைய குறியீடுகள் இனி செயல்படாது."),
  "twoFactor.disable.title": c("Turn off two-factor sign-in", "இரு-படி உள்நுழைவை நிறுத்து"),
  "twoFactor.disable.help": c(
    "Use this when you replace your phone: turn it off, then set it up again on the new phone. While it is off, a Church Admin cannot use the admin.",
    "கைப்பேசியை மாற்றும்போது இதைப் பயன்படுத்தவும்: இதை நிறுத்தி, புதிய கைப்பேசியில் மீண்டும் அமைக்கவும். இது நிறுத்தப்பட்டிருக்கும்போது சபை நிர்வாகி நிர்வாகப் பகுதியைப் பயன்படுத்த முடியாது.",
  ),
  "twoFactor.disable.submit": c("Turn off two-factor sign-in", "இரு-படி உள்நுழைவை நிறுத்து"),
  "twoFactor.disable.done": c("Two-factor sign-in is off.", "இரு-படி உள்நுழைவு நிறுத்தப்பட்டது."),
  "twoFactor.field.currentCode": c("Code from the app, or a recovery code", "செயலியிலுள்ள குறியீடு அல்லது ஒரு மீட்புக் குறியீடு"),
  "twoFactor.challenge.title": c("Enter your sign-in code", "உங்கள் உள்நுழைவுக் குறியீட்டை உள்ளிடவும்"),
  "twoFactor.challenge.lead": c(
    "Open your authenticator app and enter the 6-digit code shown for NLTAG.",
    "உங்கள் அங்கீகரிப்புச் செயலியைத் திறந்து, NLTAG-க்குக் காட்டப்படும் 6 இலக்கக் குறியீட்டை உள்ளிடவும்.",
  ),
  "twoFactor.field.recoveryCode": c("Recovery code", "மீட்புக் குறியீடு"),
  "twoFactor.recovery.hint": c("Each recovery code works only once.", "ஒவ்வொரு மீட்புக் குறியீடும் ஒருமுறை மட்டுமே செயல்படும்."),
  "twoFactor.useRecovery": c("Use a recovery code instead", "அதற்குப் பதிலாக மீட்புக் குறியீட்டைப் பயன்படுத்து"),
  "twoFactor.useApp": c("Use the authenticator app instead", "அதற்குப் பதிலாக அங்கீகரிப்புச் செயலியைப் பயன்படுத்து"),
  "twoFactor.verify": c("Verify", "சரிபார்"),
  "twoFactor.error.code": c("That code is not correct. Check it and try again.", "அந்தக் குறியீடு சரியானதல்ல. சரிபார்த்து மீண்டும் முயற்சிக்கவும்."),
  "twoFactor.error.expired": c(
    "This sign-in has expired or had too many attempts. Please sign in again.",
    "இந்த உள்நுழைவு காலாவதியானது அல்லது அதிக முயற்சிகள் செய்யப்பட்டன. மீண்டும் உள்நுழையவும்.",
  ),
  "twoFactor.error.locked": c(
    "Too many incorrect codes. Please wait 15 minutes and try again.",
    "பல தவறான குறியீடுகள். 15 நிமிடங்கள் காத்திருந்து மீண்டும் முயற்சிக்கவும்.",
  ),
  "twoFactor.error.password": c("The password is not correct.", "கடவுச்சொல் சரியானதல்ல."),
  "twoFactor.error.fresh": c(
    "For your safety, sign out and sign in again before changing two-factor sign-in.",
    "உங்கள் பாதுகாப்பிற்காக, இரு-படி உள்நுழைவை மாற்றும் முன் வெளியேறி மீண்டும் உள்நுழையவும்.",
  ),
  "account.twoFactor.setUp": c("Set up two-factor sign-in", "இரு-படி உள்நுழைவை அமைக்கவும்"),
  "account.twoFactor.manage": c("Manage two-factor sign-in", "இரு-படி உள்நுழைவை நிர்வகிக்கவும்"),
  "account.back": c("Back to your account", "உங்கள் கணக்குக்குத் திரும்பு"),

  // Account emails (Phase 4b). {church} is replaced with the confirmed church name. Tamil approved 2 Nov 2026.
  "email.verify.subject": c("Verify your email address", "உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்கவும்"),
  "email.verify.body": c(
    "Open the link below to verify your email address. It works for 24 hours.",
    "உங்கள் மின்னஞ்சல் முகவரியைச் சரிபார்க்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 24 மணி நேரம் செல்லுபடியாகும்.",
  ),
  "email.reset.subject": c("Reset your password", "உங்கள் கடவுச்சொல்லை மீட்டமைக்கவும்"),
  "email.reset.body": c(
    "Open the link below to choose a new password. It works for 1 hour.",
    "புதிய கடவுச்சொல்லைத் தேர்ந்தெடுக்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 1 மணி நேரம் செல்லுபடியாகும்.",
  ),
  // R4 D9 (Nov 2026): the first-password email of mailbox-first registration. English proposed;
  // Tamil is a draft for owner review (draft-review) and must be approved (gate G-D) before the
  // first Church Admin is activated. Reuses the approved phrasing of email.reset.body where it can.
  "email.setPassword.subject": c("Set your password", "உங்கள் கடவுச்சொல்லை அமைக்கவும்", {
    note: "R4 D9. Sent when an account is requested for a listed address that has no password yet.",
  }),
  "email.setPassword.body": c(
    "An account has been requested for this email address. Open the link below to choose your password. It works for 1 hour.",
    "இந்த மின்னஞ்சல் முகவரிக்கு ஒரு கணக்கு கோரப்பட்டுள்ளது. உங்கள் கடவுச்சொல்லைத் தேர்ந்தெடுக்க கீழே உள்ள இணைப்பைத் திறக்கவும். அது 1 மணி நேரம் செல்லுபடியாகும்.",
    { note: "R4 D9. The second and third sentences reuse the approved wording of email.reset.body." },
  ),
  "email.ignore": c(
    "If you did not ask for this, you can ignore this email.",
    "நீங்கள் இதைக் கோரவில்லை என்றால், இந்த மின்னஞ்சலைப் புறக்கணிக்கலாம்.",
  ),
  "email.footer": c(
    "This message was sent automatically by the {church} website.",
    "இந்தச் செய்தி {church} இணையதளத்தால் தானாக அனுப்பப்பட்டது.",
  ),

  // Sign-in protection alert (M1 security fix, Nov 2026). English proposed; Tamil is a draft for
  // owner review. Until the Tamil is confirmed the alert is sent in English only (templates.ts).
  "email.signInThrottled.subject": c(
    "Repeated wrong sign-in attempts on your account",
    "உங்கள் கணக்கில் பலமுறை தவறான உள்நுழைவு முயற்சிகள்",
  ),
  "email.signInThrottled.body": c(
    "Someone has tried several times to sign in to your account with a wrong password, so sign-in attempts from browsers you have not used before are being slowed down for a while. You can still sign in from a browser you have signed in with before. Your password and, for Church Admins, your authenticator code are still required. If this was not you, consider changing your password after you sign in.",
    "யாரோ தவறான கடவுச்சொல்லுடன் உங்கள் கணக்கில் பலமுறை உள்நுழைய முயன்றுள்ளனர். அதனால், நீங்கள் இதுவரை பயன்படுத்தாத உலாவிகளிலிருந்து வரும் உள்நுழைவு முயற்சிகள் சிறிது நேரம் மெதுவாக்கப்பட்டுள்ளன. நீங்கள் முன்பு உள்நுழைந்த உலாவியிலிருந்து இன்னும் உள்நுழையலாம். உங்கள் கடவுச்சொல்லும், சபை நிர்வாகிகளுக்கு அங்கீகரிப்புச் செயலியின் குறியீடும் தொடர்ந்து தேவைப்படும். இது நீங்கள் இல்லையென்றால், உள்நுழைந்த பின் உங்கள் கடவுச்சொல்லை மாற்றுவதைக் கருத்தில் கொள்ளுங்கள்.",
  ),


  // Minimal redesign (24 Dec 2026). English from the owner-approved design; Tamil awaits owner approval.
  "nav.music": c("Music", "பாடல்கள்"),
  "nav.articles": c("Articles", "கட்டுரைகள்"),
  "footer.church": c("Church", "சபை", { note: "Footer column title." }),
  "footer.watch": c("Watch", "காண்க", { note: "Footer column title: sermons, music, articles, YouTube." }),
  "footer.worship": c("Worship", "ஆராதனை", { note: "Footer column title." }),
  "footer.touch": c("Get in touch", "தொடர்புக்கு", { note: "Footer column title." }),
  "footer.directions": c("Get directions", "வழியைக் காண்க", { note: "Opens the church's Google Maps link." }),
  "footer.privacy": c("Privacy", "தனியுரிமை", { note: "Footer link; shown only when the church has published the privacy page." }),
  "cta.contactUs": c("Contact us", "தொடர்பு கொள்ள"),
  "cta.backHome": c("Back to home", "முகப்புக்குத் திரும்பவும்"),
  "cta.back": c("Back to {page}", "{page}: திரும்பிச் செல்லவும்", { note: "Screen-reader name of the back link above a detail page. {page} is a page name, e.g. Sermons." }),
  "join.lead": c("Main worship is {when}, in the {where}.", "சபை ஆராதனை: {when}, {where}.", { note: "{when} and {where} come from the confirmed schedule." }),
  "home.lead": c("A Tamil-speaking church family in Kuwait that gathers to worship God, learn from His Word and grow together in faith.", "தேவனை ஆராதிக்கவும், அவருடைய வார்த்தையைக் கற்றுக்கொள்ளவும், விசுவாசத்தில் ஒன்றாக வளரவும் கூடிவருகிற தமிழ் பேசும் சபைக் குடும்பம் நாங்கள்.", { note: "Taken from the approved welcome text (launch sheet). Replaced by the summary of the CMS page \"welcome\" once published." }),
  "home.watchSermons": c("Watch sermons", "தேவ செய்திகளைப் பார்க்க"),
  "home.history.title": c("Born from a desire to worship in Tamil", "எங்கள் வரலாறு", { note: "English words from the approved history. Tamil is the approved page title." }),
  "home.history.lead": c("Our church officially began in Kuwait on 10 July 2005, after house prayer meetings and a camp ministry in which more than 40 Tamil men accepted Christ.", "தமிழில் ஆராதிக்க வேண்டும் என்ற வாஞ்சையினால், குவைத்தில் நியூ லைஃப் தமிழ் ஏ.ஜி. சபை 2005 ஜூலை 10 அன்று அதிகாரப்பூர்வமாகத் தொடங்கப்பட்டது.", { note: "Tamil is the approved summary from the launch sheet." }),
  "home.history.action": c("Read our history", "வரலாற்றை வாசிக்க"),
  "home.sermons.title": c("Messages by Sister Chellachy", "சகோதரி செல்லாச்சி அவர்களின் தேவ செய்திகள்"),
  "home.sermons.lead": c("Our founder’s messages in Tamil, recorded for the church family.", "எங்கள் சபை ஸ்தாபகர் சபைக் குடும்பத்திற்காகத் தமிழில் பதிவு செய்த தேவ செய்திகள்."),
  "home.sermons.testimony": c("Her testimony", "அவருடைய சாட்சி", { note: "Button to Sister Chellachy's testimony." }),
  "home.music.title": c("Songs from our church family", "எங்கள் சபைக் குடும்பத்தின் பாடல்கள்"),
  "home.schedule.title": c("Gather with us through the week", "ஆராதனை அட்டவணை", { note: "Tamil is the approved schedule heading." }),
  "home.ministries.title": c("Find your place with us", "எங்களோடு இணைந்து ஊழியம் செய்யுங்கள்"),
  "card.sermon": c("Sermon", "தேவ செய்தி"),
  "card.inTamil": c("In Tamil", "தமிழில்"),
  "card.musicVideo": c("Music video", "பாடல் காணொளி"),
  "card.article": c("Article", "கட்டுரை"),
  "card.watch": c("Watch", "பார்க்க", { note: "Button on a sermon card." }),
  "card.play": c("Play", "இயக்கு", { note: "Button on a song card." }),
  "card.read": c("Read", "வாசிக்க", { note: "Button on an article card." }),
  "card.minutes": c("{n} min", "{n} நிமிடங்கள்", { note: "Length of a sermon." }),
  "rail.earlier": c("Earlier songs", "முந்தைய பாடல்கள்", { note: "Arrow button." }),
  "rail.more": c("More songs", "மேலும் பாடல்கள்", { note: "Arrow button and heading below a song." }),
  "music.viewAll": c("View all music", "அனைத்துப் பாடல்களும்"),
  "music.lead": c("Songs of worship sung by our church family and the Sunday School children.", "எங்கள் சபைக் குடும்பமும் ஞாயிறு பள்ளிப் பிள்ளைகளும் பாடிய ஆராதனைப் பாடல்கள்."),
  "music.songs": c("Songs", "பாடல்கள்"),
  "music.playNewest": c("Play newest song", "புதிய பாடலை இயக்கு"),
  "music.channel": c("YouTube channel", "YouTube சேனல்"),
  "music.playlist": c("Playlist", "காணொளித் தொகுப்பு"),
  "music.playAll": c("Play all", "அனைத்தையும் இயக்கு"),
  "song.sungBy": c("Sung by {name}", "பாடியவர்: {name}"),
  "song.field.sungBy": c("Sung by", "பாடியவர்"),
  "song.field.language": c("Language", "மொழி"),
  "song.field.shared": c("Shared on", "பகிர்ந்த நாள்"),
  "song.language.TA": c("Tamil", "தமிழ்"),
  "song.language.ML": c("Malayalam", "மலையாளம்"),
  "song.language.EN": c("English", "ஆங்கிலம்"),
  "song.language.HI": c("Hindi", "இந்தி"),
  "song.language.TA_ML": c("Tamil and Malayalam", "தமிழ், மலையாளம்"),
  "sermons.lead": c("Messages in Tamil from our church family.", "எங்கள் சபைக் குடும்பத்தின் தமிழ் தேவ செய்திகள்."),
  "sermons.all": c("All", "அனைத்தும்", { note: "First choice of the speaker filter." }),
  "sermons.none.title": c("No sermons found", "தேவ செய்திகள் எதுவும் கிடைக்கவில்லை"),
  "sermons.none.body": c("Nothing matches “{q}”. Try a shorter word, or look through all sermons.", "“{q}” என்பதற்குப் பொருந்துவது எதுவும் இல்லை. சிறிய சொல்லை முயற்சிக்கவும், அல்லது அனைத்து தேவ செய்திகளையும் பாருங்கள்."),
  "sermons.showAll": c("Show all sermons", "அனைத்து தேவ செய்திகளையும் காண்க"),
  "sermon.more": c("More sermons", "மேலும் தேவ செய்திகள்"),
  "sermon.chapters": c("In this message", "இந்தச் செய்தியில்", { note: "List of moments in the video." }),
  "ministries.lead": c("Prayer, worship and teaching for every part of the church family.", "சபைக் குடும்பத்தின் ஒவ்வொரு பிரிவினருக்குமான ஜெபம், ஆராதனை, போதனை."),
  "ministries.serve.title": c("Would you like to serve?", "நீங்களும் ஊழியம் செய்ய விரும்புகிறீர்களா?"),
  "ministries.serve.lead": c("Tell us which ministry interests you and we will contact you.", "எந்த ஊழியத்தில் உங்களுக்கு விருப்பம் என்று சொல்லுங்கள்; நாங்கள் உங்களைத் தொடர்புகொள்வோம்."),
  "testimonies.eyebrow": c("Testimony", "சாட்சி"),
  "testimonies.living.title": c("A Living Testimony", "ஒரு ஜீவனுள்ள சாட்சி", { note: "Title of Sister Chellachy's three videos." }),
  "testimonies.living.lead": c("Sister Chellachy tells her own story in three parts.", "சகோதரி செல்லாச்சி அவர்கள் தம்முடைய சாட்சியை மூன்று பகுதிகளாகச் சொல்கிறார்கள்."),
  "testimonies.part": c("Part {n}", "பகுதி {n}"),
  "testimonies.watchFirst": c("Watch part 1", "பகுதி 1-ஐப் பார்க்க"),
  "testimonies.share.lead": c("The church reads every testimony before anything is published.", "எந்தச் சாட்சியும் வெளியிடப்படுவதற்கு முன் சபை அதை வாசிக்கும்."),
  "testimonies.more": c("More testimonies", "மேலும் சாட்சிகள்"),
  "articles.lead": c("Stories, teaching and news from our church family.", "எங்கள் சபைக் குடும்பத்தின் வரலாறு, போதனை மற்றும் செய்திகள்."),
  "articles.next": c("Read next", "அடுத்து வாசிக்க"),
  "articles.empty": c("Articles will appear here soon.", "கட்டுரைகள் விரைவில் இங்கே இடம்பெறும்."),
  "verse.downloadPicture": c("Download picture", "படத்தைப் பதிவிறக்கு"),
  "verse.earlier": c("Earlier verses", "முந்தைய வசனங்கள்"),
  "gallery.youtube": c("Until then, you can see our videos on YouTube.", "அதுவரை எங்கள் காணொளிகளை YouTube-இல் பார்க்கலாம்."),
  "worship.special.empty": c("The next one will appear here with its date, speaker and place.", "அடுத்த கூட்டம் அதன் நாள், பேச்சாளர், இடம் ஆகிய விவரங்களுடன் இங்கே இடம்பெறும்."),
  "about.fact.began.value": c("10 July 2005", "2005 ஜூலை 10", { note: "Approved date, Tamil form from the launch sheet." }),
  "about.fact.began.label": c("The church officially began", "சபை அதிகாரப்பூர்வமாகத் தொடங்கப்பட்ட நாள்"),
  "about.fact.camp.value": c("More than 40", "40-க்கும் மேற்பட்டோர்"),
  "about.fact.camp.label": c("Tamil men accepted Christ at a camp ministry", "முகாம் ஊழியத்தில் கிறிஸ்துவை ஏற்றுக்கொண்ட தமிழ் சகோதரர்கள்"),
  "about.fact.neck.label": c("A room for the new church was arranged at the National Evangelical Church Kuwait", "புதிய சபைக்காக நேஷனல் இவாஞ்சலிக்கல் சர்ச் குவைத்தில் ஓர் அறை ஒழுங்குசெய்யப்பட்டது", { note: "Tamil is the approved sentence from the launch sheet." }),
  "about.founder.eyebrow": c("Our founder", "எங்கள் ஸ்தாபகர்"),
  "about.founder.title": c("We remember Sister Chellachy Baby Jobu", "சகோதரி செல்லாச்சி பேபி ஜோபு அவர்களை நினைவுகூருகிறோம்"),
  "about.founder.lead": c("She shared the story of the church’s beginning and encouraged believers to serve humbly and stay united.", "அவர்கள் சபையின் ஆரம்ப வரலாற்றைப் பகிர்ந்துகொண்டதோடு, விசுவாசிகள் தாழ்மையுடன் ஊழியம் செய்யவும் ஒருமனதாயிருக்கவும் ஊக்குவித்தார்கள்.", { note: "Tamil is the approved sentence from the launch sheet." }),
  "about.founder.action": c("Hear her testimony", "அவருடைய சாட்சியைக் கேளுங்கள்"),
  "about.join.title": c("Become part of the family", "எங்கள் சபைக் குடும்பத்தில் இணையுங்கள்"),
  "about.join.lead": c("Come and worship with us on Friday, or apply for membership.", "வெள்ளிக்கிழமை எங்களோடு ஆராதிக்க வாருங்கள், அல்லது உறுப்பினராக விண்ணப்பியுங்கள்."),
  "about.join.leadShort": c("Come and worship with us on Friday.", "வெள்ளிக்கிழமை எங்களோடு ஆராதிக்க வாருங்கள்.", { note: "Used while the membership form is closed." }),
  "membership.section.faith": c("Your faith", "உங்கள் விசுவாச வாழ்க்கை"),
  "membership.section.youHint": c("Fields marked Optional can be left blank.", "விருப்பத்திற்குரிய புலங்களை நீங்கள் காலியாக விடலாம்."),
  "membership.section.faithHint": c("If you do not remember the full date, the month and year are enough.", "முழுத் தேதி நினைவில் இல்லையென்றால், மாதமும் ஆண்டும் போதும்."),
} as const satisfies Record<string, UiString>;

export type UiStringKey = keyof typeof uiStrings;
export type Locale = "ta" | "en";

export function t(key: UiStringKey, locale: Locale): string {
  return uiStrings[key][locale];
}
