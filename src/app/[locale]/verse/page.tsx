import type { Metadata } from "next";
import { Container, Heading } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { formatDateKey, formatKuwaitDate } from "@/lib/date";
import { loadVersePage } from "@/server/cms/public-site";
import { versePictureUrl } from "@/server/cms/verse-picture";
import { Block, PageBand } from "../_components/bands";
import { PublicShell } from "../_components/PublicShell";
import { pageMetadata } from "../_components/site";
import { TodaysVerse } from "../_components/Verse";
import styles from "../_components/parts.module.css";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "verse");
}

/** Today's verse in both languages (only permitted translations), and the last chosen references. */
export default async function VersePage({ params }: Props) {
  const { locale } = await params;
  const picture = await versePictureUrl();
  const { now, verse, earlier } = await loadVersePage(locale);
  return (
    <PublicShell locale={locale} route="verse">
      <PageBand title={t("verse.today", locale)} lead={<time>{formatKuwaitDate(now, locale)}</time>} />
      <Block tight label={t("verse.today", locale)}>
        <Container><TodaysVerse verse={verse} locale={locale} picture={picture} both heading={false} /></Container>
      </Block>
      {earlier.length ? (
        <Block id="earlier">
          <Container>
            <div className={styles.earlier}>
              <Heading level={2} styleAs="h3" id="earlier-title">{t("verse.earlier", locale)}</Heading>
              <ul role="list">
                {earlier.map((v) => <li key={v.dateKey}><span>{v.reference}</span><time dateTime={v.dateKey}>{formatDateKey(v.dateKey, locale)}</time></li>)}
              </ul>
            </div>
          </Container>
        </Block>
      ) : null}
    </PublicShell>
  );
}
