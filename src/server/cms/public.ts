import "server-only";
import { and, desc, eq, inArray, isNull, like, lt, or, sql } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import { kuwaitDateKey } from "@/lib/date";
import { paintingFor, type CardPicture } from "@/content/paintings";
import { getDb } from "../db/client";
import {
  articleDetail, bibleTranslation, contentItem, contentTranslation, eventDetail, mediaAsset, ministryDetail, sermonDetail, songDetail, testimonyDetail,
  verseDetail, verseSchedule, verseText, type ContentLocale, type ContentType, type EventLocation, type SongLanguage,
} from "../db/schema";
import { PUBLIC_CONTENT_TAG } from "./cache";
import { isPubliclyVisible, pickDailyVerse } from "./rules";

/**
 * Published content for the public website (consumed by later phases). Rules:
 *   - only PUBLISHED, not deleted, inside the publish/expiry window (Kuwait "now" checked on read)
 *   - testimonies only with GRANTED permission
 *   - a language appears only if it has a title in that language
 *   - DTOs carry public fields only: no author ids, permission records, unapproved contacts
 *   - Bible verse text only when the translation's permission is VERIFIED
 * Results are cached under one tag that every CMS write clears; the time window is applied after
 * the cache so scheduled and expiring items switch at the right minute.
 */

export interface PublicItem {
  id: string;
  type: ContentType;
  slug: string | null;
  featured: boolean;
  unlisted: boolean;
  publishedAt: Date | null;
  title: string;
  summary: string;
  bodyMd: string;
  seoTitle: string;
  seoDescription: string;
}

interface Row {
  id: string; type: ContentType; slug: string | null; featured: boolean; visibility: "PUBLIC" | "UNLISTED";
  publishAt: Date | null; expiresAt: Date | null; publishedAt: Date | null; testimonyPermission: string | null;
  locale: ContentLocale; title: string; summary: string; bodyMd: string; seoTitle: string; seoDescription: string;
}

/** Uncached query (tests call this directly). */
export async function queryPublishedRows(type: ContentType): Promise<Row[]> {
  const rows = await getDb()
    .select({
      id: contentItem.id, type: contentItem.type, slug: contentItem.slug, featured: contentItem.featured, visibility: contentItem.visibility,
      publishAt: contentItem.publishAt, expiresAt: contentItem.expiresAt, publishedAt: contentItem.publishedAt,
      testimonyPermission: testimonyDetail.permissionStatus,
      locale: contentTranslation.locale, title: contentTranslation.title, summary: contentTranslation.summary, bodyMd: contentTranslation.bodyMd,
      seoTitle: contentTranslation.seoTitle, seoDescription: contentTranslation.seoDescription,
    })
    .from(contentItem)
    .innerJoin(contentTranslation, eq(contentTranslation.itemId, contentItem.id))
    .leftJoin(testimonyDetail, eq(testimonyDetail.itemId, contentItem.id))
    .where(
      and(
        eq(contentItem.type, type),
        eq(contentItem.status, "PUBLISHED"),
        isNull(contentItem.deletedAt),
        sql`${contentTranslation.title} <> ''`,
        type === "TESTIMONY" ? eq(testimonyDetail.permissionStatus, "GRANTED") : undefined,
      ),
    );
  return rows.map((r) => ({ ...r, publishAt: r.publishAt, expiresAt: r.expiresAt }));
}

/** Cache revalidation window (seconds). Any CMS write that touches public output expires the tag at once. */
export const PUBLIC_REVALIDATE_SECONDS = 300;

/**
 * Wraps a query in the Next.js data cache under the public tag. unstable_cache serialises to JSON,
 * so `revive` restores Date fields. Outside Next.js (scripts, tests) there is no cache and the
 * query runs directly.
 */
function cached<A extends unknown[], R>(key: string, query: (...args: A) => Promise<R>, revive: (r: R) => R): (...args: A) => Promise<R> {
  const inCache = unstable_cache(query, [key], { tags: [PUBLIC_CONTENT_TAG], revalidate: PUBLIC_REVALIDATE_SECONDS });
  return async (...args: A) => {
    try {
      return revive(await inCache(...args));
    } catch {
      // No Next.js cache in this context (scripts, tests). A real database failure throws again here.
      return query(...args);
    }
  };
}

const toDate = (v: Date | string | null | undefined): Date | null => (v ? new Date(v) : null);

const rowsFor = cached("cms-published-rows", queryPublishedRows, (rows) =>
  rows.map((r) => ({ ...r, publishAt: toDate(r.publishAt), expiresAt: toDate(r.expiresAt), publishedAt: toDate(r.publishedAt) })),
);

