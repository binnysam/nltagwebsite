import type { ReactNode } from "react";
import { ButtonLink, CardPicture } from "@/design-system/components";
import { Container, Heading } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { churchMapLink } from "@/content/church";
import type { CardPicture as Picture } from "@/content/paintings";
import { ClosingBand } from "./bands";
import { joinLead } from "./sections";
import { href } from "./site";
import styles from "./parts.module.css";

/** "Join us this Friday" at the foot of a page. */
export function JoinBand({ locale }: { locale: Locale }) {
  return (
    <ClosingBand
      id="join" title={t("cta.joinFriday", locale)} lead={joinLead(locale)}
      actions={
        <>
          {churchMapLink ? <ButtonLink href={churchMapLink} rel="noopener noreferrer" large>{t("footer.directions", locale)}</ButtonLink> : null}
          <ButtonLink href={href(locale, "contact")} variant="secondary" large>{t("cta.contactUs", locale)}</ButtonLink>
        </>
      }
    />
  );
}

/** Reading column of a detail page: actions, then text. */
export function Reading({ label, actions, children }: { label: string; actions?: ReactNode; children?: ReactNode }) {
  return (
    <Container>
      <section aria-label={label} className={styles.reading}>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
        {children}
      </section>
    </Container>
  );
}

/** Large picture of an article, in the place a video takes on other pages. */
export function StagePicture({ picture }: { picture: Picture }) {
  return (
    <div className={styles.picture}>
      <CardPicture picture={picture} shape="wide" priority sizes="(min-width: 1064px) 1000px, 100vw" /* token-audit-ignore: the HTML sizes attribute needs literal values; they match --site-measure-media */ />
    </div>
  );
}

/** Heading and rows, e.g. the moments of a message. */
export function Chapters({ title, children }: { title: string; children: ReactNode }) {
  return <div className={styles.chapters}><Heading level={2}>{title}</Heading>{children}</div>;
}

/** "Play video" plays in the page's own frame; without JavaScript, or for other video sites, it opens the link. */
export function PlayLink({ url, video, locale }: { url: string; video: string | null; locale: Locale }) {
  return <ButtonLink href={url} rel="noopener noreferrer" large data-video-id={video ?? undefined}>{t(video ? "video.play" : "sermon.watch", locale)}</ButtonLink>;
}

/** Short facts in rows: label, then value. */
export function FactList({ items }: { items: { label: string; value: string }[] }) {
  if (!items.length) return null;
  return (
    <dl className={styles.facts}>
      {items.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}
    </dl>
  );
}
