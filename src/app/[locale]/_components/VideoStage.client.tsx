"use client";

import { useEffect, useRef, useState } from "react";
import { CardPicture } from "@/design-system/components";
import { Icon } from "@/design-system/primitives";
import type { CardPicture as Picture } from "@/content/paintings";
import { youTubeEmbedUrl } from "@/lib/youtube";
import styles from "./video-stage.module.css";

/**
 * Click-to-load YouTube player on a church painting. Before the visitor presses play the page makes
 * no request to YouTube or Google at all (no thumbnail, no script, no iframe); then the
 * privacy-enhanced youtube-nocookie.com player loads in the same 16:9 frame.
 *
 * Any link on the page with `data-video-start` (seconds) or `data-video-id` plays here instead of
 * leaving the page; without JavaScript those links simply open YouTube.
 */
export function VideoStage({ id, title, playLabel, notice, picture, quiet }: { id: string; title: string; playLabel: string; notice: string; picture: Picture; /** No picture until one of the page's video links is pressed. */ quiet?: boolean }) {
  const [now, setNow] = useState<{ id: string; start: number; title: string; linked?: boolean } | null>(null);
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLElement>("a[data-video-start], a[data-video-id]");
      if (!link) return;
      e.preventDefault();
      setNow({ id: link.dataset.videoId ?? id, start: Number(link.dataset.videoStart ?? 0), title: link.dataset.videoTitle ?? title, linked: true });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [id, title]);

  useEffect(() => {
    if (!now?.linked) return;
    frame.current?.scrollIntoView({ block: "center" });
    frame.current?.focus({ preventScroll: true });
  }, [now]);

  return (
    <div className={styles.stage} hidden={quiet && !now}>
      <div className={styles.frame} ref={frame} tabIndex={-1} data-video-facade={now ? "playing" : "idle"}>
        {now ? (
          <iframe
            key={`${now.id}-${now.start}`}
            className={styles.player}
            src={youTubeEmbedUrl(now.id, now.start)}
            title={now.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <button type="button" className={styles.facade} aria-label={playLabel} onClick={() => setNow({ id, start: 0, title })}>
            <CardPicture picture={picture} shape="wide" className={styles.picture} priority sizes="(min-width: 1064px) 1000px, 100vw" /* token-audit-ignore: the HTML sizes attribute needs literal values; they match --site-measure-media */ />
            <span className={styles.mark} aria-hidden="true"><Icon name="play" /></span>
          </button>
        )}
      </div>
      <p className={styles.notice}>{notice}</p>
    </div>
  );
}
