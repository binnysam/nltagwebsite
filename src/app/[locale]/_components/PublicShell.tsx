import type { ReactNode } from "react";
import { PageMotion, SiteFooter, SiteHeader, type NavItem } from "@/design-system/components";
import { t, type Locale } from "@/content/ui-strings";
import { churchName } from "@/content/church";
import { loadMenuPages } from "@/server/cms/public-site";
import { formsOpenToEveryone } from "@/server/forms/mode";
import { membershipMode } from "@/server/membership/mode";
import { formatWhen, schedule } from "@/content/schedule";
import { footerNav, headerNav, href, menuMore, menuNav, type OptionalRoute, type PublicRoute } from "./site";
import styles from "../public.module.css";

/** Pages that exist only while their switch is on. */
export const openRoutes = (): OptionalRoute[] => [
  ...(formsOpenToEveryone() ? (["prayer", "gallery"] as const) : []),
  ...(membershipMode() === "public" ? (["membership"] as const) : []),
];

/**
 * Shared public page shell: dark header (approved links, full-screen menu below 1280px),
 * <main id="main">, dark footer with every fixed page and the church's published CMS pages. Every public page uses it so the visual
 * language stays one system. `currentPath` overrides the route for pages without a fixed route
 * (CMS pages, detail pages).
 */
export async function PublicShell({
  locale, route, currentPath, cta, children,
}: { locale: Locale; route: PublicRoute; currentPath?: string; cta?: NavItem; children: ReactNode }) {
  const pages = await loadMenuPages(locale);
  const open = openRoutes();
  const footer = footerNav(locale, pages, open);
  const worship = schedule.find((s) => s.id === "main-worship")!;
  return (
    <div className={styles.shell}>
      <SiteHeader
        locale={locale}
        name={churchName[locale]}
        navItems={headerNav(locale)}
        menuItems={menuNav(locale)}
        moreItems={menuMore(locale, open)}
        fact={{ label: t("visit.when", locale), value: formatWhen(worship, locale) }}
        currentPath={currentPath ?? href(locale, route)}
        cta={cta ?? { href: href(locale, "worshipTimes"), label: t("cta.joinFriday", locale) }}
      />
      <main id="main">{children}</main>
      <SiteFooter locale={locale} name={churchName} groups={footer.groups} legal={footer.legal} note={t("schedule.timezone", locale)} />
      <PageMotion />
    </div>
  );
}
