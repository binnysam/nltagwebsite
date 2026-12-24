import type { Metadata } from "next";
import { ButtonLink } from "@/design-system/components";
import { Container, Heading } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { loadPage, RESERVED_PAGE_SLUGS } from "@/server/cms/public-site";
import { membershipMode } from "@/server/membership/mode";
import { Block, ClosingBand, FigureBand, PageBand } from "../_components/bands";
import { PublicShell } from "../_components/PublicShell";
import { Empty, PageBody } from "../_components/sections";
import { href, pageMetadata, routeLabel } from "../_components/site";
import styles from "./about.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const page = await loadPage(RESERVED_PAGE_SLUGS.about, locale);
  return pageMetadata(locale, "about", { title: page?.seoTitle || page?.title || undefined, description: page?.seoDescription || page?.summary });
}

/** "## Heading" + paragraph pairs of the approved launch text (vision, mission), word for word. */
const statements = (md: string) => [...md.matchAll(/^## (.+)\n\n(.+)$/gm)].map((m) => ({ title: m[1]!, text: m[2]! }));

/**
 * About. With the church-approved launch text (src/content/launch-content.ts) the page is laid out
 * as facts, founder, vision and mission. Once the church publishes its own CMS page "about", that
 * page's title, summary and text are shown instead, exactly as written.
 */
export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const page = await loadPage(RESERVED_PAGE_SLUGS.about, locale);
  const launch = page?.id.startsWith("launch-") ? page : null;
  const open = membershipMode() === "public";
  return (
    <PublicShell locale={locale} route="about">
      <PageBand title={page?.title || routeLabel(locale, "about")} lead={page?.summary || undefined} />
      {launch ? (
        <>
          <Block tight label={launch.title}>
            <Container>
              <dl className={styles.facts}>
                <div><dt>{L("about.fact.began.label")}</dt><dd>{L("about.fact.began.value")}</dd></div>
                <div><dt>{L("about.fact.camp.label")}</dt><dd>{L("about.fact.camp.value")}</dd></div>
                <div><dt>{L("about.fact.neck.label")}</dt><dd>NECK</dd></div>
              </dl>
            </Container>
          </Block>
          <div className={styles.founder}>
            <FigureBand
              id="founder" level={2} tone="strong" figure="sister" alt="" eyebrow={L("about.founder.eyebrow")} title={L("about.founder.title")} lead={L("about.founder.lead")}
              actions={<ButtonLink href={`${href(locale, "testimonies")}#living-testimony`} variant="inverse" large>{L("about.founder.action")}</ButtonLink>}
            />
          </div>
          {statements(launch.bodyMd).map((s) => (
            <Block key={s.title} label={s.title}>
              <Container>
                <div className={styles.statement}>
                  <Heading level={2} styleAs="h3" data-reveal="">{s.title}</Heading>
                  <p data-reveal="">{s.text}</p>
                </div>
              </Container>
            </Block>
          ))}
        </>
      ) : (
        <Block tight label={page?.title || routeLabel(locale, "about")}>
          <Container className={styles.prose}>{page?.bodyMd ? <PageBody item={page} /> : page ? null : <Empty locale={locale} />}</Container>
        </Block>
      )}
      <ClosingBand
        id="join" title={L("about.join.title")} lead={open ? L("about.join.lead") : L("about.join.leadShort")}
        actions={
          <>
            <ButtonLink href={href(locale, "worshipTimes")} large>{routeLabel(locale, "worshipTimes")}</ButtonLink>
            {open ? <ButtonLink href={href(locale, "membership")} variant="secondary" large>{routeLabel(locale, "membership")}</ButtonLink> : null}
          </>
        }
      />
    </PublicShell>
  );
}
