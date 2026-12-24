import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink } from "@/design-system/components";
import { Container } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { listPublicGallery } from "@/server/gallery/service";
import { connection } from "next/server";
import { formsOpenTo } from "@/server/forms/mode";
import { formsViewer } from "@/server/forms/viewer";
import { PublicShell } from "../_components/PublicShell";
import { Block, CenteredNote, PageBand } from "../_components/bands";
import { channelUrl } from "@/content/channel-content";
import { Pagination } from "../_components/Pagination";
import { href, pageMetadata, routeLabel } from "../_components/site";
import styles from "./gallery.module.css";

type Props = { params: Promise<{ locale: Locale }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "gallery", { description: t("gallery.lead", locale) });
}

/**
 * Public gallery: published photos with recorded permission only, as resized metadata-free copies
 * (src/server/gallery). Captions are the image descriptions. Static grid; no animation.
 */
export default async function GalleryPage({ params, searchParams }: Props) {
  const { locale } = await params;
  await connection();
  // Forms off, or staff-only mode and the viewer is not signed-in staff → 404 (src/server/forms/mode.ts).
  const viewer = await formsViewer();
  if (!formsOpenTo(viewer)) notFound();
  const sp = await searchParams;
  const page = Number(Array.isArray(sp.page) ? sp.page[0] : sp.page) || 1;
  const data = await listPublicGallery(locale, page, viewer);
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));
  if (page > pages) notFound();
  return (
    <PublicShell locale={locale} route="gallery">
      <PageBand title={routeLabel(locale, "gallery")} lead={t("gallery.lead", locale)} />
      <Block tight label={routeLabel(locale, "gallery")}>
        <Container>
          {data.photos.length === 0 ? (
            <CenteredNote
              state="empty" title={t("gallery.empty", locale)} body={t("gallery.youtube", locale)}
              actions={<ButtonLink href={channelUrl} rel="noopener noreferrer" variant="secondary" large>{t("music.channel", locale)}</ButtonLink>}
            />
          ) : (
            <ul className={styles.grid}>
              {data.photos.map((p) => (
                <li key={p.id} className={styles.item}>
                  <figure className={styles.figure}>
                    <a href={`/gallery-image/${p.id}/1600`} className={styles.link}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- our own resized copies; srcset below */}
                      <img
                        src={`/gallery-image/${p.id}/${p.widths.includes(960) ? 960 : p.widths[0]}`}
                        srcSet={p.widths.map((w) => `/gallery-image/${p.id}/${w} ${w}w`).join(", ")}
                        sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" // token-audit-ignore: the HTML sizes attribute needs literal media queries; they match the grid breakpoints in gallery.module.css
                        alt={p.caption}
                        width={p.width}
                        height={p.height}
                        loading="lazy"
                        decoding="async"
                        className={styles.image}
                      />
                    </a>
                    {p.caption ? <figcaption className={styles.caption}>{p.caption}</figcaption> : null}
                  </figure>
                </li>
              ))}
            </ul>
          )}
          <Pagination locale={locale} page={page} totalPages={pages} hrefFor={(n) => (n === 1 ? href(locale, "gallery") : `${href(locale, "gallery")}?page=${n}`)} />
        </Container>
      </Block>
    </PublicShell>
  );
}
