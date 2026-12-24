import { MediaCard, type CardTitle } from "@/design-system/components";
import { t, type Locale } from "@/content/ui-strings";
import { formatWhen, formatWhere, schedule } from "@/content/schedule";
import { painting, paintingFor, type PaintingName } from "@/content/paintings";
import { otherLocale } from "@/lib/i18n";
import type { PublicArticle, PublicMinistry, PublicSermon, PublicSong, PublicTestimony } from "@/server/cms/public";
import { detailHref, href } from "./site";

/** Cards for sermons, songs, articles, ministries and testimonies: one place decides what each shows. */

const dot = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" · ");

/**
 * Titles in display order. A record with a Tamil title shows it first when the talk or song itself
 * is in Tamil, with the English beneath; everything else leads with the page language.
 */
export function titlesOf(item: { title: string; otherTitle?: string }, locale: Locale, tamilFirst = false): { title: CardTitle; subtitle?: CardTitle } {
  const own: CardTitle = { text: item.title, lang: locale };
  const other: CardTitle | undefined = item.otherTitle && item.otherTitle !== item.title ? { text: item.otherTitle, lang: otherLocale(locale) } : undefined;
  if (tamilFirst && other?.lang === "ta") return { title: other, subtitle: own };
  return { title: own, subtitle: other };
}
/** Videos of the church's channel keep the title they carry there (Tamil) first. */
export const isChannel = (item: { id: string }) => item.id.startsWith("channel-");

export const minutesLabel = (minutes: number | null, locale: Locale) => (minutes ? t("card.minutes", locale).replace("{n}", String(minutes)) : "");

export function SermonCard({ item, locale, index }: { item: PublicSermon; locale: Locale; index?: number }) {
  return (
    <MediaCard
      {...titlesOf(item, locale, isChannel(item))}
      picture={item.picture}
      type={isChannel(item) ? dot(t("card.sermon", locale), t("card.inTamil", locale)) : dot(t("card.sermon", locale), item.speaker)}
      description={item.summary || undefined}
      details={minutesLabel(item.minutes, locale) || item.bibleReference}
      href={detailHref(locale, "sermons", item)}
      action={item.videoUrl ? t("card.watch", locale) : t("card.read", locale)}
      play={Boolean(item.videoUrl)}
      index={index}
    />
  );
}

export const songLanguage = (item: PublicSong, locale: Locale) => t(`song.language.${item.language}`, locale);

export function SongCard({ item, locale, index, rowOnPhone }: { item: PublicSong; locale: Locale; index?: number; rowOnPhone?: boolean }) {
  return (
    <MediaCard
      {...titlesOf(item, locale)}
      shape="square"
      picture={item.picture}
      type={t("card.musicVideo", locale)}
      description={item.singer ? t("song.sungBy", locale).replace("{name}", item.singer) : item.summary || undefined}
      details={dot(songLanguage(item, locale), item.length)}
      href={detailHref(locale, "music", item)}
      action={t("card.play", locale)}
      play
      rowOnPhone={rowOnPhone}
      index={index}
    />
  );
}

export function ArticleCard({ item, locale, index }: { item: PublicArticle; locale: Locale; index?: number }) {
  return (
    <MediaCard
      title={{ text: item.title, lang: locale }}
      picture={item.picture}
      type={dot(t("card.article", locale), item.topic)}
      description={item.summary || undefined}
      details={item.writer}
      href={detailHref(locale, "articles", item)}
      action={t("card.read", locale)}
      index={index}
    />
  );
}

export function TestimonyCard({ item, locale, index }: { item: PublicTestimony; locale: Locale; index?: number }) {
  return (
    <MediaCard
      title={{ text: item.title, lang: locale }}
      picture={paintingFor(item.id)}
      type={t("testimonies.eyebrow", locale)}
      description={item.summary || undefined}
      details={item.author ?? t("testimony.anonymous", locale)}
      href={detailHref(locale, "testimonies", item)}
      action={t("card.read", locale)}
      index={index}
    />
  );
}

/* ── Ministries: the church's CMS records, else the gatherings of the approved schedule ── */
const gatheringPictures: Record<string, PaintingName> = { "sunday-school": "stones", "ladies-meeting": "ruth", "fasting-prayer": "storm", "cottage-meeting": "lamb" };
const gatheringOrder = ["sunday-school", "ladies-meeting", "fasting-prayer", "cottage-meeting"];

export interface MinistryRow {
  id: string;
  name: string;
  otherName: string;
  description: string;
  where: string;
  contact: string;
  picture: PublicMinistry["picture"];
  bodyMd: string;
}

export function ministryRows(items: PublicMinistry[], locale: Locale): MinistryRow[] {
  if (items.length) return items.map((m) => ({ id: m.slug || m.id, name: m.title, otherName: m.otherTitle, description: m.summary, where: "", contact: m.contact, picture: m.picture, bodyMd: m.bodyMd }));
  return gatheringOrder.map((id) => {
    const s = schedule.find((x) => x.id === id)!;
    return { id, name: s.name[locale], otherName: s.name[otherLocale(locale)], description: formatWhen(s, locale), where: formatWhere(s, locale), contact: "", picture: painting(gatheringPictures[id]!), bodyMd: "" };
  });
}

export const ministryHref = (locale: Locale, id: string) => `${href(locale, "ministries")}#${id}`;
