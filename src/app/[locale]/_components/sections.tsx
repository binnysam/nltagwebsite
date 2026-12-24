import type { ReactNode } from "react";
import { ButtonLink, EntryList, type Entry } from "@/design-system/components";
import { Container, Heading, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { formatWhen, formatWhere, schedule, venueLabel } from "@/content/schedule";
import { formatDateKey, formatKuwaitDate, formatKuwaitMeetingTime } from "@/lib/date";
import { Markdown } from "@/lib/markdown";
import type { PublicItem, PublicSermon } from "@/server/cms/public";
import type { BilingualMeeting } from "@/server/cms/public-site";
import { otherLocale } from "@/lib/i18n";
import { Block, Words } from "./bands";
import { href, type PublicRoute } from "./site";
import styles from "../public.module.css";

/**
 * Public section renderers (Phase 5). Shared by the homepage and the dedicated pages so each kind
 * of content looks the same everywhere. Content comes only from published CMS records or the
 * Gate 0 schedule; when nothing is published a section shows its designed empty line.
 */

type L = Locale;

/** Section wrapper: SectionIntro + content. `level` 2 on the homepage, 2 under a page h1 too. */
export function PublicSection({ id, title, lead, action, children }: { id: string; title: string; lead?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <Block id={id}>
      <Container>
        <div className={styles.sectionHead}>
          <Words id={`${id}-title`} title={title} lead={lead || undefined} />
          {action}
        </div>
        {children}
      </Container>
    </Block>
  );
}

/** One line about Friday worship, always from the confirmed schedule. */
export function joinLead(locale: L): string {
  const main = schedule.find((s) => s.id === "main-worship")!;
  const when = formatWhen(main, locale);
  return t("join.lead", locale).replace("{when}", locale === "en" ? when.replace(/^Every/, "every") : when).replace("{where}", formatWhere(main, locale));
}

export function Empty({ locale, text }: { locale: L; text?: string }) {
  return <p className={styles.empty} data-empty-state="">{text ?? t("section.comingSoon", locale)}</p>;
}

export function ViewAll({ locale, route }: { locale: L; route: PublicRoute }) {
  return <ButtonLink href={href(locale, route)} variant="secondary">{t("action.viewAll", locale)}</ButtonLink>;
}

const body = (item: { summary: string; bodyMd: string }, full: boolean) =>
  full && item.bodyMd ? (
    <Markdown source={item.bodyMd} className={styles.prose} headingLevel={4} />
  ) : item.summary ? (
    <p>{item.summary}</p>
  ) : item.bodyMd ? (
    <Markdown source={item.bodyMd} className={styles.prose} headingLevel={4} />
  ) : null;

/* ── Announcements ─────────────────────────────────────────────── */
export function AnnouncementEntries({ items, locale, full = false }: { items: PublicItem[]; locale: L; full?: boolean }) {
  if (!items.length) return <Empty locale={locale} />;
  const entries: Entry[] = items.map((a) => ({
    id: a.id,
    title: a.title,
    meta: a.publishedAt ? formatKuwaitDate(a.publishedAt, locale) : undefined,
    children: body(a, full),
  }));
  return <EntryList entries={entries} label={t("section.announcements", locale)} />;
}

/* ── Special meetings ──────────────────────────────────────────── */
function meetingVenue(m: BilingualMeeting, locale: L): string {
  switch (m.locationKind) {
    case "NECK": return venueLabel("neck", locale);
    case "MEMBERS_HOMES": return venueLabel("members-homes", locale);
    case "OTHER": return m.locationText || t("special.location.tba", locale);
    default: return t("special.location.tba", locale);
  }
}

export function MeetingCards({ items, locale, limit }: { items: BilingualMeeting[]; locale: L; limit?: number }) {
  if (!items.length) return <Empty locale={locale} text={t("special.empty", locale)} />;
  const shown = limit ? items.slice(0, limit) : items;
  return (
    <ul className={styles.cards} role="list" aria-label={t("section.specialMeetings", locale)}>
      {shown.map((m) => {
        const main: L = m[locale]?.title ? locale : otherLocale(locale);
        const other = m[otherLocale(main)]?.title;
        const summary = (m[locale] ?? m[otherLocale(locale)])?.summary;
        return (
          <li key={m.id} data-meeting-id={m.id}>
            <article className={styles.meeting}>
              <p className={styles.meetingType}>{t("special.typeLabel", locale)}</p>
              <time className={styles.meetingDate} dateTime={m.startsAt.toISOString()}>{formatKuwaitMeetingTime(m.startsAt, locale)}</time>
              <Heading level={3} lang={main}>{m[main]?.title ?? ""}</Heading>
              {other ? <Text variant="small" tone="secondary" lang={otherLocale(main)}>{other}</Text> : null}
              <Text variant="small" tone="secondary">{meetingVenue(m, locale)}</Text>
              {summary ? <Text className={styles.meetingText}>{summary}</Text> : null}
            </article>
          </li>
        );
      })}
    </ul>
  );
}

/* ── Sermons ───────────────────────────────────────────────────── */
/** Date · speaker · Bible reference, as one meta line. */
export const sermonMeta = (s: PublicSermon, locale: L) =>
  [s.sermonDate ? formatDateKey(s.sermonDate, locale) : "", s.speaker, s.bibleReference].filter(Boolean).join(" · ");

/* ── Visit facts (Gate 0 schedule only: NECK hall and Friday main worship; no address) ── */
export function VisitFacts({ locale }: { locale: L }) {
  const main = schedule.find((s) => s.id === "main-worship")!;
  return (
    <dl className={styles.facts}>
      <div>
        <dt className={styles.factLabel}>{t("visit.where", locale)}</dt>
        <dd className={styles.factValue}>{formatWhere(main, locale)}</dd>
      </div>
      <div>
        <dt className={styles.factLabel}>{t("visit.when", locale)}</dt>
        <dd className={styles.factValue}>{formatWhen(main, locale)}</dd>
      </div>
    </dl>
  );
}

export function PageBody({ item }: { item: PublicItem | null }) {
  if (!item?.bodyMd) return null;
  return <Markdown source={item.bodyMd} className={styles.prose} />;
}
