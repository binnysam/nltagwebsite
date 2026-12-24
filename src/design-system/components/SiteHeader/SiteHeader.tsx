import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/content/ui-strings";
import { t } from "@/content/ui-strings";
import { Icon } from "@/design-system/primitives";
import { ButtonLink } from "../Button";
import { LanguageSwitch } from "../LanguageSwitch";
import { HeaderShell, MenuButton, MenuPanel } from "./SiteHeader.client";
import styles from "./site-header.module.css";

export interface NavItem {
  href: string;
  label: string;
}

export interface SiteHeaderProps {
  locale: Locale;
  /** Church name in the page language, shown beside the mark from 768px. */
  name?: string;
  /** Primary links, page language. Pass only routes that exist. */
  navItems?: readonly NavItem[];
  /** Large links of the full-screen menu. Defaults to `navItems`. */
  menuItems?: readonly NavItem[];
  /** Smaller links under them, e.g. Membership. */
  moreItems?: readonly NavItem[];
  /** One confirmed fact at the foot of the menu, e.g. the main worship time. */
  fact?: { label: string; value: string };
  /** Path of the current page, for aria-current. */
  currentPath?: string;
  /** Single action at the foot of the menu. Defaults to none until the target page exists. */
  cta?: NavItem;
}

/**
 * Site header (minimal redesign, 24 Dec 2026): dark flat bar, white AG mark and church name,
 * primary navigation (≥1280px), glass language switch, and below 1280px a round button that opens
 * a full-screen menu. Sticky; gains shadow-1 once scrolled.
 */
export function SiteHeader({ locale, name, navItems = [], menuItems = navItems, moreItems = [], fact, currentPath, cta }: SiteHeaderProps) {
  const navLabel = t("nav.primary", locale);
  const hasMenu = menuItems.length > 0 || Boolean(cta);
  const current = (href: string) => (href === currentPath ? ("page" as const) : undefined);
  return (
    <HeaderShell className={styles.header}>
      <a href="#main" className="ds-skip-link">{t("nav.skipToContent", locale)}</a>
      <div className={styles.bar}>
        <Link href={`/${locale}`} className={styles.wordmark} lang={name ? locale : "en"} aria-label={`NLTAG — ${name ?? "New Life Tamil AG Church"}`}>
          {/* Church-approved AG micro mark, the file as supplied, shown white on the dark bar; the link's name comes from aria-label. */}
          <Image src="/brand/new-life-tamil-micro-mark-ag.svg" alt="" width={360} height={305} unoptimized className={styles.mark} />
          {name ? <span className={styles.name}>{name}</span> : null}
        </Link>
        {navItems.length > 0 ? (
          <nav aria-label={navLabel} className={styles.nav}>
            <ul className={styles.navList} role="list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.navLink} aria-current={current(item.href)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        <div className={styles.end}>
          <LanguageSwitch locale={locale} tone="band" />
          {hasMenu ? (
            <MenuButton className={styles.menuButton} openLabel={t("nav.menu", locale)} closeLabel={t("nav.closeMenu", locale)} />
          ) : null}
        </div>
      </div>
      {hasMenu ? (
        <MenuPanel navLabel={navLabel} className={styles.panel}>
          <ul className={styles.panelList} role="list">
            {menuItems.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={styles.panelLink} aria-current={current(item.href)}>
                  <span>{item.label}</span>
                  <Icon name="arrow-right" />
                </Link>
              </li>
            ))}
          </ul>
          {moreItems.length ? (
            <ul className={styles.moreList} role="list">
              {moreItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={styles.moreLink} aria-current={current(item.href)}>{item.label}</Link>
                </li>
              ))}
            </ul>
          ) : null}
          <div className={styles.panelFoot}>
            {fact ? (
              <p className={styles.fact}>
                <span className={styles.factLabel}>{fact.label}</span>
                <span className={styles.factValue}>{fact.value}</span>
              </p>
            ) : null}
            {cta ? <ButtonLink href={cta.href} variant="inverse" large className={styles.cta}>{cta.label}</ButtonLink> : null}
          </div>
        </MenuPanel>
      ) : null}
    </HeaderShell>
  );
}
