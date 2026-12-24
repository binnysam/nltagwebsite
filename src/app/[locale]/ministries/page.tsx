import type { Metadata } from "next";
import { ButtonLink, MediaCard } from "@/design-system/components";
import { Container, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { Markdown } from "@/lib/markdown";
import { otherLocale } from "@/lib/i18n";
import { membershipMode } from "@/server/membership/mode";
import { loadMinistries } from "@/server/cms/public-site";
import { Block, CardGrid, ClosingBand, FigureBand } from "../_components/bands";
import { ministryRows } from "../_components/cards";
import { PublicShell } from "../_components/PublicShell";
import { href, pageMetadata, routeLabel } from "../_components/site";
import styles from "../public.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "ministries");
}

/**
 * Ministries: published records (a contact line appears only after a Church Admin approved it), or
 * the gatherings of the approved schedule until the first ministry is published.
 */
export default async function MinistriesPage({ params }: Props) {
  const { locale } = await params;
  const label = routeLabel(locale, "ministries");
  const rows = ministryRows(await loadMinistries(locale), locale);
  return (
    <PublicShell locale={locale} route="ministries">
      <FigureBand
        figure="ruth" alt="" priority title={label} lead={t("ministries.lead", locale)} />
      <Block label={label}>
        <Container>
          <CardGrid label={label} pairs={rows.length === 2 || rows.length === 4}>
            {rows.map((m, i) => (
              <li key={m.id}>
                <MediaCard
                  id={m.id} index={i % 3} headingLevel={2} picture={m.picture} title={{ text: m.name, lang: locale }}
                  subtitle={m.otherName ? { text: m.otherName, lang: otherLocale(locale) } : undefined} description={m.description || undefined} details={m.where || undefined}
                >
                  {m.bodyMd ? <Markdown source={m.bodyMd} className={styles.prose} headingLevel={4} /> : null}
                  {m.contact ? <Text variant="small">{m.contact}</Text> : null}
                </MediaCard>
              </li>
            ))}
          </CardGrid>
        </Container>
      </Block>
      <ClosingBand
        id="serve" title={t("ministries.serve.title", locale)} lead={t("ministries.serve.lead", locale)}
        actions={
          <>
            <ButtonLink href={href(locale, "contact")} large>{t("cta.contactUs", locale)}</ButtonLink>
            {membershipMode() === "public" ? <ButtonLink href={href(locale, "membership")} variant="secondary" large>{routeLabel(locale, "membership")}</ButtonLink> : null}
          </>
        }
      />
    </PublicShell>
  );
}
