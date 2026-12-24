import type { ReactNode } from "react";
import { Heading, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { churchName } from "@/content/church";
import { otherLocale } from "@/lib/i18n";
import type { PublicVerse } from "@/server/cms/public";
import { ShareButton } from "./ShareButton.client";
import { VersePicture } from "./VersePicture.client";
import { href } from "./site";
import styles from "./verse.module.css";

/** Short translation names (owner decision, 23 Dec 2026). The full credit line is always beneath. */
const shortName = { ta: "BSI", en: "NKJV" } as const;

/**
 * Today's verse as quiet text. The wording appears only for a translation whose permission is
 * verified (enforced in public.ts), always with the publisher's exact credit line. Without that
 * permission the reference stands with the approved notice; with no verse, the approved "will be
 * published soon" line. Never invented Scripture.
 */
export function TodaysVerse({ verse, locale, picture, both = false, heading = true }: { verse: PublicVerse | null; locale: Locale; picture: string; both?: boolean; /** Off where the page title already says it. */ heading?: boolean }) {
  const pick = (l: Locale) => verse?.translations.find((x) => x.locale === l && x.text);
  const main = pick(locale) ?? (both ? pick(otherLocale(locale)) : undefined);
  // Published, but the publisher's permission is not recorded: the reference and the approved notice.
  const pending = main ? undefined : verse?.translations.find((x) => x.locale === locale && x.reference);
  const second = both && main ? pick(otherLocale(main.locale)) : undefined;
  const shown = [main, second].filter((x) => x !== undefined);
  const credits = [...new Set(shown.map((x) => x.creditLine).filter(Boolean))];
  const quote = (x: NonNullable<typeof main>, small?: boolean): ReactNode => (
    <figure className={styles.verse} key={x.translationId}>
      <blockquote lang={x.locale} className={small ? styles.second : undefined}><p>{x.text}</p></blockquote>
      <figcaption lang={x.locale}>{x.reference} <span aria-hidden="true">·</span> <span lang="en">{shortName[x.locale]}</span></figcaption>
    </figure>
  );
  return (
    <div className={styles.wrap} data-verse={main ? "shown" : "none"}>
      {heading ? <Heading level={2} styleAs="h3" className={styles.heading} id="verse-title">{t("verse.today", locale)}</Heading> : null}
      {main ? quote(main) : pending ? (
        <figure className={styles.verse}>
          <blockquote className={styles.second}><p>{t("verse.placeholderText", locale)}</p></blockquote>
          <figcaption>{pending.reference}</figcaption>
        </figure>
      ) : (
        <figure className={styles.verse}><p className={styles.fallback}>{t("verse.fallback", locale)}</p></figure>
      )}
      {second ? quote(second, true) : null}
      {main ? (
        <div className={styles.actions}>
          <ShareButton variant="primary" path={href(locale, "verse")} title={`${t("verse.today", locale)}: ${main.reference}`} label={t("verse.share", locale)} copiedLabel={t("share.copied", locale)} />
          {main.downloadsAllowed ? (
            <VersePicture
              label={t("verse.downloadPicture", locale)} lang={main.locale} text={main.text!} reference={`${main.reference} · ${shortName[main.locale]}`}
              credit={main.creditLine} church={churchName[main.locale]} background={picture} fileName={`nltag-verse-${verse!.dateKey}.png`}
            />
          ) : null}
        </div>
      ) : null}
      {credits.map((c) => <Text key={c} variant="caption" tone="secondary" lang="en" className={styles.credit}>{c}</Text>)}
    </div>
  );
}
