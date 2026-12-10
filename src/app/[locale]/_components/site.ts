import type { Metadata } from "next";
import { t, type Locale, type UiStringKey } from "@/content/ui-strings";
import { churchName } from "@/content/church";
import { indexingAllowed, titlePrefix } from "@/server/deployment/environment";
import type { NavItem } from "@/design-system/components";

/** Public routes (Phase 5). Paths are the same in both languages; only the prefix changes. */
export const publicRoutes = {
  home: "",
  about: "/about",
  worshipTimes: "/worship-times",
  sermons: "/sermons",
  ministries: "/ministries",
  testimonies: "/testimonies",
  contact: "/contact",
  prayer: "/prayer",
  gallery: "/gallery",
} as const;
export type PublicRoute = keyof typeof publicRoutes;

export const href = (locale: Locale, route: PublicRoute) => `/${locale}${publicRoutes[route]}`;

/** Address key of a CMS record's own page: its slug when it has one, otherwise its id. */
export const itemKey = (item: { id: string; slug: string | null }) => item.slug || item.id;

/** Own page of a sermon or testimony: /{locale}/sermons/{key}, /{locale}/testimonies/{key}. */
export const detailHref = (locale: Locale, route: "sermons" | "testimonies", item: { id: string; slug: string | null }) =>
  `${href(locale, route)}/${itemKey(item)}`;

const labelKey: Record<PublicRoute, UiStringKey> = {
  home: "nav.home",
  about: "nav.about",
  worshipTimes: "nav.worshipTimes",
  sermons: "nav.sermons",
  ministries: "nav.ministries",
  testimonies: "nav.testimonies",
  contact: "nav.contact",
  prayer: "nav.prayer",
  gallery: "nav.gallery",
};
export const routeLabel = (locale: Locale, route: PublicRoute) => t(labelKey[route], locale);

const item = (locale: Locale, route: PublicRoute): NavItem => ({ href: href(locale, route), label: routeLabel(locale, route) });

/**
 * Header: four approved labels, as designed in Phase 2 (four links + language switch + CTA at
 * 1280px). The wordmark links home; "Home" is in the footer. Five Tamil links overflowed at 1280px.
 */
export const headerNav = (locale: Locale) => (["about", "worshipTimes", "sermons", "contact"] as const).map((r) => item(locale, r));

/**
 * Footer: every fixed public page, then the church's own published CMS pages (titles from the CMS,
 * already in the page language; see `toMenuPages` in src/server/cms/public-site.ts).
 */
export const footerNav = (locale: Locale, pages: readonly { slug: string; title: string }[] = [], extra: readonly PublicRoute[] = []): NavItem[] => [
  ...(["home", "about", "worshipTimes", "sermons", "ministries", "testimonies", "contact"] as const).map((r) => item(locale, r)),
  ...extra.map((r) => item(locale, r)),
  ...pages.map((p) => ({ href: `/${locale}/${p.slug}`, label: p.title })),
];

/**
 * Link-preview image (owner approval 10 Nov 2026, QA report §13.4): one static bilingual
 * 1200 × 630 image for both languages, rendered by scripts/render-share-image.mjs from tokens.
 * Its key content sits in the central 630 × 630, so square crops (WhatsApp) keep the name.
 */
export const shareImage = { url: "/og/nltag-share-1200x630.jpg", width: 1200, height: 630, type: "image/jpeg" } as const;

/**
 * Page metadata: unique title per page and language, self canonical, hreflang ta/en and
 * x-default → /ta, Open Graph / Twitter preview tags (title, description, church name, URL, share
 * image with the church name as alt text). Indexable on production only; testimonies stay noindex.
 */
export const noindexRobots = { index: false, follow: false } as const;

/** Robots meta for public pages: indexable on production only (see `indexingAllowed`). */
export const publicRobots = (): NonNullable<Metadata["robots"]> => (indexingAllowed() ? { index: true, follow: true } : noindexRobots);

/** Testimonies stay out of search engines: consent covers publication on the church site only (owner to decide). */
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
      languages: { ta: `/ta${path}`, en: `/en${path}`, "x-default": `/ta${path}` },
    },
    robots: route === "testimonies" ? noindexRobots : publicRobots(),
  };
}
