import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { SiteHeader } from "@/design-system/components";
import { Container } from "@/design-system/primitives";
import type { Locale } from "@/content/ui-strings";
import { accountsEnabled } from "@/server/accounts-gate";
import styles from "./account.module.css";

/** Account pages are never indexed or cached (architecture §4). Headers are also set in next.config.ts. */
export const metadata: Metadata = { robots: { index: false, follow: false, nocache: true } };

/**
 * Same site header as the homepage (wordmark home link, skip link, language switch), so people
 * can get back to the site and change language from any account page. No CTA here.
 */
export default async function AccountLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  // Decided per request, so enabling accounts later needs only an environment change.
  await connection();
  if (!accountsEnabled()) notFound();
  const { locale } = await params;
  return (
    <>
      <SiteHeader locale={locale as Locale} />
      <main id="main" className={styles.band}>
        <Container>
          <div className={styles.sheet}>{children}</div>
        </Container>
      </main>
    </>
  );
}
