import type { Metadata } from "next";
import { ButtonLink, CardRail, ColorBand, Cutout, order, ScheduleList } from "@/design-system/components";
import { Container, Heading, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { churchMapLink, churchName } from "@/content/church";
import { formatWhen, formatWhere, schedule } from "@/content/schedule";
import { listDescription } from "@/content/seo";
import { otherLocale } from "@/lib/i18n";
import { loadHomeContent } from "@/server/cms/public-site";
import { versePictureUrl } from "@/server/cms/verse-picture";
import { Block, CardGrid, ClosingBand, FigureBand, LinkRows, Words } from "./_components/bands";
import { isChannel, ministryHref, ministryRows, SermonCard, SongCard, TestimonyCard } from "./_components/cards";
import { ContactFacts } from "./_components/ContactFacts";
import { PublicShell } from "./_components/PublicShell";
import { AnnouncementEntries, joinLead, MeetingCards, PublicSection, ViewAll } from "./_components/sections";
import { href, pageMetadata } from "./_components/site";
import { TodaysVerse } from "./_components/Verse";
import styles from "./home.module.css";

export async function generateMetadata({ params }: { params: Promise<{ locale: Locale }> }): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "home", { description: listDescription(locale, "home") });
}

/** How many records each homepage section shows. */
const HOME_LIMIT = 3;
const SONG_LIMIT = 6;

/**
 * Homepage (minimal redesign, owner approval 24 Dec 2026): opening with David → worship facts →
 * history → sermons with Sister Chellachy → songs → the week → announcements and special meetings
 * (only when there are any) → ministries with Ruth → testimonies (only when published) → today's
 * verse → visit and contact → footer.
 *
 * Only approved content appears: the church name, approved strings, the confirmed schedule,
 * published CMS records, and the church's own YouTube videos until it publishes records.
 */
