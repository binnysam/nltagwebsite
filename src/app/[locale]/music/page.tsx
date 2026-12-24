import type { Metadata } from "next";
import { ButtonLink, ColorBand, TrackList } from "@/design-system/components";
import { Container, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { channelUrl, christmasPlaylist } from "@/content/channel-content";
import { formatDateKey } from "@/lib/date";
import { loadSongs } from "@/server/cms/public-site";
import { CardGrid, FigureBand, Words } from "../_components/bands";
import { SongCard } from "../_components/cards";
import { PublicShell } from "../_components/PublicShell";
import { PublicSection } from "../_components/sections";
import { detailHref, pageMetadata, routeLabel } from "../_components/site";
import styles from "./music.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "music", { description: t("music.lead", locale) });
}

/** Music: published songs (or the church's own YouTube songs), and its Christmas playlist. */
export default async function MusicPage({ params }: Props) {
  const { locale } = await params;
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const songs = await loadSongs(locale);
  const playlist = christmasPlaylist(locale);
  return (
    <PublicShell locale={locale} route="music">
      <FigureBand
        figure="david" alt="" priority title={routeLabel(locale, "music")} lead={L("music.lead")}
        actions={
          <>
            {songs[0] ? <ButtonLink href={detailHref(locale, "music", songs[0])} variant="inverse" large>{L("music.playNewest")}</ButtonLink> : null}
            <ButtonLink href={channelUrl} rel="noopener noreferrer" variant="band" large>{L("music.channel")}</ButtonLink>
          </>
        }
      />
      <PublicSection id="songs" title={L("music.songs")}>
        <CardGrid label={L("music.songs")}>{songs.map((s, i) => <li key={s.id}><SongCard item={s} locale={locale} index={i % 3} /></li>)}</CardGrid>
      </PublicSection>
      <ColorBand id="playlist" aria-labelledby="playlist-title" className={styles.playlist}>
        <Container className={styles.inner}>
          <div className={styles.words}>
            <Words
              id="playlist-title" tone="band" eyebrow={L("music.playlist")} title={playlist.title} lead={playlist.lead}
              actions={<ButtonLink href={playlist.href} rel="noopener noreferrer" variant="inverse" large>{L("music.playAll")}</ButtonLink>}
            />
            <Text variant="small" tone="inherit" className={styles.date}>{formatDateKey(playlist.dateKey, locale)}</Text>
          </div>
          <TrackList label={playlist.title} items={playlist.tracks} />
        </Container>
      </ColorBand>
    </PublicShell>
  );
}
