import "server-only";
import { randomUUID } from "node:crypto";
import { and, asc, count, desc, eq, gt, inArray } from "drizzle-orm";
import { getDb } from "../db/client";
import { membershipApplication, membershipBirthday, type MembershipStatus } from "../db/schema";
import { sendApplicantConfirmation, sendStaffNotification } from "../email/send";
import { log } from "../security/log";
import { audit } from "../services/audit";
import { can, type Permission, type Principal } from "../policy/permissions";
import { AuthzError } from "../auth/session";
import { CmsError, type Ctx } from "../cms/service";
import { decryptText, encryptText } from "../forms/crypto";
import { checkDownloadToken, contentHash, DOWNLOAD_TTL_MS, DUPLICATE_WINDOW_MS } from "../forms/protection";
import { reserveWindow } from "../services/rate-limit";
import { gate, formAvailable, type SubmitResult } from "../forms/service";
import { withinCeilings } from "../forms/protection";
import { membershipConfigured } from "./mode";
import { renderApplicantConfirmation, renderMembershipNotification } from "./notify";
import { renderMembershipPdf } from "./pdf";
import { birthdaysOf, parseMembership, type MembershipInput } from "./validation";

/**
 * Membership application form (owner approval 21 Dec 2026). The only module that reads or writes
 * membership_application and membership_birthday (a unit test enforces this).
 *
 * Switch: NLTAG_MEMBERSHIP_FORM (mode.ts), separate from NLTAG_PUBLIC_FORMS. Needs migration 0005,
 * NLTAG_DATA_KEY and NLTAG_CHURCH_INBOX; otherwise the form says "not available yet" and the staff
 * screens return 404 (nothing is collected that nobody can read, nothing queries the tables).
 * Readers: Church Admin and Membership Team (two-factor mandatory for both). Delete: Church Admin.
 */
export const CONSENT_VERSION_MEMBERSHIP = "m-2026-12";
/** Declined applications are due for deletion after this long (owner decision 21 Dec 2026). */
export const DECLINED_RETENTION_MS = 365 * 24 * 3600_000;
export const MEMBERSHIP_PAGE_SIZE = 25;

const VISITOR: Principal = { kind: "visitor" };
export { formAvailable };

export function membershipFormAvailable(viewer: Principal, env: Record<string, string | undefined> = process.env): boolean {
  return formAvailable("membership", viewer, env);
}

// ── Public submission ──────────────────────────────────────────────────────────────────────────

const pending = new Set<Promise<unknown>>();
export async function flushMembershipMailForTests() {
  while (pending.size) await Promise.all([...pending]);
}

export async function submitMembership(locale: "ta" | "en", f: FormData, now = Date.now(), viewer: Principal = VISITOR): Promise<SubmitResult> {
  const early = await gate("membership", f, now, viewer);
  if (early) return early;
  const parsed = parseMembership(f, new Date(now));
  if (!parsed.ok) return { kind: "invalid", errors: parsed.errors as never };
  const d = parsed.data;
  const hash = contentHash("membership", [d.applicant.email, d.applicant.name, d.applicant.birth]);
  const [dup] = await getDb()
    .select({ n: count() })
    .from(membershipApplication)
    .where(and(eq(membershipApplication.contentHash, hash), gt(membershipApplication.createdAt, new Date(now - DUPLICATE_WINDOW_MS))));
  if (Number(dup?.n ?? 0) > 0) return { kind: "received" };
  if (!(await withinCeilings("membership", now))) {
    await audit({ action: "form.refused", outcome: "DENIED", entity: "membership", reason: "ceiling" });
    return { kind: "busy" };
  }
  const id = randomUUID();
  const createdAt = new Date(now);
  await getDb().transaction(async (tx) => {
    await tx.insert(membershipApplication).values({ id, createdAt, locale, dataEnc: encryptText(JSON.stringify(d)), consentVersion: CONSENT_VERSION_MEMBERSHIP, contentHash: hash });
    const days = birthdaysOf(d);
    if (days.length) await tx.insert(membershipBirthday).values(days.map((b) => ({ applicationId: id, kind: b.kind, position: b.position, birthMonth: b.month, birthDay: b.day })));
  });
  await audit({ action: "membership.received", entity: "membership", entityId: id });
  deliverInBackground(id, d, createdAt);
  return { kind: "received", receipt: id };
}

