import type { Metadata } from "next";
import { t, type Locale, type UiStringKey } from "@/content/ui-strings";
import { churchMapLink, churchName } from "@/content/church";
import { channelUrl, facebookUrl } from "@/content/channel-content";
import { indexingAllowed, titlePrefix } from "@/server/deployment/environment";
import type { FooterGroup, NavItem } from "@/design-system/components";

/** Public routes (Phase 5). Paths are the same in both languages; only the prefix changes. */
export const publicRoutes = {
  home: "",
  about: "/about",
  worshipTimes: "/worship-times",
  sermons: "/sermons",
  music: "/music",
  articles: "/articles",
  verse: "/verse",
  ministries: "/ministries",
  testimonies: "/testimonies",
  contact: "/contact",
  prayer: "/prayer",
  gallery: "/gallery",
  membership: "/membership",
} as const;
export type PublicRoute = keyof typeof publicRoutes;

export const href = (locale: Locale, route: PublicRoute) => `/${locale}${publicRoutes[route]}`;

/** Address key of a CMS record's own page: its slug when it has one, otherwise its id. */
export const itemKey = (item: { id: string; slug: string | null }) => item.slug || item.id;

/** Own page of a record: /{locale}/sermons/{key}, /music/{key}, /articles/{key}, /testimonies/{key}. */
export const detailHref = (locale: Locale, route: "sermons" | "testimonies" | "music" | "articles", item: { id: string; slug: string | null }) =>
  `${href(locale, route)}/${itemKey(item)}`;

const labelKey: Record<PublicRoute, UiStringKey> = {
  home: "nav.home",
  about: "nav.about",
  worshipTimes: "nav.worshipTimes",
  sermons: "nav.sermons",
  music: "nav.music",
  articles: "nav.articles",
  verse: "verse.today",
  ministries: "nav.ministries",
  testimonies: "nav.testimonies",
  contact: "nav.contact",
  prayer: "nav.prayer",
  gallery: "nav.gallery",
  membership: "nav.membership",
};
export const routeLabel = (locale: Locale, route: PublicRoute) => t(labelKey[route], locale);

const item = (locale: Locale, route: PublicRoute): NavItem => ({ href: href(locale, route), label: routeLabel(locale, route) });

/**
 * Header bar: five links from 1280px (owner-approved redesign, 24 Dec 2026). The wordmark links
 * home. Tamil labels are set smaller so that all five fit (site-header.module.css).
 */
export const headerNav = (locale: Locale) => (["about", "worshipTimes", "sermons", "ministries", "contact"] as const).map((r) => item(locale, r));

/** Large links of the full-screen menu below 1280px. */
export const menuNav = (locale: Locale) => (["about", "worshipTimes", "sermons", "music", "ministries", "contact"] as const).map((r) => item(locale, r));

/** Routes that depend on a switch (public forms, membership form). */
export type OptionalRoute = "prayer" | "gallery" | "membership";

/** Smaller links of the full-screen menu. */
export const menuMore = (locale: Locale, open: readonly OptionalRoute[] = []): NavItem[] => [
  ...(["membership", "prayer"] as const).filter((r) => open.includes(r)).map((r) => item(locale, r)),
  item(locale, "verse"),
  item(locale, "testimonies"),
];

/** The privacy page is a CMS page; it is linked only once the church has published it. */
const PRIVACY_SLUG = "privacy";

/**
 * Footer: every fixed public page in four titled columns, then the church's own published CMS pages
 * (titles from the CMS, already in the page language; see `toMenuPages` in
 * src/server/cms/public-site.ts) at the end of the first column. Privacy sits on the last line.
 */
export function footerNav(locale: Locale, pages: readonly { slug: string; title: string }[] = [], open: readonly OptionalRoute[] = []): { groups: FooterGroup[]; legal: NavItem[] } {
  const on = (r: OptionalRoute) => (open.includes(r) ? [item(locale, r)] : []);
  const cms = (p: { slug: string; title: string }): NavItem => ({ href: `/${locale}/${p.slug}`, label: p.title });
  return {
    groups: [
      {
        title: t("footer.church", locale),
        items: [item(locale, "about"), item(locale, "ministries"), item(locale, "testimonies"), ...on("gallery"), ...on("membership"), ...pages.filter((p) => p.slug !== PRIVACY_SLUG).map(cms)],
      },
      { title: t("footer.watch", locale), items: [item(locale, "sermons"), item(locale, "music"), item(locale, "articles"), { href: channelUrl, label: "YouTube" }] },
      { title: t("footer.worship", locale), items: [item(locale, "worshipTimes"), item(locale, "verse"), ...on("prayer")] },
      {
        title: t("footer.touch", locale),
        items: [item(locale, "contact"), ...(churchMapLink ? [{ href: churchMapLink, label: t("footer.directions", locale) }] : []), { href: facebookUrl, label: "Facebook" }],
      },
    ],
    legal: pages.filter((p) => p.slug === PRIVACY_SLUG).map((p) => ({ ...cms(p), label: t("footer.privacy", locale) })),
  };
}

/**
 * Link-preview image (owner approval 10 Nov 2026, QA report §13.4): one static bilingual
 * 1200 × 630 image for both languages, rendered by scripts/render-share-image.mjs from tokens.
 * Its key content sits in the central 630 × 630, so square crops (WhatsApp) keep the name.
 */
export const shareImage = { url: "/og/nltag-share-1200x630.jpg", width: 1200, height: 630, type: "image/jpeg" } as const;

/**
 * Page metadata: unique title per page and language, self canonical, hreflang ta/en and
 * x-default → /en, Open Graph / Twitter preview tags (title, description, church name, URL, share
 * image with the church name as alt text). Indexable on production only.
 */
export const noindexRobots = { index: false, follow: false } as const;

/** Robots meta for public pages: indexable on production only (see `indexingAllowed`). */
export const publicRobots = (): NonNullable<Metadata["robots"]> => (indexingAllowed() ? { index: true, follow: true } : noindexRobots);

export function pageMetadata(locale: Locale, route: PublicRoute, opts: { title?: string; description?: string; path?: string } = {}): Metadata {
  const path = opts.path ?? publicRoutes[route];
  const title = opts.title ?? (route === "home" ? churchName[locale] : routeLabel(locale, route));
  const fullTitle = `${titlePrefix()}${title} · NLTAG`;
  const description = opts.description || undefined;
  return {
    title: route === "home" ? { absolute: fullTitle } : title,
    description,
    // Link previews (WhatsApp, Facebook, X …). Absolute image URLs come from the layout's metadataBase.
    openGraph: {
      type: "website",
      siteName: churchName[locale],
      title: fullTitle,
      description,
      url: `/${locale}${path}`,
      images: [{ ...shareImage, alt: churchName[locale] }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [{ url: shareImage.url, alt: churchName[locale] }] },
    alternates: {
      canonical: `/${locale}${path}`,
      languages: { ta: `/ta${path}`, en: `/en${path}`, "x-default": `/en${path}` },
    },
    robots: publicRobots(),
  };
}
