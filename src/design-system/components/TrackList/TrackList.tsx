import { Icon } from "@/design-system/primitives";
import styles from "./track-list.module.css";

export interface TrackItem {
  id: string;
  title: string;
  /** Second line, e.g. a date. */
  detail?: string;
  /** Length or starting point, e.g. "7:37". */
  length: string;
  href: string;
  /** Extra attributes for the link, e.g. the starting second for the player on the same page. */
  data?: Record<`data-${string}`, string>;
}

/** Rows with a round play mark, a title and a length. Each row is one link (≥44px high). */
export function TrackList({ items, label }: { items: readonly TrackItem[]; label: string }) {
  return (
    <ul className={styles.list} role="list" aria-label={label}>
      {items.map((x) => (
        <li key={x.id}>
          <a className={styles.row} href={x.href} rel="noopener noreferrer" {...x.data}>
            <span className={styles.play} aria-hidden="true"><Icon name="play" /></span>
            <span className={styles.text}>
              <span className={styles.title}>{x.title}</span>
              {x.detail ? <span className={styles.detail}>{x.detail}</span> : null}
            </span>
            <span className={styles.length}>{x.length}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
