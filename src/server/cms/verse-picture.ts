import "server-only";
// The picture behind today's verse on the homepage (owner decision, 23 Dec 2026). One file that
// each upload replaces; without one the site shows the bundled artwork. Church Admin only.
import { log } from "../security/log";
import { audit } from "../services/audit";
import { getDb } from "../db/client";
import { readSlotFile, removeSlotFile, slotVersion, writeSlotFile } from "../storage/media-store";
import { invalidatePublicContent } from "./cache";
import { authorize, CmsError, MEDIA_MAX_BYTES, sniffImage, type Ctx } from "./service";

export const DEFAULT_VERSE_PICTURE = "/images/calming-the-storm_1600.webp";

export async function versePictureUrl(): Promise<string> {
  try {
    const v = await slotVersion("verse-picture");
    return v ? `/verse-picture?v=${v}` : DEFAULT_VERSE_PICTURE;
  } catch (error) {
    log("warn", "verse_picture.unavailable", { error });
    return DEFAULT_VERSE_PICTURE;
  }
}

export const readVersePicture = () => readSlotFile("verse-picture");

const invalid = (message: string) => new CmsError("INVALID", message, { file: message });

/** Re-encodes to WebP (at most 1600px wide, no camera metadata) and replaces the current picture. */
export async function setVersePicture(ctx: Ctx, bytes: Uint8Array) {
  await authorize(ctx, "content.publish");
  if (!bytes.length) throw invalid("Choose an image to upload.");
  if (bytes.length > MEDIA_MAX_BYTES) throw invalid("Images must be 2 MB or smaller.");
  if (!sniffImage(bytes)) throw invalid("Only JPEG, PNG or WebP images can be uploaded.");
  try {
    const sharp = (await import("sharp")).default;
    const out = await sharp(bytes, { failOn: "error" }).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    await writeSlotFile("verse-picture", out);
  } catch (error) {
    log("error", "verse_picture.write_failed", { error });
    throw new CmsError("UNAVAILABLE", "The picture could not be saved. Please try again later.", { file: "The picture could not be saved." });
  }
  await audit({ actorUserId: ctx.actor.userId, action: "media.upload", entity: "media", entityId: "verse-picture", ip: ctx.ip }, { db: getDb() });
  invalidatePublicContent();
}

export async function resetVersePicture(ctx: Ctx) {
  await authorize(ctx, "content.publish");
  await removeSlotFile("verse-picture");
  await audit({ actorUserId: ctx.actor.userId, action: "media.delete", entity: "media", entityId: "verse-picture", ip: ctx.ip }, { db: getDb() });
  invalidatePublicContent();
}
