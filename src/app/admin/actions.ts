"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { publicFormsEnabled } from "@/server/forms/service";
import { membershipConfigured } from "@/server/membership/mode";
import { CONTENT_TYPES, STAFF_ROLES, TESTIMONY_PERMISSIONS, type ContentType, type StaffRole } from "@/server/db/schema";
import { moduleByType } from "@/server/cms/registry";
import { dateKeySchema, normalizeText, parseContentForm, reviewNoteSchema, translationPermissionSchema } from "@/server/cms/schemas";
import {
  createItem, deleteMedia, grantRoleByEmail, recordTestimonyPermission, revokeRoleFor, scheduleVerse, setTranslationPermission,
  transition, updateItem, uploadMedia,
} from "@/server/cms/service";
import { importVerses, publishDraftVerses } from "@/server/cms/verse-import";
import { resetVersePicture, setVersePicture } from "@/server/cms/verse-picture";
import type { ContentAction } from "@/server/cms/rules";
import { actionCtx, errorKey, errorState, type ActionState } from "./_lib/staff";

/**
 * Admin server actions. Next.js checks the Origin of every server action (CSRF). Each action
 * re-resolves the signed-in user from the session and lets the service enforce permissions;
 * nothing from the form (ids, roles, status) is trusted beyond being a lookup key.
 */

const SIGNED_OUT: Omit<ActionState, "seq"> = { ok: false, message: "Your session has ended. Sign in again." };
const isType = (v: unknown): v is ContentType => typeof v === "string" && (CONTENT_TYPES as readonly string[]).includes(v);
const str = (fd: FormData, k: string) => (typeof fd.get(k) === "string" ? String(fd.get(k)) : "");

export async function saveContentAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const type = fd.get("type");
  if (!isType(type)) return { ok: false, seq, message: "Unknown content type." };
  const parsed = parseContentForm(type, fd);
  if (!parsed.ok) {
    const n = Object.keys(parsed.errors).length;
    return { ok: false, seq, message: `${n} ${n === 1 ? "field needs" : "fields need"} attention. Nothing was saved.`, errors: parsed.errors };
  }
  // What to do after saving: stay, open the preview, or move the item on in the workflow.
  const intent = str(fd, "intent");
  let id = str(fd, "id");
  let done = id ? "" : "created";
  let version: number;
  try {
    if (!id) {
      ({ id, version } = await createItem(ctx, type, parsed.data));
    } else {
      ({ version } = await updateItem(ctx, id, Number(str(fd, "version")), parsed.data));
    }
  } catch (e) {
    return errorState(e, seq);
  }
  const item = `/admin/${moduleByType(type).segment}/${id}`;
  if (intent === "preview") redirect(`/admin/preview/${id}?lang=${str(fd, "lang") === "ta" ? "ta" : "en"}`);
  if (intent === "submit" || intent === "publish") {
    // The text is saved by now; if the next step is refused, the item page says why.
    let refused: string | null = null;
    try {
      await transition(ctx, id, intent);
      done = intent;
    } catch (e) {
      refused = errorKey(e);
    }
    if (refused) redirect(`${item}?error=${refused}`);
  }
  if (done && intent !== "leave") redirect(`${item}?done=${done}`);
  return { ok: true, seq, message: "Saved.", version, id };
}

export async function importVersesAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const file = fd.get("worksheet");
  if (!(file instanceof File) || !file.size || file.size > 200_000) {
    return { ok: false, seq, message: "Choose the worksheet file (up to 200 KB).", errors: { worksheet: "Choose the worksheet file (up to 200 KB)." } };
  }
  try {
    const { created, skipped } = await importVerses(ctx, await file.text());
    revalidatePath("/admin/verses");
    return { ok: true, seq, message: `${created} added as drafts, ${skipped} already there. Nothing was published.` };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function publishDraftVersesAction(prev: ActionState): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  try {
    const n = await publishDraftVerses(ctx);
    revalidatePath("/admin/verses");
    return { ok: true, seq, message: `${n} ${n === 1 ? "verse" : "verses"} published.` };
  } catch (e) {
    revalidatePath("/admin/verses");
    return errorState(e, seq);
  }
}

const WORKFLOW: readonly Exclude<ContentAction, "edit">[] = ["submit", "publish", "unpublish", "archive", "return_to_draft", "delete", "restore"];

export async function workflowAction(fd: FormData) {
  const ctx = await actionCtx();
  const id = str(fd, "id");
  const type = fd.get("type");
  const action = str(fd, "action") as Exclude<ContentAction, "edit">;
  if (!ctx || !isType(type) || !WORKFLOW.includes(action)) redirect("/admin");
  const segment = moduleByType(type).segment;
  const note = reviewNoteSchema.safeParse(str(fd, "note"));
  if (!note.success) redirect(`/admin/${segment}/${id}?error=invalid`);
  let target = `/admin/${segment}/${id}?done=${action === "return_to_draft" && note.data ? "sent_back" : action}`;
  try {
    await transition(ctx, id, action, note.data);
    if (action === "delete") target = `/admin/${segment}?done=deleted`;
  } catch (e) {
    target = `/admin/${segment}/${id}?error=${errorKey(e)}`;
  }
  redirect(target);
}

