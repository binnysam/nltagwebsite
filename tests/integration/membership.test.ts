// Membership application form against MariaDB (migration 0005). Fictional data only.
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { CurrentUser } from "@/server/auth/session";
import { AuthzError } from "@/server/auth/session";
import { closeDb, getDb } from "@/server/db/client";
import { auditLog, membershipApplication, membershipBirthday, user, type StaffRole } from "@/server/db/schema";
import { CmsError } from "@/server/cms/service";
import { DOWNLOAD_TTL_MS, issueDownloadToken, issueFormToken } from "@/server/forms/protection";
import { memoryOutbox, resetTransportForTests } from "@/server/email/transport";
import { flushEmailQueueForTests } from "@/server/email/send";
import {
  applicationPdf, birthdaysInMonth, ownCopyPdf, OWN_COPY_DOWNLOADS, deleteApplication, DECLINED_RETENTION_MS, flushMembershipMailForTests, getApplication, listApplications, newApplicationCount, setApplicationStatus, submitMembership,
} from "@/server/membership/service";
import { seed, SEED_USERS } from "../../scripts/db/seed";
import { clearRateLimits } from "./helpers";

const INBOX = "office@nltag.test";
const T0 = 1_800_000_000_000;
const when = (s: number) => T0 + s * 1000;

let actors: Record<"admin" | "membership" | "editor", CurrentUser>;
const ctx = (who: keyof typeof actors) => ({ actor: actors[who], ip: "198.51.100.9" });

async function actor(email: string, roles: StaffRole[], name: string): Promise<CurrentUser> {
  let [u] = await getDb().select().from(user).where(eq(user.email, email));
  if (!u) {
    const now = new Date();
    await getDb().insert(user).values({ id: randomUUID(), name, email, emailVerified: true, twoFactorEnabled: true, createdAt: now, updatedAt: now });
    [u] = await getDb().select().from(user).where(eq(user.email, email));
  }
  return { principal: { kind: "user", userId: u!.id, emailVerified: true, roles, twoFactorEnabled: true }, userId: u!.id, sessionId: "test", email: u!.email, name: u!.name } as CurrentUser;
}

function form(fields: Record<string, string> = {}, issuedAt = T0) {
  const f = new FormData();
  f.set("formToken", issueFormToken("membership", issuedAt));
  f.set("website", "");
  const base: Record<string, string> = {
    name: "Samuel Test", gender: "MALE", marital: "MARRIED", homeAddress: "1 Example Road, Nagercoil, India", kuwaitResidence: "Salmiya", phoneMobile: "+965 5000 0000", email: "samuel@nltag.test", birth: "09/03/1985",
    spouseName: "Ruth Test", spouseBirth: "02/11/1988", childName1: "Joshua Test", childBirth1: "20/08/2014", childGender1: "MALE", consent: "on",
  };
  for (const [k, v] of Object.entries({ ...base, ...fields })) f.set(k, v);
  return f;
}

const saved = { ...process.env };
beforeAll(async () => {
  process.env.NLTAG_MEMBERSHIP_FORM = "1";
  process.env.NLTAG_DATA_KEY = "d".repeat(64);
  process.env.NLTAG_CHURCH_INBOX = INBOX;
  await seed();
  actors = {
    admin: await actor(SEED_USERS[0]!.email, ["CHURCH_ADMIN"], "Test Admin A"),
    editor: await actor(SEED_USERS[1]!.email, ["CONTENT_EDITOR"], "Test Editor B"),
    membership: await actor("membership.m@nltag.test", ["MEMBERSHIP_TEAM"], "Test Membership M"),
  };
});
beforeEach(async () => {
  await clearRateLimits();
  await getDb().delete(membershipApplication);
  resetTransportForTests();
});
afterAll(async () => {
  process.env = saved;
  await closeDb();
});

async function submit(fields: Record<string, string> = {}, at = 5) {
  const r = await submitMembership("en", form(fields), when(at));
  await flushMembershipMailForTests();
  await flushEmailQueueForTests();
  return r;
}

