import type { PublicItem } from "@/server/cms/public";
import type { Locale } from "./ui-strings";

/**
 * Launch content approved by the church ("NLTAG Launch Sheet", reviewed and approved by the
 * church; received by the owner on 10 Dec 2026). Reproduced exactly: do not rephrase, shorten or
 * "correct" it. Dates, names and contact details here come only from that sheet.
 *
 * It is a fallback for the three reserved CMS pages (welcome, about, contact): the website shows
 * the published CMS page when one exists, and these texts otherwise, so the church can take over
 * in the CMS at any time without a code change. Services are NOT repeated here; worship times
 * come only from src/content/schedule.ts (Gate 0). Scripture is never added here.
 *
 * Added after the sheet, by the owner: the contact page's address line "NECK, Kuwait" (17 Dec 2026), with its
 * Tamil (முகவரி / குவைத்) approved by the owner on 20 Dec 2026. No street address.
 *
 * Still to confirm with the church (not in the sheet): the history is given as a short summary,
 * the founder's role and dates beyond 10 July 2005 are not stated, and leadership names are not
 * supplied. Nothing has been added to fill those gaps.
 */
type Page = { title: string; summary: string; bodyMd: string; seoDescription: string };

const welcome: Record<Locale, Page> = {
  en: {
    title: "Welcome",
    summary:
      "Welcome to New Life Tamil AG Church, Kuwait. We are a Tamil-speaking church family that gathers to worship God, learn from His Word and grow together in faith.",
    bodyMd:
      "Welcome to New Life Tamil AG Church, Kuwait. We are a Tamil-speaking church family that gathers to worship God, learn from His Word and grow together in faith. Whether you are exploring the Christian faith or looking for a church home, we would be glad to meet you.",
    seoDescription: "",
  },
  ta: {
    title: "வரவேற்பு",
    summary:
      "குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபைக்கு உங்களை அன்புடன் வரவேற்கிறோம். தேவனை ஆராதிக்கவும், அவருடைய வார்த்தையைக் கற்றுக்கொள்ளவும், விசுவாசத்தில் ஒன்றாக வளரவும் கூடிவருகிற தமிழ் பேசும் சபைக் குடும்பம் நாங்கள்.",
    bodyMd:
      "குவைத் நியூ லைஃப் தமிழ் ஏ.ஜி. சபைக்கு உங்களை அன்புடன் வரவேற்கிறோம். தேவனை ஆராதிக்கவும், அவருடைய வார்த்தையைக் கற்றுக்கொள்ளவும், விசுவாசத்தில் ஒன்றாக வளரவும் கூடிவருகிற தமிழ் பேசும் சபைக் குடும்பம் நாங்கள். நீங்கள் கிறிஸ்தவ விசுவாசத்தை அறிய விரும்பினாலும், ஒரு சபையைத் தேடிக்கொண்டிருந்தாலும், உங்களைச் சந்திப்பதில் மகிழ்ச்சியடைவோம்.",
    seoDescription: "",
  },
};

