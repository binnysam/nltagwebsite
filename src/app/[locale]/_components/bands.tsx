import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import { ColorBand, Cutout, order, type BandTone, type CutoutName } from "@/design-system/components";
import { Container, Heading, Icon, Text } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { cx } from "@/lib/cx";
import styles from "./bands.module.css";

/**
 * Page compositions of the minimal redesign (24 Dec 2026): flat bands with a painted figure that
 * steps over the edge, quiet white sections, and a pale closing band. Server components; movement
 * comes only from data attributes read by PageMotion.
 */

type Lang = "ta" | "en";

export function Eyebrow({ children, onBand }: { children: ReactNode; onBand?: boolean }) {
  return <p className={cx(styles.eyebrow, onBand && styles.soft)} data-reveal="" style={order(0)}>{children}</p>;
}

/** Title, lead and actions of a section. `center` for quiet white sections and closing bands. */
export function Words({ id, eyebrow, title, lang, lead, actions, center, level = 2, size = "title", tone }: {
  id?: string; eyebrow?: string; title: ReactNode; lang?: Lang; lead?: ReactNode; actions?: ReactNode; center?: boolean; level?: 1 | 2;
  size?: "title" | "display-l" | "display-xl"; tone?: "band";
}) {
  const inherit = tone === "band" ? "inherit" : undefined;
  return (
    <div className={cx(styles.words, center && styles.center)}>
      {eyebrow ? <Eyebrow onBand={tone === "band"}>{eyebrow}</Eyebrow> : null}
      <Heading level={level} styleAs={size} id={id} lang={lang} tone={inherit} data-reveal="" style={order(1)}>{title}</Heading>
      {lead ? <Text variant="body-l" tone={tone === "band" ? "inherit" : "secondary"} className={styles.lead} data-reveal="" style={order(2)}>{lead}</Text> : null}
      {actions ? <div className={styles.actions} data-reveal="" style={order(3)}>{actions}</div> : null}
    </div>
  );
}

/** Top of a page: centred title and lead on a flat band. The page's one h1. */
export function PageBand({ title, lang, lead, eyebrow, actions, tone = "taupe", tall }: { title: ReactNode; lang?: Lang; lead?: ReactNode; eyebrow?: string; actions?: ReactNode; tone?: BandTone; tall?: boolean }) {
  return (
    <ColorBand as="div" tone={tone} className={cx(styles.pageBand, tall && styles.pageBandTall)} data-page-band="">
      <Container>
        <Words level={1} size={tall ? "display-xl" : "display-l"} title={title} lang={lang} lead={lead} eyebrow={eyebrow} actions={actions} center tone="band" />
      </Container>
    </ColorBand>
  );
}

/** Band with words on the left and a painted figure on the right that stands over its edge. */
export function FigureBand({ id, figure, alt, tone = "taupe", level = 1, eyebrow, title, lead, actions, priority }: {
  id?: string; figure: CutoutName; alt: string; tone?: BandTone; level?: 1 | 2; eyebrow?: string; title: ReactNode; lead?: ReactNode; actions?: ReactNode; priority?: boolean;
}) {
  const portrait = figure === "sister";
  const head = id ? `${id}-title` : undefined;
  return (
    <ColorBand as={level === 1 ? "div" : "section"} tone={tone} id={id} aria-labelledby={level === 1 ? undefined : head} className={cx(styles.figureBand, portrait ? styles.portrait : styles.standing)} data-parallax-area="">
      <Container className={styles.figureInner}>
        <Words id={head} level={level} size={level === 1 ? "display-xl" : "title"} eyebrow={eyebrow} title={title} lead={lead} actions={actions} tone="band" />
        <div className={styles.figure} data-parallax={portrait ? "rise" : undefined}>
          <Cutout name={figure} alt={alt} priority={priority} />
        </div>
      </Container>
    </ColorBand>
  );
}