/** Detail rows of published, not-deleted items of one type (public fields are picked later). */
const publishedIds = (type: ContentType) =>
  and(eq(contentItem.type, type), eq(contentItem.status, "PUBLISHED"), isNull(contentItem.deletedAt));

const eventDetails = cached(
  "cms-public-event-details",
  async () =>
    getDb()
      .select({ itemId: eventDetail.itemId, startsAt: eventDetail.startsAt, endsAt: eventDetail.endsAt, locationKind: eventDetail.locationKind, locationText: eventDetail.locationText })
      .from(eventDetail)
      .innerJoin(contentItem, eq(contentItem.id, eventDetail.itemId))
      .where(publishedIds("EVENT")),
  (rows) => rows.map((d) => ({ ...d, startsAt: new Date(d.startsAt), endsAt: toDate(d.endsAt) })),
);

/** Card picture columns: the uploaded picture's id and descriptions, or nulls. */
const cover = { assetId: mediaAsset.id, altTa: mediaAsset.altTa, altEn: mediaAsset.altEn };

const songDetails = cached(
  "cms-public-song-details",
  async () =>
    getDb()
      .select({
        itemId: songDetail.itemId, singerTa: songDetail.singerTa, singerEn: songDetail.singerEn, language: songDetail.language,
        length: songDetail.length, sharedOn: songDetail.sharedOn, videoUrl: songDetail.videoUrl, ...cover,
      })
      .from(songDetail)
      .innerJoin(contentItem, eq(contentItem.id, songDetail.itemId))
      .leftJoin(mediaAsset, and(eq(mediaAsset.id, songDetail.coverAssetId), isNull(mediaAsset.deletedAt)))
      .where(publishedIds("SONG")),
  (rows) => rows,
);

const articleDetails = cached(
  "cms-public-article-details",
  async () =>
    getDb()
      .select({ itemId: articleDetail.itemId, topicTa: articleDetail.topicTa, topicEn: articleDetail.topicEn, writer: articleDetail.writer, ...cover, coverAltTa: articleDetail.coverAltTa, coverAltEn: articleDetail.coverAltEn })
      .from(articleDetail)
      .innerJoin(contentItem, eq(contentItem.id, articleDetail.itemId))
      .leftJoin(mediaAsset, and(eq(mediaAsset.id, articleDetail.coverAssetId), isNull(mediaAsset.deletedAt)))
      .where(publishedIds("ARTICLE")),
  (rows) => rows,
);

const sermonDetails = cached(
  "cms-public-sermon-details",
  async () =>
    getDb()
      .select({ itemId: sermonDetail.itemId, speaker: sermonDetail.speaker, bibleReference: sermonDetail.bibleReference, sermonDate: sermonDetail.sermonDate, videoUrl: sermonDetail.videoUrl, ...cover })
      .from(sermonDetail)
      .innerJoin(contentItem, eq(contentItem.id, sermonDetail.itemId))
      .leftJoin(mediaAsset, and(eq(mediaAsset.id, sermonDetail.thumbnailAssetId), isNull(mediaAsset.deletedAt)))
      .where(publishedIds("SERMON")),
  (rows) => rows,
);

const ministryDetails = cached(
  "cms-public-ministry-details",
  async () =>
    getDb()
      .select({ itemId: ministryDetail.itemId, contactText: ministryDetail.contactText, contactApproved: ministryDetail.contactApproved, ...cover })
      .from(ministryDetail)
      .innerJoin(contentItem, eq(contentItem.id, ministryDetail.itemId))
      .leftJoin(mediaAsset, and(eq(mediaAsset.id, ministryDetail.imageAssetId), isNull(mediaAsset.deletedAt)))
      .where(publishedIds("MINISTRY")),
  (rows) => rows,
);

const testimonyDetails = cached(
  "cms-public-testimony-details",
  async () =>
    getDb()
      .select({ itemId: testimonyDetail.itemId, anonymous: testimonyDetail.anonymous, authorDisplayName: testimonyDetail.authorDisplayName })
      .from(testimonyDetail)
      .innerJoin(contentItem, eq(contentItem.id, testimonyDetail.itemId))
      .where(and(publishedIds("TESTIMONY"), eq(testimonyDetail.permissionStatus, "GRANTED"))),
  (rows) => rows,
);

