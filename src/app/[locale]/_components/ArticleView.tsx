import type { ReactNode } from "react";
import type { CardPicture } from "@/content/paintings";
import type { Locale } from "@/content/ui-strings";
import { Markdown, type PictureSource } from "@/lib/markdown";
import { StageBand } from "./bands";
import { Reading, StagePicture } from "./parts";
import styles from "../public.module.css";

/**
 * An article as readers see it: topic, title, summary, writer and date, cover and text. The public
 * page and the staff preview both use it, so a preview never differs from the real page.
 */
export function ArticleView({ locale, back, topic, title, summary, byline, picture, body, pictureSrc, children }: {
  locale: Locale; back: { href: string; label: string }; topic?: string; title: string; summary?: string; byline?: string;
  picture: CardPicture; body: string; pictureSrc?: PictureSource; children?: ReactNode;
}) {
  return (
    <>
      <StageBand
        locale={locale} tone="taupe" back={back} eyebrow={topic || undefined} title={{ text: title, lang: locale }}
        subtitle={summary ? { text: summary, lang: locale } : undefined} meta={byline} metaData={{ "data-article-meta": "" }}
      >
        <StagePicture picture={picture} />
      </StageBand>
      <Reading label={title}>
        {body ? <Markdown source={body} className={styles.prose} pictureSrc={pictureSrc} /> : null}
        {children}
      </Reading>
    </>
  );
}
