import type { ReactNode } from "react";
import Link from "next/link";
import type { CardPicture as Picture } from "@/content/paintings";
import { Icon } from "@/design-system/primitives";
import { cx } from "@/lib/cx";
import { order } from "../PageMotion/order";
import { CardPicture, type PictureShape } from "./CardPicture";
import styles from "./media-card.module.css";

export interface CardTitle {
  text: string;
  lang: "ta" | "en";
}

export interface MediaCardProps {
  picture: Picture;
  /** `wide` 16:9 (sermons, articles, ministries) or `square` (songs). */
  shape?: PictureShape;
  /** Kind of content, e.g. "Sermon · In Tamil". */
  type?: string;
  title: CardTitle;
  /** The same title in the other language, beneath. */
  subtitle?: CardTitle;
  description?: string;
  /** Short facts at the foot, e.g. "20 min". */
  details?: string;
  /** Page the card opens. The whole card is the link. Leave out for a card that only informs. */
  href?: string;
  /** Word on the button-shaped mark, e.g. "Watch". The link's name is the title. */
  action?: string;
  /** Shows the play mark on the picture. */
  play?: boolean;
  headingLevel?: 2 | 3;
  /** Place in its row, for the staggered reveal. */
  index?: number;
  /** On phones the card becomes a list row: small picture, title, facts and a dark play mark. */
  rowOnPhone?: boolean;
  className?: string;
  id?: string;
  /** Longer text under the description (cards without a page of their own). */
  children?: ReactNode;
}

/** Card with a painting, for sermons, songs, articles and ministries (minimal redesign). One link. */
export function MediaCard({ picture, shape = "wide", type, title, subtitle, description, details, href, action, play, headingLevel = 3, index = 0, rowOnPhone, className, id, children }: MediaCardProps) {
  const H = `h${headingLevel}` as "h2" | "h3";
  return (
    <article id={id} className={cx(styles.card, href && styles.opens, rowOnPhone && styles.rowOnPhone, className)} data-reveal="card" style={order(index)} data-media-card="">
      <div className={cx(styles.picture, styles[shape])}>
        <CardPicture picture={picture} shape={shape} className={styles.image} sizes="(min-width: 1024px) 384px, (min-width: 768px) 50vw, 100vw" /* token-audit-ignore: the HTML sizes attribute needs literal media queries; they match the card grid */ />
        {play ? <span className={styles.play} aria-hidden="true"><Icon name="play" /></span> : null}
      </div>
      <div className={styles.body}>
        {type ? <p className={styles.type}>{type}</p> : null}
        <H className={styles.title} lang={title.lang}>{href ? <Link href={href} className={styles.link}>{title.text}</Link> : title.text}</H>
        {subtitle?.text ? <p className={styles.subtitle} lang={subtitle.lang}>{subtitle.text}</p> : null}
        {description ? <p className={styles.description}>{description}</p> : null}
        {children}
        {details || action ? (
          <div className={styles.foot}>
            <span className={styles.details}>{details}</span>
            {href && action ? <span className={styles.action} aria-hidden="true">{action}</span> : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
