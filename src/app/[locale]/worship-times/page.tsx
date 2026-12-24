import type { Metadata } from "next";
import { ButtonLink, ScheduleList } from "@/design-system/components";
import { Container, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { churchMapLink } from "@/content/church";
import { schedule } from "@/content/schedule";
import { listDescription } from "@/content/seo";
import { loadAnnouncements, loadMeetingsNow } from "@/server/cms/public-site";
import { Block, CenteredNote, PageBand } from "../_components/bands";
import { PublicShell } from "../_components/PublicShell";
import { AnnouncementEntries, joinLead, MeetingCards, PublicSection } from "../_components/sections";
import { pageMetadata, routeLabel } from "../_components/site";
import styles from "../public.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "worshipTimes", { description: listDescription(locale, "worshipTimes") });
}

/** Worship times: the Gate 0 weekly schedule, upcoming special meetings and announcements. */
export default async function WorshipTimesPage({ params }: Props) {
  const { locale } = await params;
  const [meetings, announcements] = await Promise.all([loadMeetingsNow(), loadAnnouncements(locale)]);
  return (
    <PublicShell locale={locale} route="worshipTimes" cta={{ href: "#schedule", label: t("cta.joinFriday", locale) }}>
      <PageBand title={routeLabel(locale, "worshipTimes")} lead={joinLead(locale)}
        actions={churchMapLink ? <ButtonLink href={churchMapLink} rel="noopener noreferrer" variant="inverse" large>{t("footer.directions", locale)}</ButtonLink> : undefined}
      />
      <Block id="schedule" tight label={t("schedule.heading", locale)}>
        <Container>
          <ScheduleList items={schedule} locale={locale} />
          <Text variant="small" tone="secondary" className={styles.note}>{t("schedule.timezone", locale)}</Text>
        </Container>
      </Block>
      {meetings.length ? (
        <PublicSection id="special-meetings" title={t("section.specialMeetings", locale)}><MeetingCards items={meetings} locale={locale} /></PublicSection>
      ) : (
        <Block id="special-meetings" label={t("section.specialMeetings", locale)}>
          <Container><CenteredNote state="empty" title={t("special.empty", locale)} body={t("worship.special.empty", locale)} /></Container>
        </Block>
      )}
      {announcements.length ? (
        <PublicSection id="announcements" title={t("section.announcements", locale)}>
          <AnnouncementEntries items={announcements} locale={locale} full />
        </PublicSection>
      ) : null}
    </PublicShell>
  );
}
