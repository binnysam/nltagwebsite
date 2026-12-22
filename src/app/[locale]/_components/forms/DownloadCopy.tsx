import { Button } from "@/design-system/components";
import styles from "./public-form.module.css";

export interface DownloadLabels { button: string; note: string }

/**
 * The sender's own copy of a membership application. A plain POST (works without JavaScript), so
 * the signed token is in the request body, never in an address.
 */
export function DownloadCopy({ locale, token, labels }: { locale: "ta" | "en"; token: string; labels: DownloadLabels }) {
  return (
    <form method="post" action="/api/membership/pdf" className={styles.form}>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      <p className={styles.intro}>{labels.note}</p>
      <div className={styles.actions}>
        <Button type="submit">{labels.button}</Button>
      </div>
    </form>
  );
}
