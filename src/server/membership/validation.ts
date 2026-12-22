// Server-side validation of the membership application form. Pure (no I/O): unit-tested directly.
// Errors are keys of ui-strings ("form.error.*"), so the page shows them in the visitor's language.
// Fields mirror the church's paper "Membership Application Form" plus the native-country address
// and the place of residence in Kuwait (owner decision 21 Dec 2026).
import { clean, type FieldErrors, type FormErrorKey } from "../forms/validation";
import { countLinks, MAX_LINKS } from "../forms/protection-pure";
import { spaceCountryCode, validPhone } from "@/lib/phone";
import { isCountry, joinNumber, numberProblem, readNumber } from "@/lib/phone-country";

export const MAX_CHILDREN = 6;

export type MembershipFieldErrors = Record<string, FormErrorKey | "form.error.date" | "form.error.name" | "form.error.emoji" | "form.error.phoneIncomplete" | "form.error.phoneTooLong">;

/** A date as typed: a full date ("2026-12-21") or, for events, a month ("2026-12") or a year ("2026"). */
export type PartialDate = string;

export interface Person { name: string; birth: PartialDate }
export interface MembershipApplicant {
  name: string;
  gender: "MALE" | "FEMALE";
  marital: "MARRIED" | "SINGLE";
  homeAddress: string;
  kuwaitResidence: string;
  phoneHome: string;
  phoneMobile: string;
  email: string;
  birth: PartialDate;
  salvation: PartialDate;
  baptized: PartialDate;
  holySpirit: PartialDate;
}
export interface MembershipSpouse { name: string; marriage: PartialDate; birth: PartialDate }
export interface MembershipChild { name: string; birth: PartialDate; gender: "MALE" | "FEMALE" | "" }
export interface MembershipInput { applicant: MembershipApplicant; spouse: MembershipSpouse | null; children: MembershipChild[] }

export type MembershipParsed = { ok: true; data: MembershipInput } | { ok: false; errors: MembershipFieldErrors };

const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
/**
 * People's names: letters and combining marks (Tamil vowel signs are marks), spaces, and . ' ’ - only.
 * No digits, emoji or other symbols.
 */
const NAME = /^[\p{L}\p{M}][\p{L}\p{M}\u200C\u200D .'’-]*$/u; // ZWNJ/ZWJ: some Indic scripts need them
/** Emoji and pictographs, flags and keycaps. */
const EMOJI = /[\p{Extended_Pictographic}\p{Regional_Indicator}\uFE0F\u20E3]/u;
const HTML_TAG = /<\/?[a-z!][^>]*>/i;

/**
 * Accepts DD/MM/YYYY, DD-MM-YYYY, YYYY-MM-DD (what a date input sends); with `partial` also
 * MM/YYYY, YYYY-MM and YYYY. Returns the ISO form ("YYYY-MM-DD", "YYYY-MM" or "YYYY"), or null.
 * Years 1900 up to `nowYear`; the date may not be in the future (checked against `now`).
 */
export function parseDate(raw: string, opts: { partial?: boolean; now?: Date } = {}): PartialDate | null {
  const v = raw.trim();
  const now = opts.now ?? new Date();
  let y: number, m: number | null = null, d: number | null = null, m1: RegExpExecArray | null;
  if ((m1 = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v))) [y, m, d] = [+m1[1]!, +m1[2]!, +m1[3]!];
  else if ((m1 = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(v))) [d, m, y] = [+m1[1]!, +m1[2]!, +m1[3]!];
  else if (opts.partial && (m1 = /^(\d{4})-(\d{1,2})$/.exec(v))) [y, m] = [+m1[1]!, +m1[2]!];
  else if (opts.partial && (m1 = /^(\d{1,2})[/-](\d{4})$/.exec(v))) [m, y] = [+m1[1]!, +m1[2]!];
  else if (opts.partial && (m1 = /^(\d{4})$/.exec(v))) y = +m1[1]!;
  else return null;
  if (y < 1900 || y > now.getUTCFullYear()) return null;
  if (m !== null && (m < 1 || m > 12)) return null;
  if (d !== null) {
    const dim = new Date(Date.UTC(y, m!, 0)).getUTCDate();
    if (d < 1 || d > dim) return null;
  }
  const pad = (n: number) => String(n).padStart(2, "0");
  const iso = d !== null ? `${y}-${pad(m!)}-${pad(d)}` : m !== null ? `${y}-${pad(m)}` : String(y);
  const [ey, em = "12", ed = "31"] = iso.split("-");
  if (Date.UTC(+ey!, +em - 1, +ed) > now.getTime()) return null; // not in the future
  return iso;
}

export function displayDate(d: PartialDate): string {
  const [y, m, day] = d.split("-");
  return day ? `${day}/${m}/${y}` : m ? `${m}/${y}` : (y ?? "");
}

/** Month and day of a full date, or null (partial dates have no birthday). */
export function monthDay(date: PartialDate): { month: number; day: number } | null {
  const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(date);
  return m ? { month: +m[1]!, day: +m[2]! } : null;
}

function text(errors: MembershipFieldErrors, key: string, v: string, opts: { required?: boolean; max: number; name?: boolean }) {
  if (!v) {
    if (opts.required) errors[key] = "form.errorRequired";
    return;
  }
  if (v.length > opts.max) errors[key] = "form.error.tooLong";
  else if (EMOJI.test(v)) errors[key] = "form.error.emoji";
  else if (opts.name && !NAME.test(v)) errors[key] = "form.error.name";
  else if (HTML_TAG.test(v)) errors[key] = "form.error.html";
  else if (countLinks(v) > MAX_LINKS) errors[key] = "form.error.links";
}

