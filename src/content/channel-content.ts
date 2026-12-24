import type { PublicArticle, PublicSermon, PublicSong } from "@/server/cms/public";
import { launchPage } from "./launch-content";
import { painting, songPicture, type PaintingName, type SongPictureName } from "./paintings";
import type { Locale } from "./ui-strings";

/**
 * Videos of the church's own YouTube channel (@newlifetamilagchurchkuwait1651), used by the owner's
 * request of 24 Dec 2026. They fill Sermons, Music and Testimonies until the church publishes its
 * own records in the CMS: as soon as one published sermon (or song) exists, the CMS list is shown
 * instead (src/server/cms/public-site.ts), so the church takes over without a code change.
 *
 * Titles, singers, lengths and dates are those of the channel; `sharedOn` is the day a video was
 * published there, not the day a message was preached. English summaries are part of the approved
 * design; the Tamil was approved by the owner on 24 Dec 2026 (`channelApprovedTamil`).
 * No lyrics (permission needed), no health or family details, no YouTube pictures: cards show
 * church paintings and nothing loads from YouTube before a visitor presses play.
 */

export const channelUrl = "https://www.youtube.com/@newlifetamilagchurchkuwait1651";
export const facebookUrl = "https://www.facebook.com/nltagkwt/";
export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

type Text = Record<Locale, string>;
const base = { featured: false, unlisted: false, publishedAt: null, seoTitle: "", seoDescription: "" } as const;

interface Sermon {
  video: string; slug: string; picture: PaintingName; minutes: number; title: Text; summary: Text; body?: Text;
  speaker?: Text; reference?: Text; chapters?: { at: number; label: Text }[];
}

const sister: Text = { en: "Sis. Chellachy", ta: "சகோதரி செல்லாச்சி" };

const sermons: Sermon[] = [
  {
    video: "nBuCrZ6qYrs", slug: "who-is-our-enemy", picture: "house", minutes: 20, speaker: sister,
    title: { ta: "நம் சத்துரு யார்?", en: "Who is our enemy?" },
    reference: { en: "Matthew 10:36", ta: "மத்தேயு 10:36" },
    summary: {
      en: "A message on Matthew 10:36 about what really divides homes and churches.",
      ta: "குடும்பங்களையும் சபைகளையும் உண்மையில் பிரிப்பது எது என்பதைப் பற்றி மத்தேயு 10:36-இலிருந்து ஒரு தேவ செய்தி.",
    },
    body: {
      en: [
        "## About this message",
        "Sister Chellachy looks at Matthew 10:36 and asks who our enemy really is. The people in our home are not the enemy, she says. The enemy uses pride, greed, jealousy and unguarded hearts to divide homes and churches.",
        "## What to take away",
        "- Read the verses before and after a text, so you understand it fully.\n- Love Jesus more than anyone or anything else.\n- Guard your heart, so nothing divides your home.",
      ].join("\n\n"),
      ta: [
        "## இந்தச் செய்தியைப் பற்றி",
        "மத்தேயு 10:36-ஐ எடுத்துக்கொண்டு, நம்முடைய உண்மையான சத்துரு யார் என்று சகோதரி செல்லாச்சி அவர்கள் கேட்கிறார்கள். நம் வீட்டில் இருப்பவர்கள் சத்துரு அல்ல என்று அவர்கள் சொல்கிறார்கள். பெருமை, பேராசை, பொறாமை, காவல் இல்லாத இருதயம் ஆகியவற்றைப் பயன்படுத்தி சத்துரு வீடுகளையும் சபைகளையும் பிரிக்கிறான்.",
        "## நாம் கற்றுக்கொள்வது",
        "- ஒரு வசனத்தை முழுமையாகப் புரிந்துகொள்ள, அதற்கு முன்னும் பின்னும் உள்ள வசனங்களையும் வாசியுங்கள்.\n- வேறு எவரையும் எதையும் விட இயேசுவை அதிகமாய் நேசியுங்கள்.\n- எதுவும் உங்கள் வீட்டைப் பிரிக்காதபடி உங்கள் இருதயத்தைக் காத்துக்கொள்ளுங்கள்.",
      ].join("\n\n"),
    },
    chapters: [
      { at: 14, label: { en: "Opening prayer", ta: "ஆரம்ப ஜெபம்" } },
      { at: 56, label: { en: "Matthew 10:36 in context", ta: "மத்தேயு 10:36-இன் பின்னணி" } },
      { at: 182, label: { en: "Standing firm to the end", ta: "முடிவுவரை நிலைத்திருப்பது" } },
      { at: 196, label: { en: "How we become enemies of God", ta: "நாம் எப்படி தேவனுக்குச் சத்துருக்கள் ஆகிறோம்" } },
    ],
  },
  {
    video: "NJ9PjorWqJs", slug: "idolatry", picture: "calf", minutes: 32, speaker: sister,
    title: { ta: "விக்கிரக ஆராதனை", en: "Idolatry" },
    summary: {
      en: "The first of three topics Sister Chellachy felt called to speak on.",
      ta: "சகோதரி செல்லாச்சி அவர்கள் பேசும்படி உணர்த்தப்பட்ட மூன்று தலைப்புகளில் முதலாவது.",
    },
  },
  {
    video: "0FPd_gC1JYA", slug: "ministry-among-youth", picture: "hill", minutes: 29, speaker: sister,
    title: { ta: "வாலிபர் மத்தியில் ஊழியம்", en: "Ministry among youth" },
    summary: {
      en: "The second of three topics Sister Chellachy felt called to speak on.",
      ta: "சகோதரி செல்லாச்சி அவர்கள் பேசும்படி உணர்த்தப்பட்ட மூன்று தலைப்புகளில் இரண்டாவது.",
    },
  },
  {
    video: "eOMLegaPho4", slug: "divorce", picture: "sister", minutes: 22, speaker: sister,
    title: { ta: "விவாகரத்து", en: "Divorce" },
    summary: {
      en: "The third of three topics Sister Chellachy felt called to speak on.",
      ta: "சகோதரி செல்லாச்சி அவர்கள் பேசும்படி உணர்த்தப்பட்ட மூன்று தலைப்புகளில் மூன்றாவது.",
    },
  },
  {
    video: "f89nvEEPh1U", slug: "tamil-christian-message", picture: "lamb", minutes: 31, speaker: sister,
    title: { ta: "தமிழ் கிறிஸ்தவ செய்தி", en: "Tamil Christian Message" },
    summary: {
      en: "A message by Sister Chellachy, shared on 13 April 2022.",
      ta: "சகோதரி செல்லாச்சி அவர்களின் தேவ செய்தி, 13 ஏப்ரல் 2022 அன்று பகிரப்பட்டது.",
    },
  },
  {
    video: "ItdTNI8DUvc", slug: "faith-of-king-hezekiah", picture: "storm", minutes: 31,
    title: { ta: "எசேக்கியா ராஜாவின் விசுவாசம்", en: "Faith of King Hezekiah" },
    summary: {
      en: "From the Friday service shared online on 4 April 2020.",
      ta: "4 ஏப்ரல் 2020 அன்று இணையத்தில் பகிரப்பட்ட வெள்ளிக்கிழமை ஆராதனையிலிருந்து.",
    },
  },
];

