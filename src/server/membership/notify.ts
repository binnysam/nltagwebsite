import "server-only";
import type { RenderedEmail } from "../email/templates";

/**
 * Membership emails (owner approval 21 Dec 2026), English only until the Tamil wording is approved.
 *
 * To the church mailbox: the printable PDF is attached; the body holds no personal data. The PDF
 * itself is a copy outside the database, so staff delete it from the mailbox on the retention
 * schedule (docs/architecture/membership-application-form.md).
 *
 * To the applicant: fixed text only. Nothing the applicant typed is echoed (the address is
 * unverified, so the message must not be usable to send chosen text to a stranger).
 */
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function siteUrl(): string {
  try {
    return new URL(process.env.BETTER_AUTH_URL ?? "").origin;
  } catch {
    return "";
  }
}

export function renderMembershipNotification(pdf: Buffer, reference: string): RenderedEmail {
  const link = `${siteUrl()}/admin/membership`;
  return {
    subject: "New membership application (NLTAG website)",
    text: `A new membership application was received through the website. The printable form is attached as a PDF (reference ${reference}).\n\nFor privacy, the details are not repeated in this email. Church staff can open the application here:\n${link}\n\nThis PDF is a copy outside the website's database: delete it from the mailbox when the application is no longer needed (declined applications after 12 months).`,
    html: `<p>A new membership application was received through the website. The printable form is attached as a PDF (reference ${esc(reference)}).</p><p>For privacy, the details are not repeated in this email. <a href="${esc(link)}">Open the application</a>.</p><p>This PDF is a copy outside the website's database: delete it from the mailbox when the application is no longer needed (declined applications after 12 months).</p>`,
    attachments: [{ filename: `membership-application-${reference}.pdf`, content: pdf, contentType: "application/pdf" }],
  };
}

export function renderApplicantConfirmation(): RenderedEmail {
  const text = "Thank you. New Life Tamil AG Church, Kuwait has received your membership application. Our church team will contact you. If you did not submit this form, you can ignore this message.";
  return {
    subject: "We received your membership application",
    text,
    html: `<p>${esc(text)}</p>`,
  };
}
