import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, Hero } from "@/design-system/components";
import { Container, Heading, Text } from "@/design-system/primitives";
import { churchName } from "@/content/church";
import { t, type Locale } from "@/content/ui-strings";
import { otherLocale } from "@/lib/i18n";
import { loadHomeContent } from "@/server/cms/public-site";
import styles from "../../home.module.css";

export const metadata: Metadata = { title: "Animated hero", robots: { index: false, follow: false, nocache: true } };

/** Gallery page for the animated gradient hero (homepage until 23 Dec 2026); used by hero.spec. */
export default async function HeroGallery({ params }: { params: Promise<{ locale: Locale }> }) {
  if (process.env.NLTAG_DESIGN_SYSTEM_GALLERY !== "1") notFound();
  const { locale } = await params;
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const other = otherLocale(locale);
  const c = await loadHomeContent(locale);
  return (
    <main>
      <Container wide className={styles.heroWrap}>
        <Hero headingId="hero-title" pauseLabel={L("hero.pause")} playLabel={L("hero.play")}>
          <div className={styles.heroInner}>
            <span className={styles.altName} lang={other}>{churchName[other]}</span>
            <Heading level={1} styleAs="display-xl" tone="on-gradient" id="hero-title">
              {churchName[locale]}
            </Heading>
            <Text variant="body-l" tone="on-gradient" measure data-hero-lead="">
              {c.welcome?.summary || L("site.inPreparation")}
            </Text>
            <div className={styles.actions}>
              <ButtonLink href="#hero-title">{L("cta.joinFriday")}</ButtonLink>
            </div>
          </div>
        </Hero>
      </Container>
    </main>
  );
}