/** After the row is committed: PDF to the church mailbox, fixed-text confirmation to the applicant. A failed email never loses the application. */
function deliverInBackground(id: string, d: MembershipInput, createdAt: Date) {
  const inbox = (process.env.NLTAG_CHURCH_INBOX ?? "").trim();
  const p = (async () => {
    if (inbox) {
      const pdf = await renderMembershipPdf(d, { id, submittedAt: createdAt });
      const outcome = await sendStaffNotification("notify.membership", inbox, renderMembershipNotification(pdf, id.slice(0, 8)));
      if (outcome === "sent") await getDb().update(membershipApplication).set({ notifiedAt: new Date() }).where(eq(membershipApplication.id, id));
      else await audit({ action: "form.notify_failed", outcome: "FAILURE", entity: "membership", entityId: id, reason: outcome });
    }
    const confirmed = await sendApplicantConfirmation(d.applicant.email, renderApplicantConfirmation());
    if (confirmed === "sent") await getDb().update(membershipApplication).set({ confirmedAt: new Date() }).where(eq(membershipApplication.id, id));
  })().catch((error) => log("error", "membership.notify_failed", { error }));
  pending.add(p);
  void p.finally(() => pending.delete(p));
}

// ── The applicant's own copy ───────────────────────────────────────────────────────────────────

/** Downloads allowed per link while it lasts (a holder cannot make the server render without end). */
export const OWN_COPY_DOWNLOADS = 5;

/**
 * The PDF of the application the token names, or null (bad or expired token, record deleted,
 * too many downloads, form switched off). Audited with the id only.
 */
export async function ownCopyPdf(token: unknown, viewer: Principal = VISITOR, now = Date.now()): Promise<{ id: string; pdf: Buffer } | null> {
  if (!formAvailable("membership", viewer)) return null;
  const id = checkDownloadToken(token, now);
  if (!id) return null;
  const [row] = await getDb().select().from(membershipApplication).where(eq(membershipApplication.id, id));
  if (!row) return null;
  const slot = await reserveWindow(`membership-pdf:${id}`, { window: DOWNLOAD_TTL_MS / 1000, max: OWN_COPY_DOWNLOADS }, now);
  if (!slot.allowed) return null;
  await audit({ action: "membership.pdf_self_downloaded", entity: "membership", entityId: id });
  return { id, pdf: await renderMembershipPdf(read(row), { id: row.id, submittedAt: row.createdAt }) };
}

// ── Staff screens ──────────────────────────────────────────────────────────────────────────────

async function authorize(ctx: Ctx, permission: Permission) {
  if (!membershipConfigured()) throw new CmsError("NOT_FOUND", "This page is not available.");
  if (!can(ctx.actor.principal, permission)) {
    await audit({ actorUserId: ctx.actor.userId, action: "policy.deny", outcome: "DENIED", entity: "permission", reason: permission, ip: ctx.ip });
    throw new AuthzError(403, "forbidden");
  }
}

const pageOf = (page: number) => Math.max(1, Math.floor(page) || 1);

function read(row: typeof membershipApplication.$inferSelect): MembershipInput {
  return JSON.parse(decryptText(row.dataEnc)) as MembershipInput;
}

export async function listApplications(ctx: Ctx, opts: { status?: MembershipStatus | ""; page?: number; now?: number } = {}) {
  await authorize(ctx, "membership.read_any");
  const now = opts.now ?? Date.now();
  const where = opts.status ? eq(membershipApplication.status, opts.status) : undefined;
  const page = pageOf(opts.page ?? 1);
  const db = getDb();
  const [total] = await db.select({ n: count() }).from(membershipApplication).where(where);
  const rows = await db.select().from(membershipApplication).where(where).orderBy(desc(membershipApplication.createdAt)).limit(MEMBERSHIP_PAGE_SIZE).offset((page - 1) * MEMBERSHIP_PAGE_SIZE);
  await audit({ actorUserId: ctx.actor.userId, action: "membership.listed", entity: "membership", ip: ctx.ip });
  return {
    rows: rows.map((r) => ({
      id: r.id, createdAt: r.createdAt, locale: r.locale, status: r.status, notifiedAt: r.notifiedAt, name: read(r).applicant.name,
      dueForDeletion: r.status === "DECLINED" && !!r.statusChangedAt && now - r.statusChangedAt.getTime() > DECLINED_RETENTION_MS,
    })),
    total: Number(total?.n ?? 0), page, pageSize: MEMBERSHIP_PAGE_SIZE,
  };
}

export async function getApplication(ctx: Ctx, id: string) {
  await authorize(ctx, "membership.read_any");
  const [row] = await getDb().select().from(membershipApplication).where(eq(membershipApplication.id, id));
  if (!row) throw new CmsError("NOT_FOUND", "This application does not exist.");
  await audit({ actorUserId: ctx.actor.userId, action: "membership.viewed", entity: "membership", entityId: id, ip: ctx.ip });
  return { id: row.id, createdAt: row.createdAt, locale: row.locale, status: row.status, statusChangedAt: row.statusChangedAt, notifiedAt: row.notifiedAt, confirmedAt: row.confirmedAt, data: read(row) };
}

