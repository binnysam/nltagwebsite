import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { t, type Locale } from "@/content/ui-strings";
import { formatKuwaitDate } from "@/lib/date";
import { loadArticle, loadArticles } from "@/server/cms/public-site";
import { ArticleView } from "../../_components/ArticleView";
import { CardGrid } from "../../_components/bands";
import { ArticleCard } from "../../_components/cards";
import { JoinBand } from "../../_components/parts";
import { PublicShell } from "../../_components/PublicShell";
import { PublicSection, ViewAll } from "../../_components/sections";
import { ShareButton } from "../../_components/ShareButton.client";
import { detailHref, href, itemKey, pageMetadata, routeLabel } from "../../_components/site";

/** Article keys are open-ended (CMS slugs and ids). */
export const dynamicParams = true;

type Props = { params: Promise<{ locale: Locale; key: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, key } = await params;
  const a = await loadArticle(locale, key);
  if (!a) return { robots: { index: false, follow: false } };
  return pageMetadata(locale, "articles", { title: a.seoTitle || a.title, description: a.seoDescription || a.summary, path: `/articles/${itemKey(a)}` });
}

/** One article: topic, title, summary, writer and date, cover, text, share, and what to read next. */
export default async function ArticlePage({ params }: Props) {
  const { locale, key } = await params;
  const a = await loadArticle(locale, key);
  if (!a) notFound();
  const next = (await loadArticles(locale)).filter((x) => x.id !== a.id).slice(0, 3);
  return (
    <PublicShell locale={locale} route="articles" currentPath={href(locale, "articles")}>
      <ArticleView
        locale={locale} back={{ href: href(locale, "articles"), label: routeLabel(locale, "articles") }} topic={a.topic} title={a.title} summary={a.summary}
        byline={[a.writer, a.publishedAt ? formatKuwaitDate(a.publishedAt, locale) : ""].filter(Boolean).join(" · ")} picture={a.picture} body={a.bodyMd}
      >
        <div><ShareButton path={detailHref(locale, "articles", a)} title={a.title} label={t("verse.share", locale)} copiedLabel={t("share.copied", locale)} /></div>
      </ArticleView>
      {next.length ? (
        <PublicSection id="next" title={t("articles.next", locale)} action={<ViewAll locale={locale} route="articles" />}>
          <CardGrid label={t("articles.next", locale)}>{next.map((x, i) => <li key={x.id}><ArticleCard item={x} locale={locale} index={i} /></li>)}</CardGrid>
        </PublicSection>
      ) : <JoinBand locale={locale} />}
    </PublicShell>
  );
}
