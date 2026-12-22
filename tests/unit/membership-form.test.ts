import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { birthdaysOf, parseDate, parseMembership, monthDay } from "@/server/membership/validation";
import { membershipConfigProblem, membershipMode, membershipOpenTo } from "@/server/membership/mode";
import { formAvailable } from "@/server/forms/service";
import type { Principal } from "@/server/policy/permissions";

const NOW = new Date("2026-12-21T10:00:00Z");
function form(extra: Record<string, string> = {}, drop: string[] = []) {
  const f = new FormData();
  const base: Record<string, string> = {
    name: "Samuel Test", gender: "MALE", marital: "SINGLE", homeAddress: "1 Example Road, Nagercoil, India", kuwaitResidence: "Salmiya", phoneMobile: "+965 5000 0000", email: "samuel@nltag.test", birth: "09/03/1985", consent: "on",
  };
  for (const [k, v] of Object.entries({ ...base, ...extra })) if (!drop.includes(k)) f.set(k, v);
  return f;
}

describe("membership dates", () => {
  it("parses full and partial dates and rejects impossible, future and out-of-range ones", () => {
    expect(parseDate("09/03/1985", { now: NOW })).toBe("1985-03-09");
    expect(parseDate("1985-03-09", { now: NOW })).toBe("1985-03-09");
    expect(parseDate("2003-05", { partial: true, now: NOW })).toBe("2003-05");
    expect(parseDate("05/2003", { partial: true, now: NOW })).toBe("2003-05");
    expect(parseDate("2001", { partial: true, now: NOW })).toBe("2001");
    expect(parseDate("2001", { now: NOW })).toBeNull(); // a birth date must be complete
    expect(parseDate("31/02/2000", { now: NOW })).toBeNull();
    expect(parseDate("29/02/2001", { now: NOW })).toBeNull();
    expect(parseDate("29/02/2000", { now: NOW })).toBe("2000-02-29");
    expect(parseDate("01/01/1899", { now: NOW })).toBeNull();
    expect(parseDate("22/12/2026", { now: NOW })).toBeNull(); // tomorrow
    expect(parseDate("2027", { partial: true, now: NOW })).toBeNull();
    expect(monthDay("1985-03-09")).toEqual({ month: 3, day: 9 });
    expect(monthDay("2003-05")).toBeNull();
  });
});

describe("parseMembership", () => {
  it("accepts a single person and keeps the optional dates empty", () => {
    const r = parseMembership(form(), NOW);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.applicant.birth).toBe("1985-03-09");
      expect(r.data.applicant.salvation).toBe("");
      expect(r.data.spouse).toBeNull();
      expect(r.data.children).toEqual([]);
    }
  });
  it("requires the owner's required fields (name, gender, marital status, mobile, email, birth date, both addresses, declaration)", () => {
    for (const k of ["name", "gender", "marital", "phoneMobile", "email", "birth", "homeAddress", "kuwaitResidence", "consent"]) {
      const r = parseMembership(form({}, [k]), NOW);
      expect(r.ok, k).toBe(false);
      if (!r.ok) expect(Object.keys(r.errors), k).toContain(k);
    }
  });
  it("the spouse's name is optional (UAT 22 Dec 2026), and each child's name and birth date are needed once a row is started", () => {
    expect(parseMembership(form({ marital: "MARRIED" }), NOW).ok).toBe(true);
    const married = parseMembership(form({ marital: "MARRIED", spouseName: "Ruth", spouseMarriage: "06/2012", spouseBirth: "02/11/1988", childName1: "Joshua", childBirth1: "20/08/2014", childGender1: "MALE", childName3: "Esther", childBirth3: "05/01/2017" }), NOW);
    expect(married.ok).toBe(true);
    if (married.ok) {
      expect(married.data.spouse).toEqual({ name: "Ruth", marriage: "2012-06", birth: "1988-11-02" });
      expect(married.data.children.map((c) => c.name)).toEqual(["Joshua", "Esther"]);
    }
    const half = parseMembership(form({ childName2: "No Date" }), NOW);
    expect(half.ok).toBe(false);
    if (!half.ok) expect(half.errors.childBirth2).toBe("form.errorRequired");
    // a spouse's details are ignored when single
    const single = parseMembership(form({ spouseName: "Ignored" }), NOW);
    expect(single.ok && single.data.spouse).toBeNull();
  });
  it("rejects HTML, bad email and phone, and over-long text", () => {
    for (const [k, v] of [["name", "<b>x</b>"], ["email", "nope"], ["phoneMobile", "abc"], ["homeAddress", "x".repeat(501)]] as const) expect(parseMembership(form({ [k]: v }), NOW).ok, k).toBe(false);
  });
  it("lists a birthday for the applicant, spouse and each child that has a full date", () => {
    const r = parseMembership(form({ marital: "MARRIED", spouseName: "Ruth", spouseBirth: "02/11/1988", childName1: "Joshua", childBirth1: "20/08/2014" }), NOW);
    expect(r.ok && birthdaysOf(r.data)).toEqual([
      { kind: "APPLICANT", position: 0, month: 3, day: 9 },
      { kind: "SPOUSE", position: 0, month: 11, day: 2 },
      { kind: "CHILD", position: 0, month: 8, day: 20 },
    ]);
  });
});

