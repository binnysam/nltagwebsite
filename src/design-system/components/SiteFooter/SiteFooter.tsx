import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/content/ui-strings";
import { t } from "@/content/ui-strings";
import { Container } from "@/design-system/primitives";
import { otherLocale } from "@/lib/i18n";
import type { NavItem } from "../SiteHeader";
import styles from "./site-footer.module.css";

export interface FooterGroup {
  title: string;
  items: readonly NavItem[];
}

export interface SiteFooterProps {
  locale: Locale;
  /** Confirmed church name in both languages (src/content/church.ts). */
  name: Record<Locale, string>;
  /** Titled columns of links to routes that exist, page language. */
  groups: readonly FooterGroup[];
  /** Links on the last line, e.g. Privacy. */
  legal?: readonly NavItem[];
  /** One short line of confirmed information, e.g. the time-zone note. */
  note?: string;
}

function FooterLink({ item }: { item: NavItem }) {
  return item.href.startsWith("/") ? (
    <Link href={item.href} className={styles.navLink}>{item.label}</Link>
  ) : (
    <a href={item.href} className={styles.navLink} rel="noopener noreferrer">{item.label}</a>
  );
}

/**
 * Site footer (minimal redesign, 24 Dec 2026): dark flat band, white AG mark, church name (page
 * language, other language beneath), titled link columns with 44px rows, one short note. Static.
 */
export function SiteFooter({ locale, name, groups, legal = [], note }: SiteFooterProps) {
  const other = otherLocale(locale);
  const shown = groups.filter((g) => g.items.length);
  return (
    <footer className={styles.footer} data-on-dark="">
      <Container className={styles.inner}>
        <div className={styles.identity}>
          <Link href={`/${locale}`} className={styles.wordmark} lang="en" aria-label="NLTAG — New Life Tamil AG Church">
            {/* Church-approved AG micro mark, the file as supplied, shown white; the link's name comes from aria-label. */}
            <Image src="/brand/new-life-tamil-micro-mark-ag.svg" alt="" width={360} height={305} unoptimized className={styles.logo} />
          </Link>
          <p className={styles.name} lang={locale}>{name[locale]}</p>
          <p className={styles.alt} lang={other}>{name[other]}</p>
        </div>
        {shown.length ? (
          <nav aria-label={t("footer.nav", locale)} className={styles.nav}>
            {shown.map((group) => (
              <div key={group.title}>
                <h2 className={styles.groupTitle}>{group.title}</h2>
                <ul className={styles.navList} role="list">
                  {group.items.map((item) => <li key={item.href}><FooterLink item={item} /></li>)}
                </ul>
              </div>
            ))}
          </nav>
        ) : null}
        {note || legal.length ? (
          <div className={styles.last}>
            {note ? <p className={styles.note}>{note}</p> : null}
            {legal.map((item) => <FooterLink key={item.href} item={item} />)}
          </div>
        ) : null}
      </Container>
    </footer>
  );
}