function date(errors: MembershipFieldErrors, key: string, raw: string, opts: { required?: boolean; partial?: boolean; now?: Date }): PartialDate {
  if (!raw) {
    if (opts.required) errors[key] = "form.errorRequired";
    return "";
  }
  const parsed = parseDate(raw, opts);
  if (!parsed) {
    errors[key] = "form.error.date";
    return "";
  }
  return parsed;
}

const PHONE_ERRORS = { incomplete: "form.error.phoneIncomplete", tooLong: "form.error.phoneTooLong", invalid: "form.error.phone" } as const;

/**
 * One phone number → the stored "+<code> <number>". With a country (the form always sends one) that
 * country's rules apply; a post without one keeps the earlier digit-count rule.
 */
function phone(errors: MembershipFieldErrors, key: string, raw: string, country: string, required: boolean): string {
  if (!raw) {
    if (required) errors[key] = "form.errorRequired";
    return "";
  }
  // Only digits, spaces, brackets, hyphens and a leading + may be read as a number.
  if (!/^\+?[0-9 ()-]+$/.test(raw)) {
    errors[key] = "form.error.phone";
    return raw;
  }
  if (!isCountry(country)) {
    const spaced = spaceCountryCode(raw);
    if (!validPhone(spaced)) errors[key] = "form.error.phone";
    return spaced;
  }
  const read = readNumber(raw, country);
  const problem = numberProblem(read.national, read.country);
  if (problem) {
    errors[key] = PHONE_ERRORS[problem];
    return raw;
  }
  return joinNumber(read.national, read.country);
}

const pick = <T extends string>(v: string, allowed: readonly T[]): T | "" => (allowed as readonly string[]).includes(v) ? (v as T) : "";
const checked = (v: FormDataEntryValue | null) => v === "on" || v === "1" || v === "true";

export function parseMembership(f: FormData, now = new Date()): MembershipParsed {
  const errors: MembershipFieldErrors = {};
  const g = (k: string, multiline = false) => clean(f.get(k), multiline);

  const gender = pick(g("gender"), ["MALE", "FEMALE"] as const);
  const marital = pick(g("marital"), ["MARRIED", "SINGLE"] as const);
  if (!gender) errors.gender = "form.errorRequired";
  if (!marital) errors.marital = "form.errorRequired";

  const applicant: MembershipApplicant = {
    name: g("name"),
    gender: gender || "MALE",
    marital: marital || "SINGLE",
    homeAddress: g("homeAddress", true),
    kuwaitResidence: g("kuwaitResidence", true),
    phoneHome: g("phoneHome"),
    phoneMobile: g("phoneMobile"),
    email: g("email"),
    birth: "",
    salvation: "",
    baptized: "",
    holySpirit: "",
  };
  text(errors, "name", applicant.name, { required: true, max: 120, name: true });
  text(errors, "homeAddress", applicant.homeAddress, { required: true, max: 500 });
  text(errors, "kuwaitResidence", applicant.kuwaitResidence, { required: true, max: 300 });
  for (const [key, required] of [["phoneMobile", true], ["phoneHome", false]] as const) {
    applicant[key] = phone(errors, key, applicant[key], g(`${key}Country`), required);
  }
  if (!applicant.email) errors.email = "form.errorRequired";
  else if (EMOJI.test(applicant.email) || applicant.email.length > 254 || !EMAIL.test(applicant.email)) errors.email = "form.error.email";
  applicant.birth = date(errors, "birth", g("birth"), { required: true, now });
  applicant.salvation = date(errors, "salvation", g("salvation"), { partial: true, now });
  applicant.baptized = date(errors, "baptized", g("baptized"), { partial: true, now });
  applicant.holySpirit = date(errors, "holySpirit", g("holySpirit"), { partial: true, now });

  let spouse: MembershipSpouse | null = null;
  if (marital === "MARRIED") {
    spouse = { name: g("spouseName"), marriage: "", birth: "" };
    text(errors, "spouseName", spouse.name, { max: 120, name: true }); // optional
    spouse.marriage = date(errors, "spouseMarriage", g("spouseMarriage"), { partial: true, now });
    spouse.birth = date(errors, "spouseBirth", g("spouseBirth"), { now });
  }

  const children: MembershipChild[] = [];
  for (let i = 1; i <= MAX_CHILDREN; i++) {
    const name = g(`childName${i}`), birthRaw = g(`childBirth${i}`), childGender = pick(g(`childGender${i}`), ["MALE", "FEMALE"] as const);
    if (!name && !birthRaw && !childGender) continue; // an empty row
    text(errors, `childName${i}`, name, { required: true, max: 120, name: true });
    const birth = date(errors, `childBirth${i}`, birthRaw, { required: true, now });
    children.push({ name, birth, gender: childGender });
  }

  if (!checked(f.get("consent"))) errors.consent = "form.error.consent";
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data: { applicant, spouse, children } };
}

/** One entry per person with a full birth date (applicant, spouse, each child). */
export function birthdaysOf(d: MembershipInput): { kind: "APPLICANT" | "SPOUSE" | "CHILD"; position: number; month: number; day: number }[] {
  const out: { kind: "APPLICANT" | "SPOUSE" | "CHILD"; position: number; month: number; day: number }[] = [];
  const add = (kind: "APPLICANT" | "SPOUSE" | "CHILD", position: number, birth: PartialDate) => {
    const md = monthDay(birth);
    if (md) out.push({ kind, position, month: md.month, day: md.day });
  };
  add("APPLICANT", 0, d.applicant.birth);
  if (d.spouse) add("SPOUSE", 0, d.spouse.birth);
  d.children.forEach((c, i) => add("CHILD", i, c.birth));
  return out;
}

export type { FieldErrors };