export function channelSermons(locale: Locale): PublicSermon[] {
  const other = locale === "ta" ? "en" : "ta";
  return sermons.map((s) => ({
    ...base, id: `channel-${s.slug}`, type: "SERMON", slug: s.slug, title: s.title[locale], otherTitle: s.title[other],
    summary: s.summary[locale], bodyMd: s.body?.[locale] ?? "", speaker: s.speaker?.[locale] ?? "",
    bibleReference: s.reference?.[locale] ?? "", sermonDate: null, videoUrl: watchUrl(s.video), minutes: s.minutes,
    picture: painting(s.picture), chapters: (s.chapters ?? []).map((c) => ({ at: c.at, label: c.label[locale] })),
  }));
}

/* ── Songs ─────────────────────────────────────────────────────── */
interface Song { video: string; slug: string; picture: SongPictureName; title: Text; singer?: Text; language: PublicSong["language"]; length: string; sharedOn: string }
const priyanka: Text = { en: "Sis. Priyanka Jerry", ta: "சகோதரி பிரியங்கா ஜெரி" };
const children: Text = { en: "the Sunday School children", ta: "ஞாயிறு பள்ளிப் பிள்ளைகள்" };

/** Newest first. Tamil titles only where the channel gives them; the rest keep the channel's spelling. */
const songs: Song[] = [
  { video: "MVYk7cvBeX0", slug: "anbu-kooruvom", picture: "anbu-kooruvom", title: { en: "Anbu Kooruvom", ta: "அன்பு கூருவோம்" }, language: "TA", length: "3:27", sharedOn: "2024-06-03" },
  { video: "6M_lk-MuUsc", slug: "magilvom-magilvom", picture: "magilvom-magilvom", title: { en: "Magilvom Magilvom", ta: "Magilvom Magilvom" }, singer: children, language: "TA", length: "4:00", sharedOn: "2022-12-25" },
  { video: "vJ_mhGR3f5M", slug: "naan-orupothum-unnai-kaividuvathillai", picture: "naan-orupothum", title: { en: "Naan Orupothum Unnai Kaividuvathillai", ta: "Naan Orupothum Unnai Kaividuvathillai" }, singer: priyanka, language: "TA", length: "4:46", sharedOn: "2022-05-14" },
  { video: "gfqBtb5rd6M", slug: "geetham-geetham", picture: "geetham-geetham", title: { en: "Geetham Geetham", ta: "Geetham Geetham" }, singer: children, language: "TA", length: "3:33", sharedOn: "2022-04-17" },
  { video: "1S_r3c7K1GU", slug: "kaakkum-karangal-vaazhthunnu-njaan", picture: "kaakkum-karangal", title: { en: "Kaakkum Karangal, Vaazhthunnu Njaan", ta: "Kaakkum Karangal, Vaazhthunnu Njaan" }, singer: priyanka, language: "TA_ML", length: "4:45", sharedOn: "2021-07-27" },
  { video: "s7aecVDhBBc", slug: "uyirthelunthare-hallelujah", picture: "uyirthelunthare", title: { en: "Uyirthelunthare Hallelujah", ta: "Uyirthelunthare Hallelujah" }, language: "TA", length: "3:27", sharedOn: "2021-04-04" },
];

