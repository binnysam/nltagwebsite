import type { ElementType, HTMLAttributes, ReactNode } from "react";
import { cx } from "@/lib/cx";
import styles from "./color-band.module.css";

export type BandTone = "taupe" | "strong" | "subtle";

export interface ColorBandProps extends HTMLAttributes<HTMLElement> {
  /** `taupe` and `strong` are dark (white text, white focus ring); `subtle` is a pale closing band. */
  tone?: BandTone;
  as?: ElementType;
  children: ReactNode;
}

/** Full-width flat colour band (minimal redesign). No gradient, no shadow. */
export function ColorBand({ tone = "taupe", as: Tag = "section", className, children, ...rest }: ColorBandProps) {
  return (
    <Tag className={cx(styles.band, styles[tone], className)} data-on-dark={tone === "subtle" ? undefined : ""} {...rest}>
      {children}
    </Tag>
  );
}
