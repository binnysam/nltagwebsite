import { utcToKuwaitLocal } from "@/lib/date";
import type { ModuleDef } from "@/server/cms/registry";
import type { EditableItem, Ctx } from "@/server/cms/service";
import { listMedia } from "@/server/cms/service";
import type { LibraryPicture } from "../_components/pictures.client";
import type { FormModule, FormValues } from "../_components/ContentEditor.client";

const empty = { title: "", summary: "", bodyMd: "", seoTitle: "", seoDescription: "", state: "DRAFT" as const };

export function emptyValues(): FormValues {
  return { slug: "", visibility: "PUBLIC", featured: false, publishAt: "", expiresAt: "", ta: { ...empty }, en: { ...empty }, detail: { anonymous: true } };
}

/** Serialisable form values from a stored item (dates shown in Kuwait time). */
export function toFormValues(item: EditableItem): FormValues {
  const detail: Record<string, string | boolean> = {};
  for (const [k, v] of Object.entries(item.detail ?? {})) {
    if (v instanceof Date) detail[k] = utcToKuwaitLocal(v);
    else if (typeof v === "boolean") detail[k] = v;
    else detail[k] = v == null ? "" : String(v);
  }
  return {
    slug: item.slug, visibility: item.visibility, featured: item.featured,
    publishAt: utcToKuwaitLocal(item.publishAt), expiresAt: utcToKuwaitLocal(item.expiresAt),
    ta: item.translations.ta, en: item.translations.en, detail,
  };
}

export const formModule = (m: ModuleDef): FormModule => ({ type: m.type, segment: m.segment, label: m.label, singular: m.singular, slugAllowed: m.slugAllowed, slugRequired: m.slugRequired, supports: m.supports });

const KIND: Record<string, string> = { "image/jpeg": "JPEG", "image/png": "PNG", "image/webp": "WebP" };

/** A library picture as the staff screens show it. */
export const toPicture = (r: Awaited<ReturnType<typeof listMedia>>[number]): LibraryPicture => ({
  id: r.id, label: r.altEn || r.altTa || `Picture ${r.id.slice(0, 8)}`, altEn: r.altEn, altTa: r.altTa,
  about: `${KIND[r.mimeType] ?? "Picture"} · ${Math.max(1, Math.round(r.byteSize / 1024))} KB`,
});

/** Types whose form offers a picture from the library. */
export const usesPictures = (type: ModuleDef["type"]) => type === "SERMON" || type === "MINISTRY" || type === "SONG" || type === "ARTICLE";

export async function mediaChoices(ctx: Ctx) {
  const rows = await listMedia(ctx);
  return rows.map(toPicture);
}
