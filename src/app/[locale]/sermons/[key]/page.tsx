import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TrackList } from "@/design-system/components";
import { t, type Locale } from "@/content/ui-strings";
import { youTubeId } from "@/lib/youtube";
import { loadSermon, loadSermons } from "@/server/cms/public-site";
import { CardGrid, StageBand } from "../../_components/bands";
import { isChannel, minutesLabel, SermonCard, titlesOf } from "../../_components/cards";
import { Chapters, PlayLink, Reading, StagePicture } from "../../_components/parts";
import { PublicShell } from "../../_components/PublicShell";
import { PageBody, PublicSection, sermonMeta } from "../../_components/sections";
import { ShareButton } from "../../_components/ShareButton.client";
import { detailHref, href, itemKey, pageMetadata, routeLabel } from "../../_components/site";
import { VideoStage } from "../../_components/VideoStage.client";

/** Sermon keys are open-ended (CMS slugs and ids). */
export const dynamicParams = true;

type Props = { params: Promise<{ locale: Locale; key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, key } = await params;
  const s = await loadSermon(locale, key);
  if (!s) return { robots: { index: false, follow: false } };
  return pageMetadata(locale, "sermons", { title: s.title, description: s.summary || sermonMeta(s, locale), path: `/sermons/${itemKey(s)}` });
}

/** 182 → "3:02" */
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;

/**
 * One sermon: title in both languages, date · speaker · Bible reference, then for YouTube links a
 * click-to-load player (nothing loads from YouTube before the visitor presses play; video is never
 * re-hosted), "Watch the sermon" (the link itself, always present), Share, the church's text, the
 * moments of the message, and three more sermons. Same visibility rules as the list.
 */
export default async function SermonPage({ params }: Props) {
  const { locale, key } = await params;
  const s = await loadSermon(locale, key);
  if (!s) notFound();
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const { title, subtitle } = titlesOf(s, locale, isChannel(s));
  const video = youTubeId(s.videoUrl);
  const more = (await loadSermons(locale)).filter((x) => x.id !== s.id).slice(0, 3);
  return (
    <PublicShell locale={locale} route="sermons" currentPath={href(locale, "sermons")}>
      <StageBand
        locale={locale} back={{ href: href(locale, "sermons"), label: routeLabel(locale, "sermons") }} title={title} subtitle={subtitle}
        meta={[sermonMeta(s, locale), minutesLabel(s.minutes, locale)].filter(Boolean).join(" · ")} metaData={{ "data-sermon-meta": "" }}
      >
        {video ? <VideoStage id={video} title={title.text} playLabel={L("video.play")} notice={L("video.notice")} picture={s.picture} /> : <StagePicture picture={s.picture} />}
      </StageBand>
      <Reading
        label={title.text}
        actions={
          <>
            {s.videoUrl ? <PlayLink url={s.videoUrl} video={video} locale={locale} /> : null}
            <ShareButton path={detailHref(locale, "sermons", s)} title={title.text} label={L("verse.share")} copiedLabel={L("share.copied")} />
          </>
        }
      >
        {s.bodyMd ? <PageBody item={s} /> : s.summary ? <p>{s.summary}</p> : null}
        {video && s.chapters.length ? (
          <Chapters title={L("sermon.chapters")}>
            <TrackList
              label={L("sermon.chapters")}
              items={s.chapters.map((c) => ({ id: String(c.at), title: c.label, length: clock(c.at), href: `${s.videoUrl}&t=${c.at}s`, data: { "data-video-start": String(c.at) } }))}
            />
          </Chapters>
        ) : null}
      </Reading>
      {more.length ? (
        <PublicSection id="more" title={L("sermon.more")}>
          <CardGrid label={L("sermon.more")}>{more.map((x, i) => <li key={x.id}><SermonCard item={x} locale={locale} index={i} /></li>)}</CardGrid>
        </PublicSection>
      ) : null}
    </PublicShell>
  );
}
