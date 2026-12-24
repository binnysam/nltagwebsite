"use client";

import { useSyncExternalStore } from "react";
import { Button, ButtonLink } from "@/design-system/components";
import { Heading, Text } from "@/design-system/primitives";
import type { DownloadLabels } from "../../_components/forms/DownloadCopy";
import styles from "./sent.module.css";

const TOKEN = /^[0-9a-f-]{36}\.\d{10,16}\.[A-Za-z0-9_-]+$/;

const subscribe = (changed: () => void) => {
  window.addEventListener("hashchange", changed);
  return () => window.removeEventListener("hashchange", changed);
};

/**
 * What the address says after "#" (read in the browser only; the server never receives it):
 * a download token or "sent" (received, nothing to download). Opened with anything else, the page
 * claims nothing and links to the form.
 */
export function Confirmation({ locale, text }: {
  locale: "ta" | "en";
  text: { page: string; thanks: string; received: string; formLink: string; home: string; download: DownloadLabels };
}) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  if (hash === null) return <Heading level={1} styleAs="display-l">{text.page}</Heading>;
  if (hash !== "sent" && !TOKEN.test(hash)) {
    return (
      <>
        <Heading level={1} styleAs="display-l">{text.page}</Heading>
        <p><ButtonLink href={`/${locale}/membership`} large>{text.formLink}</ButtonLink></p>
      </>
    );
  }
  return (
    <>
      <div role="status">
        <Heading level={1} styleAs="display-l">{text.thanks}</Heading>
        <Text variant="body-l" tone="secondary">{text.received}</Text>
      </div>
      <div className={styles.actions}>
        {hash === "sent" ? null : (
          <form method="post" action="/api/membership/pdf">
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="token" value={hash} />
            <Button type="submit" large>{text.download.button}</Button>
          </form>
        )}
        <ButtonLink href={`/${locale}`} variant="secondary" large>{text.home}</ButtonLink>
      </div>
      {hash === "sent" ? null : <Text variant="small" tone="secondary" className={styles.note}>{text.download.note}</Text>}
    </>
  );
}