export function channelSongs(locale: Locale): PublicSong[] {
  const other = locale === "ta" ? "en" : "ta";
  return songs.map((s) => ({
    ...base, id: `channel-${s.slug}`, type: "SONG", slug: s.slug, title: s.title[locale],
    otherTitle: s.title.ta === s.title.en ? "" : s.title[other], summary: "", bodyMd: "", singer: s.singer?.[locale] ?? "",
    language: s.language, length: s.length, sharedOn: s.sharedOn, videoUrl: watchUrl(s.video), picture: songPicture(s.picture),
  }));
}

/* ── Playlist: Christmas Celebration, Sunday School (24 Dec 2020) ── */
export interface Track { id: string; title: string; length: string; href: string }
const playlistId = "PLTFABehUZYjgpMQ2M3YALOPOpqqjHG_5f";
const tracks: { video: string; length: string; title: Text }[] = [
  { video: "O1kfF2tqotI", length: "1:04", title: { en: "Christmas programme intro", ta: "கிறிஸ்துமஸ் நிகழ்ச்சி அறிமுகம்" } },
  { video: "ztuATUyunQs", length: "2:26", title: { en: "Teachers’ group song", ta: "ஆசிரியர்களின் குழுப் பாடல்" } },
  { video: "idirMfcRLEE", length: "7:37", title: { en: "Children’s dance", ta: "பிள்ளைகளின் நடனம்" } },
  { video: "Eo18dR0ZF60", length: "2:52", title: { en: "KG dance", ta: "மழலையர் நடனம்" } },
  { video: "kUjT2RO5Dbc", length: "9:50", title: { en: "Skit", ta: "குறு நாடகம்" } },
  { video: "2nVbSCiMu0c", length: "22:07", title: { en: "Children’s special", ta: "பிள்ளைகளின் சிறப்பு நிகழ்ச்சி" } },
  { video: "40WN_MQaHoM", length: "6:01", title: { en: "Dance and conclusion", ta: "நடனம் மற்றும் நிறைவு" } },
];
export function christmasPlaylist(locale: Locale) {
  return {
    dateKey: "2020-12-24",
    title: { en: "Christmas Celebration, Sunday School", ta: "கிறிஸ்துமஸ் கொண்டாட்டம், ஞாயிறு பள்ளி" }[locale],
    lead: { en: "Songs, dances and a skit by the children and their teachers.", ta: "பிள்ளைகளும் ஆசிரியர்களும் வழங்கிய பாடல்கள், நடனங்கள், குறு நாடகம்." }[locale],
    href: `https://www.youtube.com/playlist?list=${playlistId}`,
    tracks: tracks.map((x): Track => ({ id: x.video, title: x.title[locale], length: x.length, href: watchUrl(x.video) })),
  };
}

/* ── A Living Testimony: Sister Chellachy, three parts ─────────── */
export const livingTestimony = [
  { video: "tweDI2t-R4Q", part: 1, dateKey: "2020-03-30", length: "19:56" },
  { video: "qcEqHrgtFJU", part: 2, dateKey: "2020-04-04", length: "22:33" },
  { video: "ZEo8tdz-Eos", part: 3, dateKey: "2020-04-28", length: "32:21" },
] as const;

/* ── First article: the approved church history ────────────────── */
const historyTitle: Text = { en: "Born from a desire to worship in Tamil", ta: "எங்கள் வரலாறு" };
const historySummary: Text = {
  en: "How New Life Tamil AG Church began in Kuwait on 10 July 2005.",
  ta: "2005 ஜூலை 10 அன்று குவைத்தில் நியூ லைஃப் தமிழ் ஏ.ஜி. சபை தொடங்கப்பட்ட வரலாறு.",
};

/** The approved history as an article, until the church publishes its own articles. */
export function launchArticles(locale: Locale): PublicArticle[] {
  const page = launchPage("about", locale);
  if (!page) return [];
  return [{
    ...base, id: "launch-history", type: "ARTICLE", slug: "our-history", title: historyTitle[locale], otherTitle: "",
    summary: historySummary[locale], bodyMd: page.bodyMd, topic: page.title, writer: "", picture: painting("lamb"),
  }];
}
