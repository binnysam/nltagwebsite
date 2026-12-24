import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t, type Locale } from "@/content/ui-strings";
import { formatDateKey } from "@/lib/date";
import { youTubeId } from "@/lib/youtube";
import { loadSong, loadSongs } from "@/server/cms/public-site";
import { CardGrid, StageBand } from "../../_components/bands";
import { SongCard, songLanguage, titlesOf } from "../../_components/cards";
import { FactList, PlayLink, Reading, StagePicture } from "../../_components/parts";
import { PublicShell } from "../../_components/PublicShell";
import { PageBody, PublicSection } from "../../_components/sections";
import { ShareButton } from "../../_components/ShareButton.client";
import { detailHref, href, itemKey, pageMetadata, routeLabel } from "../../_components/site";
import { VideoStage } from "../../_components/VideoStage.client";

/** Song keys are open-ended (CMS slugs and ids). */
export const dynamicParams = true;

type Props = { params: Promise<{ locale: Locale; key: string }> };

const sungBy = (singer: string, locale: Locale) => (singer ? t("song.sungBy", locale).replace("{name}", singer) : "");

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, key } = await params;
  const s = await loadSong(locale, key);
  if (!s) return { robots: { index: false, follow: false } };
  return pageMetadata(locale, "music", { title: s.title, description: s.summary || sungBy(s.singer, locale), path: `/music/${itemKey(s)}` });
}

/** One song: click-to-load video, who sings it, language and date. Lyrics only with permission (CMS text). */
export default async function SongPage({ params }: Props) {
  const { locale, key } = await params;
  const s = await loadSong(locale, key);
  if (!s) notFound();
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const { title, subtitle } = titlesOf(s, locale);
  const video = youTubeId(s.videoUrl);
  const all = await loadSongs(locale);
  const at = all.findIndex((x) => x.id === s.id);
  // The next three in the list, starting again from the newest at its end.
  const more = [...all.slice(at + 1), ...all.slice(0, Math.max(at, 0))].slice(0, 3);
  return (
    <PublicShell locale={locale} route="music" currentPath={href(locale, "music")}>
      <StageBand
        locale={locale} back={{ href: href(locale, "music"), label: routeLabel(locale, "music") }} title={title} subtitle={subtitle}
        meta={[sungBy(s.singer, locale), songLanguage(s, locale), s.length].filter(Boolean).join(" · ")} metaData={{ "data-song-meta": "" }}
      >
        {video ? <VideoStage id={video} title={s.title} playLabel={L("video.play")} notice={L("video.notice")} picture={s.picture} /> : <StagePicture picture={s.picture} />}
      </StageBand>
      <Reading
        label={s.title}
        actions={
          <>
            {s.videoUrl ? <PlayLink url={s.videoUrl} video={video} locale={locale} /> : null}
            <ShareButton path={detailHref(locale, "music", s)} title={s.title} label={L("verse.share")} copiedLabel={L("share.copied")} />
          </>
        }
      >
        <FactList
          items={[
            { label: L("song.field.sungBy"), value: s.singer },
            { label: L("song.field.language"), value: songLanguage(s, locale) },
            { label: L("song.field.shared"), value: s.sharedOn ? formatDateKey(s.sharedOn, locale) : "" },
          ].filter((f) => f.value)}
        />
        {s.bodyMd ? <PageBody item={s} /> : s.summary ? <p>{s.summary}</p> : null}
      </Reading>
      {more.length ? (
        <PublicSection id="more" title={L("rail.more")}>
          <CardGrid label={L("rail.more")}>{more.map((x, i) => <li key={x.id}><SongCard item={x} locale={locale} index={i} rowOnPhone={i > 0} /></li>)}</CardGrid>
        </PublicSection>
      ) : null}
    </PublicShell>
  );
}
