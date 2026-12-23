import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./photo-hero.module.css";

export interface PhotoHeroProps {
  /** id of the hero's heading, for aria-labelledby. */
  headingId: string;
  /** Landscape (16:9) picture, two widths. Decorative: the words carry the meaning. */
  image: { small: string; large: string };
  className?: string;
  /** Heading and lead must be direct children so they take the light text colour. */
  children: ReactNode;
}

/**
 * Homepage hero with a still picture (owner decision, 23 Dec 2026). Below 1024px the picture sits
 * above the words; from 1024px the words sit over its sky, on a scrim strong enough for AA text
 * over any picture. Nothing moves, so there is no motion control.
 */
export function PhotoHero({ headingId, image, className, children }: PhotoHeroProps) {
  return (
    <section className={cx(styles.hero, className)} aria-labelledby={headingId} data-hero-photo="">
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP from the artwork library */}
      <img className={styles.picture} src={image.large} srcSet={`${image.small} 800w, ${image.large} 1600w`} 
        sizes="(min-width: 1280px) 1200px, 100vw" // token-audit-ignore: the HTML sizes attribute needs literal media queries
        alt="" width={1600} height={900} fetchPriority="high" />
      <div className={styles.copy}>{children}</div>
    </section>
  );
}