const about: Record<Locale, Page> = {
  en: {
    title: "Our history",
    summary: "New Life Tamil AG Church officially began in Kuwait on 10 July 2005, born from a desire to worship in Tamil.",
    bodyMd: [
      "New Life Tamil AG Church officially began in Kuwait on 10 July 2005, born from a desire to worship in Tamil. The journey included house prayer meetings and a camp ministry in which more than 40 Tamil men accepted Christ. A room for the new church was arranged at the National Evangelical Church Kuwait.",
      "We remember with gratitude the late Sister Chellachy Baby Jobu, our founder, who shared the story of the church's beginning and encouraged believers to serve humbly and stay united.",
      "## Our vision",
      "To be a united, Spirit-led Tamil church family that lives in holiness, shows Christ's love and is ready for His return.",
      "## Our mission",
      "To share the good news of Jesus Christ, disciple believers through God's Word, encourage baptism and prayer, strengthen families and young people, and serve others with humility and compassion.",
    ].join("\n\n"),
    seoDescription: "",
  },
  ta: {
    title: "எங்கள் வரலாறு",
    summary: "தமிழில் ஆராதிக்க வேண்டும் என்ற வாஞ்சையினால், குவைத்தில் நியூ லைஃப் தமிழ் ஏ.ஜி. சபை 2005 ஜூலை 10 அன்று அதிகாரப்பூர்வமாகத் தொடங்கப்பட்டது.",
    bodyMd: [
      "தமிழில் ஆராதிக்க வேண்டும் என்ற வாஞ்சையினால், குவைத்தில் நியூ லைஃப் தமிழ் ஏ.ஜி. சபை 2005 ஜூலை 10 அன்று அதிகாரப்பூர்வமாகத் தொடங்கப்பட்டது. இந்தப் பயணத்தில் வீட்டு ஜெபக்கூட்டங்களும், 40-க்கும் மேற்பட்ட தமிழ் சகோதரர்கள் கிறிஸ்துவை ஏற்றுக்கொண்ட முகாம் ஊழியமும் இடம்பெற்றன. புதிய சபைக்காக நேஷனல் இவாஞ்சலிக்கல் சர்ச் குவைத்தில் (NECK) ஓர் அறை ஒழுங்குசெய்யப்பட்டது.",
      "எங்கள் சபையின் ஸ்தாபகரான மறைந்த சகோதரி செல்லாச்சி பேபி ஜோபு அவர்களை நன்றியுடன் நினைவுகூருகிறோம். அவர்கள் சபையின் ஆரம்ப வரலாற்றைப் பகிர்ந்துகொண்டதோடு, விசுவாசிகள் தாழ்மையுடன் ஊழியம் செய்யவும் ஒருமனதாயிருக்கவும் ஊக்குவித்தார்கள்.",
      "## எங்கள் தரிசனம்",
      "பரிசுத்த ஆவியானவரால் நடத்தப்பட்டு, பரிசுத்தமாய் வாழ்ந்து, கிறிஸ்துவின் அன்பை வெளிப்படுத்தி, அவருடைய வருகைக்கு ஆயத்தமாயிருக்கும் ஒருமனப்பட்ட தமிழ் சபைக் குடும்பமாக விளங்குவது.",
      "## எங்கள் ஊழிய நோக்கம்",
      "இயேசு கிறிஸ்துவின் நற்செய்தியைப் பகிர்வது, தேவனுடைய வார்த்தையின் மூலம் விசுவாசிகளைச் சீஷராக்குவது, ஞானஸ்நானத்தையும் ஜெபத்தையும் ஊக்குவிப்பது, குடும்பங்களையும் வாலிபர்களையும் பலப்படுத்துவது, தாழ்மையோடும் மனதுருக்கத்தோடும் பிறருக்குச் சேவை செய்வது.",
    ].join("\n\n"),
    seoDescription: "",
  },
};

const contact: Record<Locale, Page> = {
  en: {
    title: "Contact us",
    summary: "",
    bodyMd: [
      "- **Address:** NECK, Kuwait",
      "- **Phone:** +965 66543900, +965 99285205",
      "- **Email:** [newlifetamilassembly@gmail.com](mailto:newlifetamilassembly@gmail.com)",
      "- **Facebook:** [https://www.facebook.com/nltagkwt/](https://www.facebook.com/nltagkwt/)",
    ].join("\n"),
    seoDescription: "",
  },
  ta: {
    title: "தொடர்புக்கு",
    summary: "",
    bodyMd: [
      "- **முகவரி:** NECK, குவைத்",
      "- **தொலைபேசி:** +965 66543900, +965 99285205",
      "- **மின்னஞ்சல்:** [newlifetamilassembly@gmail.com](mailto:newlifetamilassembly@gmail.com)",
      "- **முகநூல் (Facebook):** [https://www.facebook.com/nltagkwt/](https://www.facebook.com/nltagkwt/)",
    ].join("\n"),
    seoDescription: "",
  },
};

const launchPages = { welcome, about, contact } as const;

/** The church-approved launch text for a reserved page, or null for any other slug. */
export function launchPage(slug: string, locale: Locale): PublicItem | null {
  const set = (launchPages as Record<string, Record<Locale, Page> | undefined>)[slug];
  const p = set?.[locale];
  if (!p) return null;
  return {
    id: `launch-${slug}`,
    type: "PAGE",
    slug,
    featured: false,
    unlisted: true,
    publishedAt: null,
    title: p.title,
    summary: p.summary,
    bodyMd: p.bodyMd,
    seoTitle: "",
    seoDescription: p.seoDescription,
  };
}