export function toPublic(rows: Row[], locale: ContentLocale, now: Date): PublicItem[] {
  return rows
    .filter((r) => r.locale === locale)
    .filter((r) => isPubliclyVisible({ type: r.type, status: "PUBLISHED", deletedAt: null, publishAt: r.publishAt, expiresAt: r.expiresAt, testimonyPermission: r.testimonyPermission as never }, now))
    .map((r) => ({
      id: r.id, type: r.type, slug: r.slug, featured: r.featured, unlisted: r.visibility === "UNLISTED", publishedAt: r.publishedAt,
      title: r.title, summary: r.summary, bodyMd: r.bodyMd, seoTitle: r.seoTitle, seoDescription: r.seoDescription,
    }))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.publishedAt?.getTime() ?? 0) - (a.publishedAt?.getTime() ?? 0));
}

export async function listPublished(type: ContentType, locale: ContentLocale, now = new Date()): Promise<PublicItem[]> {
  return toPublic(await rowsFor(type), locale, now).filter((i) => type !== "PAGE" || !i.unlisted);
}

export async function getPublishedPage(slug: string, locale: ContentLocale, now = new Date()): Promise<PublicItem | null> {
  return toPublic(await rowsFor("PAGE"), locale, now).find((p) => p.slug === slug) ?? null;
}

export interface PublicSpecialMeeting extends PublicItem {
  startsAt: Date;
  endsAt: Date | null;
  locationKind: EventLocation;
  locationText: string;
}

export async function listUpcomingSpecialMeetings(locale: ContentLocale, now = new Date()): Promise<PublicSpecialMeeting[]> {
  const items = await listPublished("EVENT", locale, now);
  if (!items.length) return [];
  const byId = new Map((await eventDetails()).map((d) => [d.itemId, d]));
  return items
    .flatMap((i) => {
      const d = byId.get(i.id);
      // Past meetings leave the site at their end (or start, when no end is given).
      if (!d || (d.endsAt ?? d.startsAt).getTime() < now.getTime()) return [];
      // Members' homes and NECK are never given an address publicly, even if one slipped into the text.
      return [{ ...i, startsAt: d.startsAt, endsAt: d.endsAt, locationKind: d.locationKind, locationText: d.locationKind === "OTHER" ? d.locationText : "" }];
    })
    .sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
}

export interface PublicSermon extends PublicItem {
  speaker: string;
  bibleReference: string;
  /** "YYYY-MM-DD" (Kuwait date as entered) or null. */
  sermonDate: string | null;
  videoUrl: string;
  /** The same sermon's title in the other language ("" when it has none). */
  otherTitle: string;
  /** Length in whole minutes, when known. */
  minutes: number | null;
  picture: CardPicture;
  /** Moments in the video, in seconds from the start. */
  chapters: { at: number; label: string }[];
}

export type { SongLanguage };

export interface PublicSong extends PublicItem {
  otherTitle: string;
  singer: string;
  language: SongLanguage;
  /** "4:46" or "". */
  length: string;
  /** "YYYY-MM-DD" or null. */
  sharedOn: string | null;
  videoUrl: string;
  picture: CardPicture;
}

export interface PublicArticle extends PublicItem {
  otherTitle: string;
  topic: string;
  writer: string;
  picture: CardPicture;
}

/** The uploaded picture of a record, or its steady church painting. */
const pictureOf = (id: string, d: { assetId: string | null; altTa: string | null; altEn: string | null } | undefined, locale: ContentLocale): CardPicture =>
  d?.assetId ? { kind: "upload", assetId: d.assetId, alt: (locale === "ta" ? d.altTa || d.altEn : d.altEn || d.altTa) ?? "" } : paintingFor(id);

/** Items of one type with the same items' titles in the other language. */
async function withOtherTitles(type: ContentType, locale: ContentLocale, now: Date) {
  const [items, others] = await Promise.all([listPublished(type, locale, now), listPublished(type, locale === "ta" ? "en" : "ta", now)]);
  const titles = new Map(others.map((o) => [o.id, o.title]));
  return items.map((i) => ({ ...i, otherTitle: titles.get(i.id) ?? "" }));
}

const day = (v: unknown) => (v ? String(v).slice(0, 10) : null);

/** Newest song first. */
export async function listPublishedSongs(locale: ContentLocale, now = new Date()): Promise<PublicSong[]> {
  const items = await withOtherTitles("SONG", locale, now);
  if (!items.length) return [];
  const byId = new Map((await songDetails()).map((d) => [d.itemId, d]));
  return items
    .map((i) => {
      const d = byId.get(i.id);
      return {
        ...i, singer: (locale === "ta" ? d?.singerTa || d?.singerEn : d?.singerEn || d?.singerTa) ?? "", language: d?.language ?? "TA",
        length: d?.length ?? "", sharedOn: day(d?.sharedOn), videoUrl: d?.videoUrl ?? "", picture: pictureOf(i.id, d, locale),
      };
    })
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.sharedOn ?? "").localeCompare(a.sharedOn ?? ""));
}

