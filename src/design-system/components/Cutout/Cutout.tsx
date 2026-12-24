import { cx } from "@/lib/cx";
import styles from "./cutout.module.css";

/** Painted figures without a background (NLTAG_Artwork, approved). Width and height of the large file. */
const files = {
  david: { width: 530, height: 1168, small: 640 },
  ruth: { width: 782, height: 1285, small: 800 },
  sister: { width: 1233, height: 1040, small: 520 },
  check: { width: 851, height: 720, small: 360 },
} as const;
export type CutoutName = keyof typeof files;

export interface CutoutProps {
  name: CutoutName;
  /** What the painting shows, page language. Empty when it is decoration. */
  alt: string;
  /** Above the first scroll: loads at once instead of lazily. */
  priority?: boolean;
  className?: string;
}

/** A painted figure that stands on a colour band. The parent sets its height and place. */
export function Cutout({ name, alt, priority, className }: CutoutProps) {
  const f = files[name];
  const src = (h: number) => `/images/site/cut-${name}_h${h}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- prepared WebP files in two sizes
    <img
      className={cx(styles.cutout, className)}
      src={src(f.small)}
      srcSet={`${src(f.small)} 1x, ${src(f.height)} 2x`}
      width={f.width}
      height={f.height}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