describe("submitting", () => {
  it("stores the application encrypted, emails the PDF to the church and a fixed confirmation to the applicant", async () => {
    expect(await submit()).toEqual({ kind: "received", receipt: expect.any(String) });
    const [row] = await getDb().select().from(membershipApplication);
    expect(row!.dataEnc.startsWith("v1.")).toBe(true);
    expect(row!.dataEnc).not.toContain("Samuel");
    expect(row!.notifiedAt).not.toBeNull();
    expect(row!.confirmedAt).not.toBeNull();
    const toChurch = memoryOutbox.find((m) => m.to === INBOX)!;
    expect(toChurch.attachments?.[0]?.contentType).toBe("application/pdf");
    expect(toChurch.attachments![0]!.content.subarray(0, 5).toString()).toBe("%PDF-");
    expect(toChurch.text + toChurch.html).not.toMatch(/Samuel|Nagercoil|1985/);
    const toApplicant = memoryOutbox.find((m) => m.to === "samuel@nltag.test")!;
    expect(toApplicant.text + toApplicant.html).not.toMatch(/Samuel|Nagercoil/);
    // birthdays: only month and day, three people
    const days = await getDb().select().from(membershipBirthday);
    expect(days.map((d) => [d.kind, d.birthMonth, d.birthDay]).sort()).toEqual([["APPLICANT", 3, 9], ["CHILD", 8, 20], ["SPOUSE", 11, 2]]);
    // audit: ids and action names only
    const logs = await getDb().select().from(auditLog).where(eq(auditLog.action, "membership.received"));
    expect(logs.length).toBe(1);
    expect(JSON.stringify(logs)).not.toMatch(/Samuel|samuel@|Nagercoil/);
  });

  it("refuses bad input, a bot, an old token and a repeat within 24 hours", async () => {
    const bad = await submitMembership("en", form({ email: "nope" }), when(5));
    expect(bad.kind).toBe("invalid");
    expect((await getDb().select().from(membershipApplication)).length).toBe(0);
    const bot = form();
    bot.set("website", "http://spam.example");
    expect(await submitMembership("en", bot, when(5))).toEqual({ kind: "received" });
    expect((await getDb().select().from(membershipApplication)).length).toBe(0);
    expect(await submitMembership("en", form({}, T0), when(1))).toEqual({ kind: "received" }); // too fast: nothing stored
    expect((await getDb().select().from(membershipApplication)).length).toBe(0);
    await submit();
    await submit();
    expect((await getDb().select().from(membershipApplication)).length).toBe(1);
  });

  it("stores nothing when the form is off or the inbox / data key is missing", async () => {
    const was = process.env.NLTAG_MEMBERSHIP_FORM;
    process.env.NLTAG_MEMBERSHIP_FORM = "";
    expect((await submitMembership("en", form(), when(5))).kind).toBe("unavailable");
    process.env.NLTAG_MEMBERSHIP_FORM = was;
    delete process.env.NLTAG_CHURCH_INBOX;
    expect((await submitMembership("en", form(), when(5))).kind).toBe("unavailable");
    process.env.NLTAG_CHURCH_INBOX = INBOX;
    expect((await getDb().select().from(membershipApplication)).length).toBe(0);
  });
});

describe("staff screens", () => {
  it("lists, opens (audited), decides and prints for Church Admin and Membership Team; Content Editor is refused", async () => {
    await submit();
    for (const who of ["admin", "membership"] as const) {
      const list = await listApplications(ctx(who));
      expect(list.total).toBe(1);
      expect(list.rows[0]!.name).toBe("Samuel Test");
      const id = list.rows[0]!.id;
      const one = await getApplication(ctx(who), id);
      expect(one.data.applicant.email).toBe("samuel@nltag.test");
      expect(one.data.children[0]!.name).toBe("Joshua Test");
      expect((await applicationPdf(ctx(who), id)).subarray(0, 5).toString()).toBe("%PDF-");
    }
    await expect(listApplications(ctx("editor"))).rejects.toBeInstanceOf(AuthzError);
    expect(await newApplicationCount(ctx("editor"))).toBeUndefined();
    expect(await newApplicationCount(ctx("membership"))).toBe(1);
    const id = (await listApplications(ctx("admin"))).rows[0]!.id;
    await setApplicationStatus(ctx("membership"), id, "ACCEPTED");
    expect((await getApplication(ctx("admin"), id)).status).toBe("ACCEPTED");
    const viewed = await getDb().select().from(auditLog).where(eq(auditLog.action, "membership.viewed"));
    expect(viewed.length).toBeGreaterThan(0);
    expect(JSON.stringify(viewed)).not.toMatch(/Samuel/);
  });

  it("only the Church Admin may delete; the birthdays go with it", async () => {
    await submit();
    const id = (await listApplications(ctx("admin"))).rows[0]!.id;
    await expect(deleteApplication(ctx("membership"), id)).rejects.toBeInstanceOf(AuthzError);
    await deleteApplication(ctx("admin"), id);
    expect((await getDb().select().from(membershipApplication)).length).toBe(0);
    expect((await getDb().select().from(membershipBirthday)).length).toBe(0);
    await expect(getApplication(ctx("admin"), id)).rejects.toBeInstanceOf(CmsError);
  });

  it("marks declined applications due for deletion after 12 months", async () => {
    await submit();
    const id = (await listApplications(ctx("admin"))).rows[0]!.id;
    await setApplicationStatus(ctx("admin"), id, "DECLINED");
    expect((await listApplications(ctx("admin"))).rows[0]!.dueForDeletion).toBe(false);
    const later = Date.now() + DECLINED_RETENTION_MS + 86_400_000;
    expect((await listApplications(ctx("admin"), { now: later })).rows[0]!.dueForDeletion).toBe(true);
  });

  it("returns 404 for the staff screens when the switch is off", async () => {
    await submit();
    process.env.NLTAG_MEMBERSHIP_FORM = "";
    await expect(listApplications(ctx("admin"))).rejects.toMatchObject({ code: "NOT_FOUND" });
    process.env.NLTAG_MEMBERSHIP_FORM = "1";
  });
});