/** The printable PDF of one application, for staff who lost or never received the email. */
export async function applicationPdf(ctx: Ctx, id: string): Promise<Buffer> {
  await authorize(ctx, "membership.read_any");
  const [row] = await getDb().select().from(membershipApplication).where(eq(membershipApplication.id, id));
  if (!row) throw new CmsError("NOT_FOUND", "This application does not exist.");
  await audit({ actorUserId: ctx.actor.userId, action: "membership.pdf_downloaded", entity: "membership", entityId: id, ip: ctx.ip });
  return renderMembershipPdf(read(row), { id: row.id, submittedAt: row.createdAt });
}

export async function setApplicationStatus(ctx: Ctx, id: string, status: "ACCEPTED" | "DECLINED") {
  await authorize(ctx, "membership.decide");
  const [r] = (await getDb().update(membershipApplication).set({ status, statusChangedAt: new Date(), statusChangedByUserId: ctx.actor.userId }).where(eq(membershipApplication.id, id))) as unknown as [{ affectedRows: number }];
  if (!r.affectedRows) throw new CmsError("NOT_FOUND", "This application does not exist.");
  await audit({ actorUserId: ctx.actor.userId, action: "membership.status_changed", entity: "membership", entityId: id, reason: status, ip: ctx.ip });
}

/** Real delete, Church Admin only. The birthday rows go with it (cascade). The audit keeps the id only. */
export async function deleteApplication(ctx: Ctx, id: string) {
  await authorize(ctx, "membership.delete");
  const [r] = (await getDb().delete(membershipApplication).where(eq(membershipApplication.id, id))) as unknown as [{ affectedRows: number }];
  if (!r.affectedRows) throw new CmsError("NOT_FOUND", "This application does not exist.");
  await audit({ actorUserId: ctx.actor.userId, action: "membership.deleted", entity: "membership", entityId: id, ip: ctx.ip });
}

export interface BirthdayEntry { day: number; name: string; relation: "member" | "spouse" | "child"; applicationId: string; turning: number | null }

/**
 * Birthdays in one month (1-12) for the applicant, spouse and children of applications that were
 * not declined. The month and day come from the plain columns; names (and the year, for "turning")
 * are decrypted only for those applications. Opening the list is audited.
 */
export async function birthdaysInMonth(ctx: Ctx, month: number, now = new Date()): Promise<BirthdayEntry[]> {
  await authorize(ctx, "membership.birthdays");
  const m = Math.floor(month);
  if (!(m >= 1 && m <= 12)) throw new CmsError("INVALID", "Choose a month from 1 to 12.");
  const db = getDb();
  const hits = await db.select({ b: membershipBirthday }).from(membershipBirthday).innerJoin(membershipApplication, eq(membershipBirthday.applicationId, membershipApplication.id)).where(and(eq(membershipBirthday.birthMonth, m), inArray(membershipApplication.status, ["NEW", "ACCEPTED"]))).orderBy(asc(membershipBirthday.birthDay));
  const ids = [...new Set(hits.map((h) => h.b.applicationId))];
  const apps = ids.length ? await db.select().from(membershipApplication).where(inArray(membershipApplication.id, ids)) : [];
  const byId = new Map(apps.map((a) => [a.id, read(a)]));
  await audit({ actorUserId: ctx.actor.userId, action: "membership.birthdays_viewed", entity: "membership", reason: `month ${m}`, ip: ctx.ip });
  return hits.map(({ b }) => {
    const data = byId.get(b.applicationId)!;
    const person = b.kind === "APPLICANT" ? { name: data.applicant.name, birth: data.applicant.birth } : b.kind === "SPOUSE" ? { name: data.spouse?.name ?? "", birth: data.spouse?.birth ?? "" } : { name: data.children[b.position]?.name ?? "", birth: data.children[b.position]?.birth ?? "" };
    const year = Number(person.birth.slice(0, 4));
    return { day: b.birthDay, name: person.name, relation: b.kind === "APPLICANT" ? "member" : b.kind === "SPOUSE" ? "spouse" : "child", applicationId: b.applicationId, turning: year ? now.getUTCFullYear() - year : null };
  });
}

/** Dashboard count for people who may read applications. */
export async function newApplicationCount(ctx: Ctx): Promise<number | undefined> {
  if (!membershipConfigured() || !can(ctx.actor.principal, "membership.read_any")) return undefined;
  const [r] = await getDb().select({ n: count() }).from(membershipApplication).where(eq(membershipApplication.status, "NEW"));
  return Number(r?.n ?? 0);
}
