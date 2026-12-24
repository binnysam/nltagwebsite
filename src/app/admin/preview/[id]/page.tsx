import Link from "next/link";
import { notFound } from "next/navigation";
import { ButtonLink, Notice } from "@/design-system/components";
import { Heading, Surface, Text } from "@/design-system/primitives";
import { ArticleView } from "@/app/[locale]/_components/ArticleView";
import { paintingFor } from "@/content/paintings";
import { Markdown } from "@/lib/markdown";
import { moduleByType } from "@/server/cms/registry";
import { CmsError, getItemForEdit, type EditableItem } from "@/server/cms/service";
import { requireStaffPage } from "../../_lib/staff";
import { AdminShell } from "../../_components/AdminShell";
import { PageHead, StatusTag, when } from "../../_components/parts";
import styles from "../../admin.module.css";

export const metadata = { title: "Preview" };

/**
 * Protected preview: staff only (anonymous visitors get the sign-in page or 404), never cached or
 * indexed. Shows drafts exactly as text will render: Markdown through the same safe renderer.
 */
export default async function PreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string | string[] }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const ctx = await requireStaffPage();
  const item = await getItemForEdit(ctx, id).catch((e) => {
    if (e instanceof CmsError) notFound();
    throw e;
  });
  if (item.deletedAt) notFound();
  const mod = moduleByType(item.type);
  const asked = (await searchParams).lang;
  const lang: "en" | "ta" = asked === "ta" || asked === "en" ? asked : item.translations.en.title || !item.translations.ta.title ? "en" : "ta";
  if (item.type === "ARTICLE") return <ArticlePreview item={item} lang={lang} />;
  const ev = item.type === "EVENT" ? (item.detail as { startsAt?: Date; locationKind?: string; locationText?: string }) : null;

  const t = item.translations[lang];

  return (
    <AdminShell ctx={ctx}>
      <PageHead title="Preview" back={{ href: `/admin/${mod.segment}/${item.id}`, label: "Back to editing" }} />
      <div className={styles.previewBanner}>
        <Notice tone="info" title="Preview — not public">
          <p>Only signed-in staff can see this page.</p>
        </Notice>
      </div>
      <div className={styles.statusLine}>
        <StatusTag item={item} />
        {ev?.startsAt ? <span className={styles.meta}>Starts {when(ev.startsAt)}</span> : null}
        {ev?.locationKind ? <span className={styles.meta}>{ev.locationKind === "OTHER" ? ev.locationText : ev.locationKind === "NECK" ? "NECK" : ev.locationKind === "MEMBERS_HOMES" ? "Church members' homes" : "Place to be announced"}</span> : null}
      </div>
      <nav aria-label="Preview" className={`${styles.workflow} ${styles.previewLang}`}><LanguagePills id={item.id} lang={lang} /></nav>
      <Surface padding={6}>
        <article className={styles.prose} lang={t.title ? lang : undefined}>
          {t.title ? (
            <>
              <Heading level={2} styleAs="h1">{t.title}</Heading>
              {t.summary ? <Text variant="body-l" tone="strong-secondary">{t.summary}</Text> : null}
              {t.bodyMd ? <Markdown source={t.bodyMd} className={styles.prose} pictureSrc={staffSrc} /> : null}
            </>
          ) : (
            <Text tone="secondary">No {lang === "ta" ? "Tamil" : "English"} version yet. This language will not be shown on the website.</Text>
          )}
        </article>
      </Surface>
    </AdminShell>
  );
}

/** English or Tamil, one at a time, as in the editor. */
function LanguagePills({ id, lang }: { id: string; lang: "en" | "ta" }) {
  return (
    <>
      <Link href={`/admin/preview/${id}?lang=en`} className={styles.pill} aria-current={lang === "en" ? "page" : undefined}>English</Link>
      <Link href={`/admin/preview/${id}?lang=ta`} className={styles.pill} aria-current={lang === "ta" ? "page" : undefined} lang="ta">தமிழ்</Link>
    </>
  );
}

/** An article exactly as readers will see it, under a bar that says it is a preview. */
function ArticlePreview({ item, lang }: { item: EditableItem; lang: "en" | "ta" }) {
  const t = item.translations[lang];
  const d = item.detail as { topicTa: string; topicEn: string; writer: string; coverAltTa: string; coverAltEn: string; coverAssetId: string | null } | null;
  const edit = `/admin/articles/${item.id}`;
  const visible = item.status === "PUBLISHED";
  return (
    <>
      <a href="#main" className="ds-skip-link">Skip to content</a>
      <header className={styles.previewBar}>
        <div className={styles.statusLine}>
          <StatusTag item={item} />
          <p>{visible ? "This is a preview of the published article." : "This is a preview. Visitors cannot see it yet."}</p>
        </div>
        <nav aria-label="Preview" className={styles.workflow}>
          <LanguagePills id={item.id} lang={lang} />
          <ButtonLink href={edit}>Back to editing</ButtonLink>
        </nav>
      </header>
      <main id="main" lang={t.title ? lang : undefined} className={styles.previewPage}>
        {t.title ? (
          <ArticleView
            locale={lang} back={{ href: edit, label: lang === "ta" ? "கட்டுரைகள்" : "Articles" }} topic={d ? (lang === "ta" ? d.topicTa || d.topicEn : d.topicEn || d.topicTa) : ""}
            title={t.title} summary={t.summary} byline={d?.writer} body={t.bodyMd} pictureSrc={staffSrc}
            picture={d?.coverAssetId ? { kind: "upload", assetId: d.coverAssetId, alt: lang === "ta" ? d.coverAltTa : d.coverAltEn, staff: true } : paintingFor(item.id)}
          />
        ) : (
          <div className={styles.previewNone}>
            <Heading level={1}>No {lang === "ta" ? "Tamil" : "English"} version yet</Heading>
            <Text>Add a title in this language. Until then the website does not show it.</Text>
          </div>
        )}
      </main>
    </>
  );
}

const staffSrc = (id: string) => `/admin/media/${id}`;
