import type { Metadata } from "next";
import { Container } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { loadArticles } from "@/server/cms/public-site";
import { Block, CardGrid, CenteredNote, PageBand } from "../_components/bands";
import { ArticleCard } from "../_components/cards";
import { JoinBand } from "../_components/parts";
import { PublicShell } from "../_components/PublicShell";
import { pageMetadata, routeLabel } from "../_components/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "articles", { description: t("articles.lead", locale) });
}

/** Articles: published CMS articles, or the approved church history until the first is published. */
export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  const items = await loadArticles(locale);
  const label = routeLabel(locale, "articles");
  return (
    <PublicShell locale={locale} route="articles">
      <PageBand title={label} lead={t("articles.lead", locale)} />
      <Block tight label={label}>
        <Container>
          {items.length ? (
            <CardGrid label={label}>{items.map((x, i) => <li key={x.id}><ArticleCard item={x} locale={locale} index={i % 3} /></li>)}</CardGrid>
          ) : (
            <CenteredNote state="empty" title={t("articles.empty", locale)} />
          )}
        </Container>
      </Block>
      <JoinBand locale={locale} />
    </PublicShell>
  );
}
