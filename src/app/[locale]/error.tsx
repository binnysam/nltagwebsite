"use client";

import { useParams } from "next/navigation";
import { Button, ButtonLink } from "@/design-system/components";
import { t, type Locale } from "@/content/ui-strings";
import { PageBand } from "./_components/bands";

/**
 * Branded error page (roadmap B3) for unexpected server errors under /{locale}, in the URL's
 * language, with "Try again" and a link home. Shows no error detail (the digest is logged on the
 * server only). Static: no motion.
 */
export default function LocaleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ locale?: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ta";
  return (
    <main id="main" lang={locale}>
      <div data-error-page="">
        <PageBand
          tall title={t("error.title", locale)} lead={t("error.body", locale)}
          actions={
            <>
              <Button onClick={() => reset()} variant="inverse" large>{t("error.retry", locale)}</Button>
              <ButtonLink href={`/${locale}`} variant="band" large>{t("nav.home", locale)}</ButtonLink>
            </>
          }
        />
      </div>
    </main>
  );
}
