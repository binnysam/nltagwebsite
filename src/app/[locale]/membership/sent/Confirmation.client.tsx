"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Notice } from "@/design-system/components";
import { DownloadCopy, type DownloadLabels } from "../../_components/forms/DownloadCopy";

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
  text: { title: string; received: string; formLink: string; download: DownloadLabels };
}) {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash.slice(1), () => null);
  if (hash === null) return null;
  if (hash !== "sent" && !TOKEN.test(hash)) return <p><Link href={`/${locale}/membership`}>{text.formLink}</Link></p>;
  return (
    <>
      <Notice tone="success" title={text.title}><p>{text.received}</p></Notice>
      {hash === "sent" ? null : <DownloadCopy locale={locale} token={hash} labels={text.download} />}
    </>
  );
}
