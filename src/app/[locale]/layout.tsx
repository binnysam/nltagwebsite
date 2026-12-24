import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { fontVariables } from "@/design-system/fonts/fonts";
import { isLocale, locales } from "@/lib/i18n";
import { siteOrigin } from "@/content/church";
import { EnvironmentBanner, titlePrefix } from "@/app/_components/EnvironmentBanner";
import { publicOrigin } from "@/server/deployment/public-origin";
import { indexingAllowed } from "@/server/deployment/environment";
import "@/design-system/tokens/tokens.css";
import "@/design-system/tokens/component-tokens.css";
import "@/design-system/styles/base.css";
import "@/design-system/styles/motion.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const metadata: Metadata = {
  // Production: the approved origin. Staging: its own origin, so no canonical, hreflang or link
  // preview on staging ever points at the live site (or the other way round).
  metadataBase: new URL(publicOrigin(siteOrigin)),
  title: { default: `${titlePrefix()}NLTAG`, template: `${titlePrefix()}%s · NLTAG` },
  // Production is indexable (owner launch decision, 10 Dec 2026); staging and local are not.
  robots: indexingAllowed() ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#3B352E", // token-audit-ignore: metadata API needs a literal; equals --band-surface-strong (the header)
  colorScheme: "light",
};

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={fontVariables}>
      <body>
        <EnvironmentBanner />
        {children}
      </body>
    </html>
  );
}
