import { isProductionDeployment } from "../forms/mode";
import { can, type Principal } from "../policy/permissions";

/**
 * Feature switch for the membership application form (owner approval 21 Dec 2026). Its own switch,
 * separate from NLTAG_PUBLIC_FORMS, so turning membership on can never open the prayer, contact,
 * testimony or gallery features (which stay off in production). Pure: no I/O.
 *
 *   NLTAG_MEMBERSHIP_FORM unset / anything else → "off"     form, admin screens and role are 404
 *   NLTAG_MEMBERSHIP_FORM=1                     → "public"  open to everyone (needs migration 0005)
 *   NLTAG_MEMBERSHIP_FORM=staff                 → "staff"   staging test mode: open only to a signed-in
 *                                                           account with a staff role (`staff.portal`)
 *
 * "staff" is never honoured in production: it resolves to "off" there and the configuration guard
 * refuses to run the server. The form also needs NLTAG_DATA_KEY (encryption at rest) and
 * NLTAG_CHURCH_INBOX (where the PDF is sent); without them it says "not available yet" (fail closed).
 */
export type MembershipMode = "off" | "public" | "staff";
type Env = Record<string, string | undefined>;

export function membershipMode(env: Env = process.env): MembershipMode {
  const v = (env.NLTAG_MEMBERSHIP_FORM ?? "").trim();
  if (v === "1") return "public";
  if (v === "staff") return isProductionDeployment(env) ? "off" : "staff";
  return "off";
}

/** The tables (migration 0005) are in use: the staff screens and the Membership Team role. */
export const membershipConfigured = (env: Env = process.env) => membershipMode(env) !== "off";

/** May this viewer see the form page and submit it now? (Data key and inbox are checked by the service.) */
export function membershipOpenTo(viewer: Principal, env: Env = process.env): boolean {
  const mode = membershipMode(env);
  if (mode === "public") return true;
  if (mode === "staff") return viewer.kind === "user" && can(viewer, "staff.portal");
  return false;
}

export function membershipConfigProblem(env: Env = process.env): string | null {
  if ((env.NLTAG_MEMBERSHIP_FORM ?? "").trim() === "staff" && isProductionDeployment(env)) {
    return "NLTAG_MEMBERSHIP_FORM: 'staff' is a staging-only test mode and is not allowed in production";
  }
  return null;
}
