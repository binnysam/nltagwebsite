import { notFound } from "next/navigation";
import { accountsEnabled } from "@/server/accounts-gate";
import { clientIp, getCurrentUser, mustEnrollTwoFactor } from "@/server/auth/session";
import { CmsError } from "@/server/cms/service";
import { applicationPdf } from "@/server/membership/service";
import { membershipConfigured } from "@/server/membership/mode";
import { can } from "@/server/policy/permissions";

export const dynamic = "force-dynamic";

/** Printable PDF of one application, for staff with membership.read_any only (audited; never cached). */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!membershipConfigured() || !accountsEnabled()) notFound();
  const me = await getCurrentUser(req.headers);
  if (!me || mustEnrollTwoFactor(me) || !can(me.principal, "staff.portal") || !can(me.principal, "membership.read_any")) notFound();
  const { id } = await params;
  try {
    const pdf = await applicationPdf({ actor: me, ip: clientIp(req.headers) }, id);
    return new Response(new Uint8Array(pdf), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="membership-application-${id.slice(0, 8)}.pdf"`, "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex, nofollow" },
    });
  } catch (e) {
    if (e instanceof CmsError) notFound();
    throw e;
  }
}