describe("membership switch", () => {
  const staff: Principal = { kind: "user", userId: "s", emailVerified: true, roles: ["CONTENT_EDITOR"], twoFactorEnabled: true };
  const visitor: Principal = { kind: "visitor" };
  const KEY = "a".repeat(64);
  it("is off unless NLTAG_MEMBERSHIP_FORM is 1 (or staff outside production) and is independent of NLTAG_PUBLIC_FORMS", () => {
    expect(membershipMode({})).toBe("off");
    expect(membershipMode({ NLTAG_PUBLIC_FORMS: "1" })).toBe("off");
    expect(membershipMode({ NLTAG_MEMBERSHIP_FORM: "1" })).toBe("public");
    expect(membershipMode({ NLTAG_MEMBERSHIP_FORM: "yes" })).toBe("off");
    expect(membershipMode({ NLTAG_MEMBERSHIP_FORM: "staff" })).toBe("staff");
    expect(membershipMode({ NLTAG_MEMBERSHIP_FORM: "staff", NODE_ENV: "production", NLTAG_DEPLOYMENT: "production" })).toBe("off");
    expect(membershipConfigProblem({ NLTAG_MEMBERSHIP_FORM: "staff", NLTAG_DEPLOYMENT: "production" })).toMatch(/staging-only/);
    expect(membershipConfigProblem({ NLTAG_MEMBERSHIP_FORM: "1" })).toBeNull();
  });
  it("opens the form to visitors only in public mode, to signed-in staff in staff mode", () => {
    expect(membershipOpenTo(visitor, { NLTAG_MEMBERSHIP_FORM: "1" })).toBe(true);
    expect(membershipOpenTo(visitor, { NLTAG_MEMBERSHIP_FORM: "staff" })).toBe(false);
    expect(membershipOpenTo(staff, { NLTAG_MEMBERSHIP_FORM: "staff" })).toBe(true);
    expect(membershipOpenTo(visitor, {})).toBe(false);
  });
  it("also needs the data key and the church inbox, and turning it on opens no other form", () => {
    const on = { NLTAG_MEMBERSHIP_FORM: "1" };
    expect(formAvailable("membership", visitor, on)).toBe(false);
    expect(formAvailable("membership", visitor, { ...on, NLTAG_DATA_KEY: KEY })).toBe(false);
    expect(formAvailable("membership", visitor, { ...on, NLTAG_DATA_KEY: KEY, NLTAG_CHURCH_INBOX: "church@nltag.test" })).toBe(true);
    for (const f of ["prayer", "contact", "testimony"] as const) expect(formAvailable(f, visitor, { ...on, NLTAG_DATA_KEY: KEY, NLTAG_CHURCH_INBOX: "church@nltag.test" }), f).toBe(false);
  });
  it("only src/server/membership/service.ts touches the membership tables", async () => {
    const { execSync } = await import("node:child_process");
    const files = execSync("grep -rlE 'membershipApplication|membershipBirthday' src --include=*.ts --include=*.tsx", { cwd: process.cwd() }).toString().trim().split("\n").sort();
    expect(files).toEqual(["src/server/db/schema/forms.ts", "src/server/membership/service.ts"]);
    expect(readFileSync("src/server/membership/service.ts", "utf8")).toContain("membership_application");
  });
});
