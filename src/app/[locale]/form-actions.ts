"use server";

import { issueDownloadToken, nextFormToken } from "@/server/forms/protection";
import { submitContact, submitPrayer, submitTestimony, type SubmitResult } from "@/server/forms/service";
import { submitMembership } from "@/server/membership/service";
import { formsViewer } from "@/server/forms/viewer";
import { log } from "@/server/security/log";
import type { Principal } from "@/server/policy/permissions";
import type { PublicFormState } from "./_components/forms/form-state";

/**
 * Public form submissions (server actions; Next.js checks the Origin header, so other sites cannot
 * post them). Every rule is in src/server/forms, including who may submit (staff-only mode refuses
 * visitors and accounts without a staff role even when the action is posted directly). Personal
 * data is never logged.
 */
type Submit = (locale: "ta" | "en", f: FormData, now: number, viewer: Principal) => Promise<SubmitResult>;

const KEEP: Record<string, readonly string[]> = {
  prayer: ["name", "contact", "body"],
  contact: ["name", "email", "phone", "phoneCountry", "subject", "message"],
  testimony: ["title", "body", "display", "name", "contact"],
  membership: [
    "name", "gender", "marital", "homeAddress", "kuwaitResidence", "phoneHome", "phoneMobile", "phoneHomeCountry", "phoneMobileCountry", "email", "birth", "salvation", "baptized", "holySpirit", "spouseName", "spouseMarriage", "spouseBirth",
    ...[1, 2, 3, 4, 5, 6].flatMap((i) => [`childName${i}`, `childBirth${i}`, `childGender${i}`]),
  ],
};

async function handle(form: "prayer" | "contact" | "testimony" | "membership", submit: Submit, prev: PublicFormState, f: FormData): Promise<PublicFormState> {
  const locale = f.get("locale") === "en" ? "en" : "ta";
  const seq = prev.seq + 1;
  const token = nextFormToken(form, f.get("formToken"));
  const values = Object.fromEntries(KEEP[form]!.map((k) => [k, typeof f.get(k) === "string" ? String(f.get(k)).slice(0, 6000) : ""]));
  try {
    // Who is asking is checked here on every submission, not only on the page (staff-only mode).
    const r = await submit(locale, f, Date.now(), await formsViewer());
    if (r.kind === "received") return { status: "received", errors: {}, values: {}, token, seq, receipt: r.receipt && issueDownloadToken(r.receipt) };
    if (r.kind === "invalid") return { status: "invalid", errors: r.errors, values, token, seq };
    return { status: r.kind, errors: {}, values, token, seq };
  } catch (error) {
    log("error", "form.submit_failed", { form, error });
    return { status: "failed", errors: {}, values, token, seq };
  }
}

export async function prayerAction(prev: PublicFormState, f: FormData) {
  return handle("prayer", submitPrayer, prev, f);
}
export async function contactAction(prev: PublicFormState, f: FormData) {
  return handle("contact", submitContact, prev, f);
}
export async function testimonyAction(prev: PublicFormState, f: FormData) {
  return handle("testimony", submitTestimony, prev, f);
}
export async function membershipAction(prev: PublicFormState, f: FormData) {
  return handle("membership", submitMembership, prev, f);
}
