import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, IconButton, TextField } from "@/design-system/components";
import { Container, Icon } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { listDescription } from "@/content/seo";
import { filterSermons, listQuery, paginate, readSermonFilter, SERMONS_PAGE_SIZE, speakersOf } from "@/lib/listing";
import { loadSermons } from "@/server/cms/public-site";
import { Block, CardGrid, CenteredNote, PageBand } from "../_components/bands";
import { SermonCard } from "../_components/cards";
import { Pagination } from "../_components/Pagination";
import { PublicShell } from "../_components/PublicShell";
import { href, pageMetadata, routeLabel } from "../_components/site";
import styles from "../public.module.css";

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "sermons", { description: listDescription(locale, "sermons") });
}

/**
 * Sermons: published sermon records (or the church's own YouTube messages until the first one is
 * published), newest first. Search (title in both languages, summary, text, speaker, Bible
 * reference) is a plain GET form and the speakers are plain links, so both work without JavaScript
 * and every result page has its own address. Video is linked, never re-hosted.
 */
export default async function SermonsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const L = (k: Parameters<typeof t>[0]) => t(k, locale);
  const sp = await searchParams;
  const all = await loadSermons(locale);
  const filter = readSermonFilter(sp);
  const speakers = speakersOf(all, locale);
  const { items, page, totalPages } = paginate(filterSermons(all, filter, locale), sp.page, SERMONS_PAGE_SIZE);
  const filtered = Boolean(filter.q || filter.speaker);
  const base = href(locale, "sermons");
  return (
    <PublicShell locale={locale} route="sermons">
      <PageBand title={routeLabel(locale, "sermons")} lead={L("sermons.lead")} />
      <Block tight label={routeLabel(locale, "sermons")}>
        <Container>
          <div className={styles.finder}>
            <form method="get" action={base} role="search" aria-label={L("sermon.search")} className={styles.search}>
              <TextField id="sermon-q" name="q" type="search" label={L("sermon.search")} labelHidden placeholder={L("sermon.search")} defaultValue={filter.q} maxLength={100} className={styles.searchField} />
              {filter.speaker ? <input type="hidden" name="speaker" value={filter.speaker} /> : null}
              <IconButton type="submit" variant="secondary" label={L("filter.submit")} icon={<Icon name="search" />} className={styles.searchButton} />
              {filtered ? <ButtonLink href={base} variant="tertiary">{L("filter.clear")}</ButtonLink> : null}
            </form>
            {speakers.length > 1 || (speakers.length === 1 && all.some((s) => !s.speaker)) ? (
              <nav aria-label={L("sermon.speaker")}>
                <ul className={styles.chips} role="list">
                  {["", ...speakers].map((s) => (
                    <li key={s || "all"}>
                      <Link href={`${base}${listQuery({ q: filter.q, speaker: s })}`} className={styles.chip} aria-current={filter.speaker === s ? "true" : undefined} aria-label={s ? undefined : L("filter.allSpeakers")}>
                        {s || L("sermons.all")}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </div>
          {items.length ? (
            <CardGrid label={routeLabel(locale, "sermons")}>{items.map((s, i) => <li key={s.id}><SermonCard item={s} locale={locale} index={i % 3} /></li>)}</CardGrid>
          ) : (
            <CenteredNote
              state="empty" title={L("sermons.none.title")} body={filter.q ? L("sermons.none.body").replace("{q}", filter.q) : L("filter.noResults")}
              actions={<ButtonLink href={base} variant="secondary" large>{L("sermons.showAll")}</ButtonLink>}
            />
          )}
          <Pagination locale={locale} page={page} totalPages={totalPages} hrefFor={(p) => `${base}${listQuery(filter, p)}`} />
        </Container>
      </Block>
    </PublicShell>
  );
}
