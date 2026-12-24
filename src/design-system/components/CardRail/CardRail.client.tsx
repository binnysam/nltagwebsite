"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/design-system/primitives";
import { IconButton } from "../Button";
import styles from "./card-rail.module.css";

/**
 * One row of cards that scrolls sideways, with a heading and two arrow buttons. The row is a
 * normal scroll area (touch, trackpad, keyboard); the arrows only help and appear with JavaScript.
 */
export function CardRail({ heading, label, earlierLabel, moreLabel, children }: { heading: ReactNode; label: string; earlierLabel: string; moreLabel: string; children: ReactNode }) {
  const rail = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState<{ start: boolean; end: boolean } | null>(null);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const read = () => setEdge({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
    read();
    el.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => { el.removeEventListener("scroll", read); window.removeEventListener("resize", read); };
  }, []);
  const go = (direction: 1 | -1) => {
    const el = rail.current;
    const card = el?.firstElementChild;
    if (!el || !card) return;
    const next = card.nextElementSibling;
    const step = next ? next.getBoundingClientRect().left - card.getBoundingClientRect().left : card.clientWidth;
    const still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches; // token-audit-ignore: a media query, not a style value
    el.scrollBy({ left: direction * step, behavior: still ? "auto" : "smooth" });
  };
  const scrolls = edge && !(edge.start && edge.end);
  return (
    <div>
      <div className={styles.head}>
        <div>{heading}</div>
        {scrolls ? (
          <div className={styles.arrows}>
            <IconButton variant="secondary" className={styles.arrow} label={earlierLabel} icon={<Icon name="arrow-left" />} onClick={() => go(-1)} aria-disabled={edge.start || undefined} />
            <IconButton variant="secondary" className={styles.arrow} label={moreLabel} icon={<Icon name="arrow-right" />} onClick={() => go(1)} aria-disabled={edge.end || undefined} />
          </div>
        ) : null}
      </div>
      <ul ref={rail} className={styles.rail} role="list" aria-label={label} tabIndex={scrolls ? 0 : undefined} data-rail="">{children}</ul>
    </div>
  );
}
