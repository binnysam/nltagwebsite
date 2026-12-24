import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, ColorBand, Cutout, Notice } from "@/design-system/components";
import { Container, Heading } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { formsViewer } from "@/server/forms/viewer";
import { membershipOpenTo } from "@/server/membership/mode";
import { PublicShell } from "../../_components/PublicShell";
import { downloadLabels, splitFirstSentence } from "../../_components/forms/copy";
import { href } from "../../_components/site";
import { Confirmation } from "./Confirmation.client";
import styles from "./sent.module.css";

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<{ expired?: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  return { title: t("membership.title", locale), robots: { index: false, follow: false } };
}

/** Confirmation after a membership application is sent, with the applicant's own PDF copy. */
export default async function MembershipSentPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { expired } = await searchParams;
  if (!membershipOpenTo(await formsViewer())) notFound();
  const received = splitFirstSentence(t("membership.received", locale));
  return (
    <PublicShell locale={locale} route="membership">
      <ColorBand as="div" className={styles.band}><div className={styles.check}><Cutout name="check" alt="" priority /></div></ColorBand>
      <Container className={styles.words}>
        {/* "Expired" is rendered by the server, so it also shows without JavaScript. */}
        {expired ? (
          <>
            <Heading level={1} styleAs="display-l">{received.title}</Heading>
            <Notice tone="info" title={t("membership.sent.expired", locale)} />
            <div className={styles.actions}>
              <ButtonLink href={href(locale, "contact")} large>{t("cta.contactUs", locale)}</ButtonLink>
              <ButtonLink href={href(locale, "home")} variant="secondary" large>{t("cta.backHome", locale)}</ButtonLink>
            </div>
          </>
        ) : (
          <Confirmation
            locale={locale}
            text={{ page: t("membership.title", locale), thanks: received.title, received: received.rest, formLink: t("nav.membership", locale), home: t("cta.backHome", locale), download: downloadLabels(locale) }}
          />
        )}
      </Container>
    </PublicShell>
  );
}