export default async function Home({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params;
  const other = otherLocale(locale);
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const picture = await versePictureUrl();
  const c = await loadHomeContent(locale);
  const worship = schedule.find((s) => s.id === "main-worship")!;
  // The church's own CMS pages win over the shortened launch wording used here.
  const own = (p: { id: string } | null) => (p && !p.id.startsWith("launch-") ? p : null);
  const welcome = own(c.welcome) ? c.welcome : null;
  const about = own(c.about) ? c.about : null;
  const sermons = c.sermons.slice(0, HOME_LIMIT);
  const byFounder = sermons.every(isChannel);

  return (
    <PublicShell locale={locale} route="home">
      <ColorBand className={styles.hero} aria-labelledby="hero-title" data-hero-band="" data-parallax-area="">
        <div className={styles.heroWords} data-parallax="lead">
          <p className={styles.altName} lang={other} data-opening="">{churchName[other]}</p>
          <Heading level={1} styleAs="display-xl" tone="inherit" id="hero-title" data-opening="" style={order(1)}>{churchName[locale]}</Heading>
          <Text variant="body-l" tone="inherit" className={styles.heroLead} data-hero-lead="" data-opening="" style={order(2)}>{welcome?.summary || L("home.lead")}</Text>
          <div className={styles.actions} data-opening="" style={order(3)}>
            <ButtonLink href="#visit" variant="inverse" large>{L("cta.joinFriday")}</ButtonLink>
            <ButtonLink href="#sermons" variant="band" large>{L("home.watchSermons")}</ButtonLink>
          </div>
        </div>
        <div className={styles.heroFigure}>
          <div className={styles.heroFigureMove} data-parallax="figure">
            <div className={styles.fill} data-opening="figure"><Cutout name="david" alt="" priority /></div>
          </div>
        </div>
      </ColorBand>
      <Container>
        <dl className={styles.facts}>
          <div><dt>{L("visit.when")}</dt><dd>{formatWhen(worship, locale)}</dd></div>
          <div><dt>{L("visit.where")}</dt><dd>{formatWhere(worship, locale)}</dd></div>
        </dl>
      </Container>

      <Block id="about" className={styles.history}>
        <Container>
          <Words
            id="about-title" center size="display-xl" title={about?.title || L("home.history.title")} lead={about?.summary || L("home.history.lead")}
            actions={<ButtonLink href={href(locale, "about")} variant="secondary" large>{L("home.history.action")}</ButtonLink>}
          />
        </Container>
      </Block>

      <div className={styles.sermons}>
        <FigureBand
          id="sermons" level={2} tone="strong" figure="sister" alt="" eyebrow={L("nav.sermons")}
          title={byFounder ? L("home.sermons.title") : L("sermons.lead")}
          lead={byFounder ? L("home.sermons.lead") : undefined}
          actions={
            <>
              <ButtonLink href={href(locale, "sermons")} variant="inverse" large>{L("home.watchSermons")}</ButtonLink>
              <ButtonLink href={`${href(locale, "testimonies")}#living-testimony`} variant="band" large>{L("home.sermons.testimony")}</ButtonLink>
            </>
          }
        />
        <Container className={styles.sermonCards}>
          <CardGrid label={L("nav.sermons")}>{sermons.map((s, i) => <li key={s.id}><SermonCard item={s} locale={locale} index={i} /></li>)}</CardGrid>
        </Container>
      </div>

      <Block id="music">
        <CardRail heading={<Words id="music-title" eyebrow={L("nav.music")} title={L("home.music.title")} />} label={L("music.songs")} earlierLabel={L("rail.earlier")} moreLabel={L("rail.more")}>
          {c.songs.slice(0, SONG_LIMIT).map((s, i) => <li key={s.id}><SongCard item={s} locale={locale} index={Math.min(i, 3)} rowOnPhone={i > 0} /></li>)}
        </CardRail>
        <Container className={styles.after}><ButtonLink href={href(locale, "music")} variant="secondary" large>{L("music.viewAll")}</ButtonLink></Container>
      </Block>

      <Block id="schedule">
        <Container>
          <Words id="schedule-title" center eyebrow={L("nav.worshipTimes")} title={L("home.schedule.title")} />
          <div className={styles.week}><ScheduleList items={schedule.filter((s) => s.recurrence.kind !== "individual")} locale={locale} /></div>
          <Text variant="small" tone="secondary" className={styles.timeNote}>{L("schedule.timezone")}</Text>
        </Container>
      </Block>

      {c.meetings.length ? (
        <PublicSection id="special-meetings" title={L("section.specialMeetings")} action={c.meetings.length > HOME_LIMIT ? <ViewAll locale={locale} route="worshipTimes" /> : undefined}>
          <MeetingCards items={c.meetings} locale={locale} limit={HOME_LIMIT} />
        </PublicSection>
      ) : null}

      {c.announcements.length ? (
        <PublicSection id="announcements" title={L("section.announcements")}>
          <AnnouncementEntries items={c.announcements.slice(0, HOME_LIMIT)} locale={locale} />
        </PublicSection>
      ) : null}

      <ColorBand id="ministries" aria-labelledby="ministries-title" className={styles.ministries} data-parallax-area="">
        <Container className={styles.ministriesInner}>
          <div className={styles.ministriesWords}>
            <Words id="ministries-title" eyebrow={L("nav.ministries")} title={L("home.ministries.title")} tone="band" />
            <LinkRows
              label={L("nav.ministries")}
              items={ministryRows(c.ministries, locale).slice(0, 4).map((m) => ({ href: ministryHref(locale, m.id), name: m.name, other: { text: m.otherName, lang: other } }))}
            />
          </div>
          <div className={styles.ruth}><div className={styles.fill} data-parallax="drift"><Cutout name="ruth" alt="" /></div></div>
        </Container>
      </ColorBand>

      {c.testimonies.length ? (
        <PublicSection id="testimonies" title={L("nav.testimonies")} action={<ViewAll locale={locale} route="testimonies" />}>
          <CardGrid label={L("nav.testimonies")}>{c.testimonies.slice(0, HOME_LIMIT).map((x, i) => <li key={x.id}><TestimonyCard item={x} locale={locale} index={i} /></li>)}</CardGrid>
        </PublicSection>
      ) : null}

      <Block id="verse">
        <Container><TodaysVerse verse={c.verse} locale={locale} picture={picture} /></Container>
      </Block>

      <ClosingBand
        id="visit" large title={L("cta.joinFriday")} lead={joinLead(locale)}
        actions={
          <>
            {churchMapLink ? <ButtonLink href={churchMapLink} rel="noopener noreferrer" large>{L("footer.directions")}</ButtonLink> : null}
            <ButtonLink href={href(locale, "contact")} variant="secondary" large>{L("cta.contactUs")}</ButtonLink>
          </>
        }
      >
        <ContactFacts page={c.contact} locale={locale} columns />
      </ClosingBand>
    </PublicShell>
  );
}