/** Quiet white section with the shared distance above it. */
export function Block({ id, label, tight, className, children }: { id?: string; label?: string; tight?: boolean; className?: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={id && !label ? `${id}-title` : undefined} aria-label={label} className={cx(styles.block, tight && styles.tight, className)}>
      {children}
    </section>
  );
}

/** Three, two or one cards beside each other. */
export function CardGrid({ label, pairs, children }: { label: string; /** Two beside each other, centred (four cards). */ pairs?: boolean; children: ReactNode }) {
  return <ul className={cx(styles.grid, pairs && styles.pairs)} role="list" aria-label={label}>{children}</ul>;
}

/** Pale band that closes a page with one invitation. */
export function ClosingBand({ id, title, lead, actions, large, children }: { id: string; title: string; lead?: ReactNode; actions?: ReactNode; large?: boolean; children?: ReactNode }) {
  return (
    <ColorBand tone="subtle" id={id} aria-labelledby={`${id}-title`} className={styles.closing}>
      <Container>
        <Words id={`${id}-title`} title={title} lead={lead} actions={actions} center size={large ? "display-xl" : "title"} />
        {children}
      </Container>
    </ColorBand>
  );
}

/** Centred message for an empty list or a finished step. */
export function CenteredNote({ title, body, actions, level = 2, state }: { title: string; body?: ReactNode; actions?: ReactNode; level?: 1 | 2; state?: "empty" }) {
  return (
    <div className={styles.note} data-empty-state={state ? "" : undefined}>
      <Heading level={level} styleAs="title">{title}</Heading>
      {body ? <Text variant="body-l" tone="secondary">{body}</Text> : null}
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  );
}

/**
 * Top of a detail page: back link, title, short facts on a dark band, and the picture or video
 * that stands half on the band and half on the page.
 */
export function StageBand({ locale, back, eyebrow, title, subtitle, meta, metaData, tone = "strong", children }: {
  locale: Locale; back: { href: string; label: string }; eyebrow?: string; title: { text: string; lang: Lang }; subtitle?: { text: string; lang: Lang };
  meta?: string; metaData?: Record<`data-${string}`, string>; tone?: BandTone; children?: ReactNode;
}) {
  return (
    <>
      <ColorBand as="div" tone={tone} className={cx(styles.stage, !children && styles.stageBare)}>
        <Container>
          <Link href={back.href} className={styles.back} aria-label={t("cta.back", locale).replace("{page}", back.label)}><Icon name="arrow-left" /><span>{back.label}</span></Link>
          <div className={cx(styles.words, styles.center, styles.stageWords)}>
            {eyebrow ? <p className={cx(styles.eyebrow, styles.soft)}>{eyebrow}</p> : null}
            <Heading level={1} styleAs="display-l" tone="inherit" lang={title.lang}>{title.text}</Heading>
            {subtitle?.text ? <Text variant="body-l" tone="inherit" lang={subtitle.lang}>{subtitle.text}</Text> : null}
            {meta ? <Text variant="small" tone="inherit" className={styles.soft} {...metaData}>{meta}</Text> : null}
          </div>
        </Container>
      </ColorBand>
      {children ? <Container className={styles.stageMediaWrap}><div className={styles.stageMedia}>{children}</div></Container> : null}
    </>
  );
}

/** Rows that open something, on a band: name in both languages and an arrow. */
export function LinkRows({ label, items }: { label: string; items: { href: string; name: string; other?: { text: string; lang: Lang } }[] }) {
  return (
    <ul className={styles.rows} role="list" aria-label={label}>
      {items.map((x, i) => (
        <li key={x.href} data-reveal="" style={order(Math.min(i, 3)) as CSSProperties}>
          <Link href={x.href} className={styles.rowLink}>
            <span className={styles.rowText}>
              <span className={styles.rowName}>{x.name}</span>
              {x.other?.text ? <span className={styles.rowOther} lang={x.other.lang}>{x.other.text}</span> : null}
            </span>
            <Icon name="arrow-right" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