/** Featured first, then newest article first. */
export async function listPublishedArticles(locale: ContentLocale, now = new Date()): Promise<PublicArticle[]> {
  const items = await withOtherTitles("ARTICLE", locale, now);
  if (!items.length) return [];
  const byId = new Map((await articleDetails()).map((d) => [d.itemId, d]));
  return items.map((i) => {
    const d = byId.get(i.id);
    return { ...i, topic: (locale === "ta" ? d?.topicTa || d?.topicEn : d?.topicEn || d?.topicTa) ?? "", writer: d?.writer ?? "", picture: pictureOf(i.id, d && { assetId: d.assetId, altTa: d.coverAltTa || d.altTa, altEn: d.coverAltEn || d.altEn }, locale) };
  });
}

/** Newest sermon first (by sermon date, then publication). */
export async function listPublishedSermons(locale: ContentLocale, now = new Date()): Promise<PublicSermon[]> {
  const items = await withOtherTitles("SERMON", locale, now);
  if (!items.length) return [];
  const byId = new Map((await sermonDetails()).map((d) => [d.itemId, d]));
  return items
    .map((i) => {
      const d = byId.get(i.id);
      return {
        ...i, speaker: d?.speaker ?? "", bibleReference: d?.bibleReference ?? "", sermonDate: day(d?.sermonDate), videoUrl: d?.videoUrl ?? "",
        minutes: null, picture: pictureOf(i.id, d, locale), chapters: [],
      };
    })
    .sort((a, b) => Number(b.featured) - Number(a.featured) || (b.sermonDate ?? "").localeCompare(a.sermonDate ?? ""));
}

export interface PublicMinistry extends PublicItem {
  /** Public contact line, only once a Church Admin approved it. */
  contact: string;
  otherTitle: string;
  picture: CardPicture;
}

export async function listPublishedMinistries(locale: ContentLocale, now = new Date()): Promise<PublicMinistry[]> {
  const items = await withOtherTitles("MINISTRY", locale, now);
  if (!items.length) return [];
  const byId = new Map((await ministryDetails()).map((d) => [d.itemId, d]));
  return items
    .map((i) => {
      const d = byId.get(i.id);
      return { ...i, contact: d?.contactApproved ? d.contactText : "", picture: pictureOf(i.id, d, locale) };
    })
    .sort((a, b) => a.title.localeCompare(b.title, locale));
}

export interface PublicTestimony extends PublicItem {
  /** Display name, or null when the author asked to be anonymous. */
  author: string | null;
}

export async function listPublishedTestimonies(locale: ContentLocale, now = new Date()): Promise<PublicTestimony[]> {
  const items = await listPublished("TESTIMONY", locale, now);
  if (!items.length) return [];
  const byId = new Map((await testimonyDetails()).map((d) => [d.itemId, d]));
  return items.flatMap((i) => {
    const d = byId.get(i.id);
    if (!d) return []; // permission no longer Granted (belt and braces with the row query)
    return [{ ...i, author: d.anonymous ? null : d.authorDisplayName || null }];
  });
}

export interface PublicVerse {
  id: string;
  dateKey: string;
  cardVariant: string;
  preset: string;
  translations: { translationId: string; locale: ContentLocale; name: string; reference: string; text: string | null; creditLine: string; downloadsAllowed: boolean }[];
}

const verseCandidates = cached(
  "cms-public-verse-candidates",
  async (dateKey: string) => {
    const db = getDb();
    const published = await db
      .select({ id: contentItem.id, publishAt: contentItem.publishAt, expiresAt: contentItem.expiresAt })
      .from(contentItem)
      .where(publishedIds("VERSE"));
    const [scheduled] = await db.select({ itemId: verseSchedule.itemId }).from(verseSchedule).where(eq(verseSchedule.dateKey, dateKey));
    return { published, scheduledId: scheduled?.itemId ?? null };
  },
  (r) => ({ ...r, published: r.published.map((v) => ({ ...v, publishAt: toDate(v.publishAt), expiresAt: toDate(v.expiresAt) })) }),
);

