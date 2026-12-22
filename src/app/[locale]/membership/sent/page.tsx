import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { formsViewer } from "@/server/forms/viewer";
import { membershipOpenTo } from "@/server/membership/mode";
import { PublicShell } from "../../_components/PublicShell";
import { PageHead } from "../../_components/sections";
import { downloadLabels, splitFirstSentence } from "../../_components/forms/copy";
import { Confirmation } from "./Confirmation.client";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return { title: t("membership.title", locale), robots: { index: false, follow: false } };
}

/** Confirmation after a membership application is sent, with the applicant's own PDF copy. */
export default async function MembershipSentPage({ params }: Props) {
  const { locale } = await params;
  if (!membershipOpenTo(await formsViewer())) notFound();
  const received = splitFirstSentence(t("membership.received", locale));
  return (
    <PublicShell locale={locale} route="membership">
      <PageHead title={t("membership.title", locale)} />
      <Container>
        <Section aria-label={t("membership.title", locale)}>
          <Confirmation
            locale={locale}
            text={{ title: received.title, received: received.rest, expired: t("membership.sent.expired", locale), formLink: t("nav.membership", locale), download: downloadLabels(locale) }}
          />
        </Section>
      </Container>
    </PublicShell>
  );
}
