import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t, type Locale } from "@/content/ui-strings";
import { loadTestimonies, loadTestimony } from "@/server/cms/public-site";
import { CardGrid, StageBand } from "../../_components/bands";
import { TestimonyCard } from "../../_components/cards";
import { Reading } from "../../_components/parts";
import { PublicShell } from "../../_components/PublicShell";
import { PageBody, PublicSection, ViewAll } from "../../_components/sections";
import { ShareButton } from "../../_components/ShareButton.client";
import { detailHref, href, itemKey, pageMetadata, routeLabel } from "../../_components/site";

/** Testimony keys are content ids. */
export const dynamicParams = true;

type Props = { params: Promise<{ locale: Locale; key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, key } = await params;
  const x = await loadTestimony(locale, key);
  if (!x) return { robots: { index: false, follow: false } };
  return pageMetadata(locale, "testimonies", { title: x.title, path: `/testimonies/${itemKey(x)}` });
}

/**
 * One testimony. Only published testimonies whose author's permission is recorded as Granted exist
 * here (public.ts); a withdrawn permission removes the page at once. Anonymous authors show
 * "Name withheld". The description meta is left empty on purpose (no personal text in previews).
 */
export default async function TestimonyPage({ params }: Props) {
  const { locale, key } = await params;
  const x = await loadTestimony(locale, key);
  if (!x) notFound();
  const more = (await loadTestimonies(locale)).filter((o) => o.id !== x.id).slice(0, 3);
  return (
    <PublicShell locale={locale} route="testimonies" currentPath={href(locale, "testimonies")}>
      <StageBand
        locale={locale} tone="taupe" back={{ href: href(locale, "testimonies"), label: routeLabel(locale, "testimonies") }}
        title={{ text: x.title, lang: locale }} meta={x.author ?? t("testimony.anonymous", locale)} metaData={{ "data-testimony-author": "" }}
      />
      <Reading label={x.title}>
        <PageBody item={x} />
        <div><ShareButton path={detailHref(locale, "testimonies", x)} title={x.title} label={t("verse.share", locale)} copiedLabel={t("share.copied", locale)} /></div>
      </Reading>
      {more.length ? (
        <PublicSection id="more" title={t("testimonies.more", locale)} action={<ViewAll locale={locale} route="testimonies" />}>
          <CardGrid label={t("testimonies.more", locale)}>{more.map((o, i) => <li key={o.id}><TestimonyCard item={o} locale={locale} index={i} /></li>)}</CardGrid>
        </PublicSection>
      ) : null}
    </PublicShell>
  );
}