const verseCard = cached(
  "cms-public-verse-card",
  async (itemId: string) => {
    const db = getDb();
    const [detail] = await db.select({ cardVariant: verseDetail.cardVariant, preset: verseDetail.preset }).from(verseDetail).where(eq(verseDetail.itemId, itemId));
    const texts = await db
      .select({
        translationId: verseText.translationId, reference: verseText.reference, text: verseText.text, locale: bibleTranslation.locale, name: bibleTranslation.name,
        creditLine: bibleTranslation.creditLine, permission: bibleTranslation.permissionStatus, downloadsAllowed: bibleTranslation.downloadsAllowed,
      })
      .from(verseText)
      .innerJoin(bibleTranslation, eq(bibleTranslation.id, verseText.translationId))
      .where(and(eq(verseText.itemId, itemId), or(sql`${verseText.reference} <> ''`, sql`${verseText.text} <> ''`)));
    // Permission is applied here, before anything leaves the server: unverified text never enters the cache result.
    return {
      cardVariant: detail?.cardVariant ?? "compact",
      preset: detail?.preset ?? "vaigarai",
      translations: texts.map((t) => {
        const verified = t.permission === "VERIFIED";
        return { translationId: t.translationId, locale: t.locale, name: t.name, reference: t.reference, text: verified && t.text ? t.text : null, creditLine: verified ? t.creditLine : "", downloadsAllowed: verified && t.downloadsAllowed };
      }),
    };
  },
  (r) => r,
);

/** Today's verse (Asia/Kuwait). Text is null for any translation whose permission is not verified. */
export async function getDailyVerse(now = new Date()): Promise<PublicVerse | null> {
  const dateKey = kuwaitDateKey(now);
  const { published, scheduledId } = await verseCandidates(dateKey);
  const visible = published.filter((v) => isPubliclyVisible({ type: "VERSE", status: "PUBLISHED", deletedAt: null, publishAt: v.publishAt, expiresAt: v.expiresAt }, now));
  const chosen = pickDailyVerse(dateKey, visible, scheduledId);
  if (!chosen) return null;
  const card = await verseCard(chosen.id);
  return { id: chosen.id, dateKey, ...card };
}

/** One earlier day of the verse list: the reference only, never the verse text. */
export interface PastVerse {
  dateKey: string;
  reference: string;
}

/**
 * Verses the church chose for the days before today, newest first (verse_schedule). Days without a
 * chosen verse are left out: they are not invented afterwards.
 */
export async function listEarlierVerses(locale: ContentLocale, limit = 3, now = new Date()): Promise<PastVerse[]> {
  const rows = await getDb()
    .select({ dateKey: verseSchedule.dateKey, reference: verseText.reference, locale: bibleTranslation.locale, publishAt: contentItem.publishAt, expiresAt: contentItem.expiresAt })
    .from(verseSchedule)
    .innerJoin(contentItem, eq(contentItem.id, verseSchedule.itemId))
    .innerJoin(verseText, eq(verseText.itemId, verseSchedule.itemId))
    .innerJoin(bibleTranslation, eq(bibleTranslation.id, verseText.translationId))
    .where(and(publishedIds("VERSE"), lt(verseSchedule.dateKey, kuwaitDateKey(now)), eq(bibleTranslation.locale, locale), sql`${verseText.reference} <> ''`))
    .orderBy(desc(verseSchedule.dateKey))
    .limit(limit);
  return rows.map((r) => ({ dateKey: String(r.dateKey).slice(0, 10), reference: r.reference }));
}

/**
 * True while a picture belongs to published, publicly visible content (sermon, song, article or
 * ministry), as its cover or inside its text. The public picture route serves nothing else from the media library.
 */
export async function isPublicPicture(assetId: string, now = new Date()): Promise<boolean> {
  const db = getDb();
  const uses = await Promise.all([
    db.select({ id: sermonDetail.itemId }).from(sermonDetail).where(eq(sermonDetail.thumbnailAssetId, assetId)),
    db.select({ id: ministryDetail.itemId }).from(ministryDetail).where(eq(ministryDetail.imageAssetId, assetId)),
    db.select({ id: songDetail.itemId }).from(songDetail).where(eq(songDetail.coverAssetId, assetId)),
    db.select({ id: articleDetail.itemId }).from(articleDetail).where(eq(articleDetail.coverAssetId, assetId)),
    db.select({ id: contentTranslation.itemId }).from(contentTranslation).where(and(like(contentTranslation.bodyMd, `%/content-image/${assetId}/%`), sql`${contentTranslation.title} <> ''`)),
  ]);
  const ids = uses.flat().map((u) => u.id);
  if (!ids.length) return false;
  const items = await db
    .select({ type: contentItem.type, status: contentItem.status, deletedAt: contentItem.deletedAt, publishAt: contentItem.publishAt, expiresAt: contentItem.expiresAt })
    .from(contentItem)
    .where(inArray(contentItem.id, ids));
  return items.some((i) => isPubliclyVisible(i, now));
}
