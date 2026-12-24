import type { Metadata } from "next";
import { ButtonLink, TrackList } from "@/design-system/components";
import { Container } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { livingTestimony, watchUrl } from "@/content/channel-content";
import { painting } from "@/content/paintings";
import { listDescription } from "@/content/seo";
import { formatDateKey } from "@/lib/date";
import { formsOpenToEveryone } from "@/server/forms/mode";
import { formAvailable } from "@/server/forms/service";
import { loadTestimonies } from "@/server/cms/public-site";
import { CardGrid, ClosingBand, FigureBand } from "../_components/bands";
import { TestimonyCard } from "../_components/cards";
import { PublicShell } from "../_components/PublicShell";
import { PublicSection } from "../_components/sections";
import { href, pageMetadata, routeLabel } from "../_components/site";
import { VideoStage } from "../_components/VideoStage.client";
import styles from "./testimonies.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "testimonies", { description: listDescription(locale, "testimonies") });
}

/**
 * Testimonies: Sister Chellachy's own recorded testimony from the church channel, then written
 * testimonies, published only with recorded, granted permission; anonymous authors stay anonymous.
 */
export default async function TestimoniesPage({ params }: Props) {
  const { locale } = await params;
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const items = await loadTestimonies(locale);
  const label = routeLabel(locale, "testimonies");
  // Advertised only when open to everyone; staff-only testers open /testimonies/share directly.
  const share = formsOpenToEveryone() && formAvailable("testimony", { kind: "visitor" })
    ? <ButtonLink href={`${href(locale, "testimonies")}/share`} large>{L("testimonyForm.title")}</ButtonLink>
    : null;
  const part = (n: number) => L("testimonies.part").replace("{n}", String(n));
  const living = L("testimonies.living.title");
  const first = livingTestimony[0];
  return (
    <PublicShell locale={locale} route="testimonies">
      <div id="living-testimony">
        <FigureBand
          id="living" tone="strong" figure="sister" alt="" priority eyebrow={label} title={living} lead={L("testimonies.living.lead")}
          actions={
            <ButtonLink href={watchUrl(first.video)} rel="noopener noreferrer" variant="inverse" large data-video-id={first.video} data-video-title={`${living} · ${part(1)}`}>
              {L("testimonies.watchFirst")}
            </ButtonLink>
          }
        />
        <Container className={styles.parts}>
          <VideoStage quiet id={first.video} title={`${living} · ${part(1)}`} playLabel={L("video.play")} notice={L("video.notice")} picture={painting("sister")} />
          <TrackList
            label={living}
            items={livingTestimony.map((x) => ({
              id: x.video, title: part(x.part), detail: formatDateKey(x.dateKey, locale), length: x.length, href: watchUrl(x.video),
              data: { "data-video-id": x.video, "data-video-title": `${living} · ${part(x.part)}` },
            }))}
          />
        </Container>
      </div>
      {items.length ? (
        <PublicSection id="written" title={L("testimonies.more")}>
          <CardGrid label={label}>{items.map((x, i) => <li key={x.id}><TestimonyCard item={x} locale={locale} index={i % 3} /></li>)}</CardGrid>
        </PublicSection>
      ) : null}
      {share ? <ClosingBand id="share" title={L("testimonyForm.title")} lead={L("testimonies.share.lead")} actions={share} /> : null}
    </PublicShell>
  );
}