describe("birthdays", () => {
  it("lists the applicant, spouse and children for the month, hides declined ones, and audits the view", async () => {
    await submit();
    const march = await birthdaysInMonth(ctx("membership"), 3, new Date("2026-12-21T00:00:00Z"));
    expect(march).toHaveLength(1);
    expect(march[0]).toMatchObject({ day: 9, name: "Samuel Test", relation: "member", turning: 41 });
    expect((await birthdaysInMonth(ctx("admin"), 11))[0]).toMatchObject({ name: "Ruth Test", relation: "spouse" });
    expect((await birthdaysInMonth(ctx("admin"), 8))[0]).toMatchObject({ name: "Joshua Test", relation: "child" });
    expect(await birthdaysInMonth(ctx("admin"), 1)).toEqual([]);
    const id = (await listApplications(ctx("admin"))).rows[0]!.id;
    await setApplicationStatus(ctx("admin"), id, "DECLINED");
    expect(await birthdaysInMonth(ctx("admin"), 3)).toEqual([]);
    await expect(birthdaysInMonth(ctx("editor"), 3)).rejects.toBeInstanceOf(AuthzError);
    await expect(birthdaysInMonth(ctx("admin"), 13)).rejects.toBeInstanceOf(CmsError);
    const logs = await getDb().select().from(auditLog).where(eq(auditLog.action, "membership.birthdays_viewed"));
    expect(logs.length).toBeGreaterThan(0);
    expect(JSON.stringify(logs)).not.toMatch(/Samuel|Ruth|Joshua/);
  });
});

describe("the applicant's own copy (UAT item 5)", () => {
  const stored = async () => (await getDb().select().from(membershipApplication))[0]!;

  it("gives a receipt for a new application only, and that token downloads its PDF, audited", async () => {
    const r = await submit();
    const row = await stored();
    expect(r).toEqual({ kind: "received", receipt: row.id });
    // a repeat is accepted quietly and offers nothing
    expect(await submit({}, 20)).toEqual({ kind: "received" });
    const copy = await ownCopyPdf(issueDownloadToken(row.id, when(10)), undefined, when(11));
    expect(copy?.id).toBe(row.id);
    expect(copy!.pdf.subarray(0, 5).toString()).toBe("%PDF-");
    const rows = await getDb().select().from(auditLog).where(eq(auditLog.action, "membership.pdf_self_downloaded"));
    expect(rows.map((a) => a.entityId)).toContain(row.id);
  });

  it("refuses altered, expired and over-used links, deleted records and a switched-off form", async () => {
    await submit();
    const row = await stored();
    const token = issueDownloadToken(row.id, when(10));
    const [id, expires, sig] = token.split(".");
    for (const bad of ["", "sent", `${id}.${Number(expires) + 1}.${sig}`, `${randomUUID()}.${expires}.${sig}`, issueFormToken("membership", when(10)), null]) {
      expect(await ownCopyPdf(bad, undefined, when(11)), String(bad)).toBeNull();
    }
    expect(await ownCopyPdf(token, undefined, when(10) + DOWNLOAD_TTL_MS)).toBeNull();
    process.env.NLTAG_MEMBERSHIP_FORM = "0";
    expect(await ownCopyPdf(token, undefined, when(11))).toBeNull();
    process.env.NLTAG_MEMBERSHIP_FORM = "1";
    for (let i = 0; i < OWN_COPY_DOWNLOADS; i++) expect(await ownCopyPdf(token, undefined, when(12))).not.toBeNull();
    expect(await ownCopyPdf(token, undefined, when(12))).toBeNull();
    await clearRateLimits();
    await getDb().delete(membershipApplication).where(eq(membershipApplication.id, row.id));
    expect(await ownCopyPdf(token, undefined, when(13))).toBeNull();
  });
});
