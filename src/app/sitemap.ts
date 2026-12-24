import type { MetadataRoute } from "next";
import { siteOrigin } from "@/content/church";
import { locales } from "@/lib/i18n";
import { indexingAllowed } from "@/server/deployment/environment";
import { loadMenuPages } from "@/server/cms/public-site";
import { publicRoutes } from "./[locale]/_components/site";

/**
 * Sitemap (owner launch decision, 10 Dec 2026). Production only; empty elsewhere.
 * Lists the fixed public pages and the church's published, listed CMS pages in both languages,
 * each with its Tamil/English alternates. Testimonies (the list) are listed from 10 Dec 2026 (owner
 * decision); forms, the gallery, accounts and the admin area are never listed.
 */
export const dynamic = "force-dynamic";

const FIXED = ["home", "about", "worshipTimes", "sermons", "music", "articles", "verse", "ministries", "testimonies", "contact"] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingAllowed()) return [];
  const entry = (path: string): MetadataRoute.Sitemap =>
    locales.map((l) => ({
      url: `${siteOrigin}/${l}${path}`,
      alternates: { languages: { ta: `${siteOrigin}/ta${path}`, en: `${siteOrigin}/en${path}` } },
    }));
  const fixed = FIXED.flatMap((r) => entry(publicRoutes[r]));
  // Slugs published in at least one language; each language lists only pages it has a title for.
  const [ta, en] = await Promise.all(locales.map((l) => loadMenuPages(l)));
  const pages = locales.flatMap((l, i) =>
    ((i === 0 ? ta : en) ?? []).map((p) => ({
      url: `${siteOrigin}/${l}/${p.slug}`,
      alternates: { languages: { [l]: `${siteOrigin}/${l}/${p.slug}` } },
    })),
  );
  return [...fixed, ...pages];
}
