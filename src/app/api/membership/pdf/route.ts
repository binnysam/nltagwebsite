import { formsViewer } from "@/server/forms/viewer";
import { ownCopyPdf } from "@/server/membership/service";

export const dynamic = "force-dynamic";

/**
 * The applicant's own PDF copy, for the signed 30-minute token given after sending (the token is
 * the only permission: no cookie, no account). Anything else returns to the confirmation page.
 */
export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const locale = form?.get("locale") === "en" ? "en" : "ta";
  const copy = form ? await ownCopyPdf(form.get("token"), await formsViewer()) : null;
  if (!copy) return new Response(null, { status: 303, headers: { Location: `/${locale}/membership/sent?expired=1` } });
  return new Response(new Uint8Array(copy.pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="membership-application-${copy.id.slice(0, 8)}.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
