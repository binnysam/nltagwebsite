import "server-only";
import { and, eq, isNull } from "drizzle-orm";
import { getDb } from "../db/client";
import { mediaAsset } from "../db/schema";
import { readMediaFile, VARIANT_WIDTHS } from "../storage/media-store";
import { isPublicPicture } from "./public";

/** Resized copies made since the server started, newest kept. The key names one unchanging original. */
const made = new Map<string, Buffer>();
const KEEP = 60;

/**
 * Card picture of published content as WebP, at most `width` pixels wide and without metadata, or
 * null when the picture is not on a public page, is deleted, or its file is missing.
 */
export async function publicContentPicture(assetId: string, width: number): Promise<Buffer | null> {
  if (!(VARIANT_WIDTHS as readonly number[]).includes(width)) return null;
  // Asked on every request, before the kept copy: unpublishing must take effect.
  if (!(await isPublicPicture(assetId))) return null;
  const [asset] = await getDb().select({ key: mediaAsset.storageKey, sha256: mediaAsset.sha256 }).from(mediaAsset).where(and(eq(mediaAsset.id, assetId), isNull(mediaAsset.deletedAt)));
  if (!asset) return null;
  const name = `${asset.sha256}/${width}`;
  const kept = made.get(name);
  if (kept) return kept;
  const original = await readMediaFile(asset.key, asset.sha256);
  if (!original) return null;
  const sharp = (await import("sharp")).default;
  const bytes = await sharp(original, { failOn: "error" }).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  made.set(name, bytes);
  if (made.size > KEEP) made.delete(made.keys().next().value!);
  return bytes;
}
