import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Notice } from "@/design-system/components";
import { Container, Section } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { formsViewer } from "@/server/forms/viewer";
import { membershipOpenTo } from "@/server/membership/mode";
import { PublicShell } from "../../_components/PublicShell";
import { PageHead } from "../../_components/sections";
import { downloadLabels, splitFirstSentence } from "../../_components/forms/copy";
import { Confirmation } from "./Confirmation.client";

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
      <PageHead title={t("membership.title", locale)} />
      <Container>
        <Section aria-label={t("membership.title", locale)}>
          {/* "Expired" is rendered by the server, so it also shows without JavaScript. */}
          {expired ? (
            <Notice tone="info" title={t("membership.sent.expired", locale)} />
          ) : (
            <Confirmation
              locale={locale}
              text={{ title: received.title, received: received.rest, formLink: t("nav.membership", locale), download: downloadLabels(locale) }}
            />
          )}
        </Section>
      </Container>
    </PublicShell>
  );
}
