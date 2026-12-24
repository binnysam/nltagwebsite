import Link from "next/link";
import { ButtonLink, DataTable } from "@/design-system/components";
import { Icon } from "@/design-system/primitives";
import { moduleByType } from "@/server/cms/registry";
import type { ListRow } from "@/server/cms/service";
import { StatusTag, Titles, when } from "./parts";
import styles from "../admin.module.css";

/** Shared content table: title (both languages), status in words, the key date, last change. */
export function ContentList({ rows, caption, showType = false, now = new Date() }: { rows: ListRow[]; caption: string; showType?: boolean; now?: Date }) {
  const hasEvents = rows.some((r) => r.type === "EVENT");
  return (
    <DataTable caption={caption} captionHidden>
      <thead>
        <tr>
          <th scope="col">Title</th>
          {showType ? <th scope="col">Type</th> : null}
          <th scope="col">Status</th>
          {hasEvents ? <th scope="col">Starts (Kuwait)</th> : null}
          <th scope="col">Last changed</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <th scope="row">
              <Link className={styles.rowLink} href={`/admin/${moduleByType(r.type).segment}/${r.id}`}>
                <Titles ta={r.titleTa} en={r.titleEn} />
              </Link>
              {r.featured ? <span className={styles.meta}> · Featured</span> : null}
              {r.type === "TESTIMONY" && r.testimonyPermission !== "GRANTED" ? <span className={styles.meta}> · Permission not recorded</span> : null}
            </th>
            {showType ? <td>{moduleByType(r.type).singular}</td> : null}
            <td><StatusTag item={r} now={now} /></td>
            {hasEvents ? <td className={styles.meta}>{when(r.startsAt)}</td> : null}
            <td className={styles.meta}>{when(r.updatedAt)}</td>
          </tr>
        ))}
      </tbody>
    </DataTable>
  );
}

/** Rows with a picture: title, who wrote, spoke or sang it, status, last change and an Edit button. */
export function PictureList({ rows, label, now = new Date() }: { rows: ListRow[]; label: string; now?: Date }) {
  return (
    <ul className={styles.pictureList} role="list" aria-label={label}>
      {rows.map((r) => {
        const href = `/admin/${moduleByType(r.type).segment}/${r.id}`;
        const name = r.titleEn || r.titleTa || "untitled";
        return (
          <li key={r.id}>
            {r.pictureId ? (
              // eslint-disable-next-line @next/next/no-img-element -- private, staff-only bytes; no public optimisation
              <img src={`/admin/media/${r.pictureId}`} alt="" className={styles.rowPicture} loading="lazy" />
            ) : <span className={styles.rowPicture}><Icon name="image" /></span>}
            <div className={styles.rowWords}>
              <Link className={styles.rowLink} href={href}><Titles ta={r.titleTa} en={r.titleEn} /></Link>
              <span className={styles.meta}>{[r.byline, r.featured ? "Featured" : ""].filter(Boolean).join(" · ")}</span>
            </div>
            <div className={styles.rowState}>
              <StatusTag item={r} now={now} />
              <span className={styles.meta}>{when(r.updatedAt)}</span>
              <ButtonLink href={href} variant="secondary" compact aria-label={`Edit ${name}`}>Edit</ButtonLink>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
