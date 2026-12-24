import type { ReactNode } from "react";
import type { Locale } from "@/content/ui-strings";
import type { PublicItem } from "@/server/cms/public";
import { cx } from "@/lib/cx";
import { PageBody } from "./sections";
import styles from "./contact-facts.module.css";

const LINE = /^- \*\*(.+?):\*\*\s*(.+)$/;
const MD_LINK = /^\[(.+?)\]\((https:\/\/[^)\s]+|mailto:[^)\s]+)\)$/;

/** "+965 66543900, +965 99285205" → tel links; "[text](https://…)" → a link; anything else as text. */
function value(raw: string): ReactNode {
  const link = MD_LINK.exec(raw);
  if (link) {
    const text = link[1]!.replace(/^https:\/\/(www\.)?/, "").replace(/\/$/, "");
    return <a className={styles.link} href={link[2]} rel={link[2]!.startsWith("https") ? "noopener noreferrer" : undefined}>{text}</a>;
  }
  const phones = raw.split(/\s*,\s*/);
  if (phones.every((p) => /^\+[\d ]{8,}$/.test(p))) {
    return phones.map((p) => <a key={p} className={styles.link} href={`tel:${p.replace(/ /g, "")}`}>{p}</a>);
  }
  return raw;
}

/**
 * Phone, email and Facebook from the church's contact page (CMS page "contact", or the approved
 * launch text). When every line reads "- **Label:** value" the lines become a neat list; any other
 * text is shown exactly as the church wrote it. `columns`: across the page, without the address.
 */
export function ContactFacts({ page, locale, columns }: { page: PublicItem | null; locale: Locale; columns?: boolean }) {
  if (!page?.bodyMd) return null;
  const lines = page.bodyMd.trim().split("\n").filter(Boolean).map((l) => LINE.exec(l));
  if (!lines.every((m) => m !== null)) return <PageBody item={page} />;
  const rows = lines.map((m) => ({ label: m[1]!.replace(/^முகநூல் \(Facebook\)$/, "Facebook"), raw: m[2]! })).filter((r) => !columns || typeof value(r.raw) !== "string");
  return (
    <dl className={cx(styles.facts, columns && styles.columns)} lang={locale} data-contact-facts="">
      {rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd>{value(r.raw)}</dd></div>)}
    </dl>
  );
}