export async function testimonyPermissionAction(fd: FormData) {
  const ctx = await actionCtx();
  const id = str(fd, "id");
  const status = TESTIMONY_PERMISSIONS.find((s) => s === str(fd, "permission"));
  if (!ctx || !status) redirect("/admin");
  let target = `/admin/testimonies/${id}?done=permission`;
  try {
    await recordTestimonyPermission(ctx, id, status);
  } catch (e) {
    target = `/admin/testimonies/${id}?error=${errorKey(e)}`;
  }
  redirect(target);
}

export async function translationPermissionAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const parsed = translationPermissionSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, seq, message: parsed.error.issues[0]?.message ?? "Check the form." };
  try {
    await setTranslationPermission(ctx, parsed.data);
    return { ok: true, seq, message: parsed.data.verified ? "Permission recorded as verified." : "Saved. Verse text stays private." };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function scheduleVerseAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const date = dateKeySchema.safeParse(str(fd, "dateKey"));
  if (!date.success) return { ok: false, seq, message: "Choose a date.", errors: { dateKey: "Choose a date." } };
  try {
    await scheduleVerse(ctx, date.data, str(fd, "itemId") || null);
    return { ok: true, seq, message: str(fd, "itemId") ? `Verse scheduled for ${date.data}.` : `Schedule cleared for ${date.data}.` };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function uploadMediaAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const file = fd.get("file");
  if (!(file instanceof File) || file.size === 0) return { ok: false, seq, message: "Choose an image to upload.", errors: { file: "Choose an image to upload." } };
  const altEn = normalizeText(fd.get("altEn")).slice(0, 300);
  const altTa = normalizeText(fd.get("altTa")).slice(0, 300);
  if (/<[a-z!/?]/i.test(altEn + altTa)) return { ok: false, seq, message: "HTML is not allowed in descriptions." };
  if (!altEn && !altTa) return { ok: false, seq, message: "Describe the picture first." };
  if (fd.get("permission") !== "on") return { ok: false, seq, message: "Confirm that the church may use this picture." };
  try {
    const { id } = await uploadMedia(ctx, { bytes: new Uint8Array(await file.arrayBuffer()) }, { ta: altTa, en: altEn });
    return { ok: true, seq, message: "Picture added.", id };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function versePictureAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const file = fd.get("file");
  try {
    if (fd.get("intent") === "reset") {
      await resetVersePicture(ctx);
      return { ok: true, seq, message: "The default picture is back on the homepage." };
    }
    if (!(file instanceof File) || file.size === 0) return { ok: false, seq, message: "Choose an image to upload.", errors: { file: "Choose an image to upload." } };
    await setVersePicture(ctx, new Uint8Array(await file.arrayBuffer()));
    return { ok: true, seq, message: "The homepage picture is updated." };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function deleteMediaAction(fd: FormData) {
  const ctx = await actionCtx();
  if (!ctx) redirect("/admin");
  let target = "/admin/media?done=picture-deleted";
  try {
    await deleteMedia(ctx, str(fd, "id"));
  } catch (e) {
    target = `/admin/media?error=${errorKey(e)}`;
  }
  redirect(target);
}

const isRole = (v: string): v is StaffRole => (STAFF_ROLES as readonly string[]).includes(v);

export async function grantRoleAction(prev: ActionState, fd: FormData): Promise<ActionState> {
  const seq = prev.seq + 1;
  const ctx = await actionCtx();
  if (!ctx) return { ...SIGNED_OUT, seq };
  const email = normalizeText(fd.get("email"));
  const role = str(fd, "role");
  if (!email || !isRole(role)) return { ok: false, seq, message: "Enter the person's email and choose a role.", errors: { email: "Enter the email of a verified account." } };
  // The Prayer Team role exists in the database only once migration 0004 is applied (same switch).
  if (role === "PRAYER_TEAM" && !publicFormsEnabled()) return { ok: false, seq, message: "The Prayer Team role is not available yet." };
  if (role === "MEMBERSHIP_TEAM" && !membershipConfigured()) return { ok: false, seq, message: "The Membership Team role is not available yet." };
  try {
    await grantRoleByEmail(ctx, email, role);
    return { ok: true, seq, message: "Role granted." };
  } catch (e) {
    return errorState(e, seq);
  }
}

export async function revokeRoleAction(fd: FormData) {
  const ctx = await actionCtx();
  const role = str(fd, "role");
  if (!ctx || !isRole(role)) redirect("/admin");
  let target = "/admin/staff?done=revoked";
  try {
    await revokeRoleFor(ctx, str(fd, "userId"), role);
  } catch (e) {
    target = `/admin/staff?error=${errorKey(e)}`;
  }
  redirect(target);
}
