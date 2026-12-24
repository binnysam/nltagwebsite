"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/design-system/primitives";
import styles from "../admin.module.css";

export interface NavItem {
  href: string;
  label: string;
  icon: IconName;
}

const isCurrent = (pathname: string, href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`));
/** The most specific link wins: Birthdays, not also Membership applications. */
const currentOf = (pathname: string, items: NavItem[]) => items.filter((i) => isCurrent(pathname, i.href)).sort((a, b) => b.href.length - a.href.length)[0]?.href;

/**
 * Sidebar on desktop; a "Menu" disclosure on phones (native <details>: keyboard and screen-reader
 * support without scripts). Only one of the two is displayed at a time.
 */
export function AdminNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const current = currentOf(pathname, items);
  const list = (
    <ul className={styles.navList}>
      {items.map((i) => (
        <li key={i.href}>
          <Link href={i.href} className={styles.navLink} aria-current={i.href === current ? "page" : undefined}>
            <Icon name={i.icon} />{i.label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <details className={styles.navMobile}>
        <summary className={styles.navSummary}><Icon name="menu" />Menu</summary>
        <nav aria-label="Admin sections (menu)">{list}</nav>
      </details>
      <nav aria-label="Admin sections" className={styles.navDesktop}>
        {list}
      </nav>
    </>
  );
}
