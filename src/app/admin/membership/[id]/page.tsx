import { notFound } from "next/navigation";
import { Button, ButtonLink, ConfirmButton } from "@/design-system/components";
import { Heading, Surface, Text } from "@/design-system/primitives";
import { CmsError } from "@/server/cms/service";
import { getApplication } from "@/server/membership/service";
import { membershipConfigured } from "@/server/membership/mode";
import { displayDate } from "@/server/membership/validation";
import { can } from "@/server/policy/permissions";
import { membershipDeleteAction, membershipStatusAction } from "../../inbox-actions";
import { requireStaffPage } from "../../_lib/staff";
import { MEMBERSHIP_STATUS_LABEL } from "../../_lib/labels";
import { AdminShell } from "../../_components/AdminShell";
import { PageHead, ResultNotice, when, one } from "../../_components/parts";
import styles from "../../admin.module.css";

export const metadata = { title: "Membership application" };

const dash = (v: string) => v || "—";

export default async function MembershipDetail({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!membershipConfigured()) notFound();
  const ctx = await requireStaffPage("membership.read_any");
  const { id } = await params;
  const sp = await searchParams;
  let r;
  try {
    r = await getApplication(ctx, id);
  } catch (e) {
    if (e instanceof CmsError) notFound();
    throw e;
  }
  const a = r.data.applicant;
  const canDecide = can(ctx.actor.principal, "membership.decide");
  const rows: [string, string][] = [
    ["Name", a.name], ["Gender", a.gender === "MALE" ? "Male" : "Female"], ["Marital status", a.marital === "MARRIED" ? "Married" : "Single"],
    ["Home address (home country)", a.homeAddress], ["Residence in Kuwait", a.kuwaitResidence], ["Mobile", a.phoneMobile], ["Home phone", dash(a.phoneHome)], ["Email", a.email],
    ["Date of birth", displayDate(a.birth)], ["Salvation date", dash(displayDate(a.salvation))], ["Baptized date", dash(displayDate(a.baptized))], ["Holy Spirit received date", dash(displayDate(a.holySpirit))],
  ];
  return (
    <AdminShell ctx={ctx}>
      <PageHead
        title="Membership application"
        lead={`Received ${when(r.createdAt)} (Kuwait) · ${r.locale === "ta" ? "Tamil" : "English"} · ${MEMBERSHIP_STATUS_LABEL[r.status]}`}
        back={{ href: "/admin/membership", label: "All applications" }}
        actions={<ButtonLink href={`/admin/membership/${r.id}/pdf`} variant="secondary">Print form (PDF)</ButtonLink>}
      />
      <ResultNotice done={one(sp.done)} error={one(sp.error)} />
      <Surface>
        <Heading level={2} styleAs="h3">Applicant</Heading>
        <dl className={styles.facts}>
          {rows.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd className={styles.preserve}>{v}</dd></div>
          ))}
        </dl>
        <Heading level={2} styleAs="h3">Wife / husband</Heading>
        {r.data.spouse ? (
          <dl className={styles.facts}>
            <div><dt>Name</dt><dd>{dash(r.data.spouse.name)}</dd></div>
            <div><dt>Marriage date</dt><dd>{dash(displayDate(r.data.spouse.marriage))}</dd></div>
            <div><dt>Date of birth</dt><dd>{dash(displayDate(r.data.spouse.birth))}</dd></div>
          </dl>
        ) : (
          <Text>Not married.</Text>
        )}
        <Heading level={2} styleAs="h3">Children</Heading>
        {r.data.children.length ? (
          <ol className={styles.facts}>
            {r.data.children.map((c, i) => (
              <li key={i}>{c.name} · born {displayDate(c.birth)}{c.gender ? ` · ${c.gender === "MALE" ? "Male" : "Female"}` : ""}</li>
            ))}
          </ol>
        ) : (
          <Text>None listed.</Text>
        )}
      </Surface>
      <Text tone="secondary">Email to the church: {r.notifiedAt ? "sent" : "not sent"} · Confirmation to the applicant: {r.confirmedAt ? "sent" : "not sent"}</Text>
      {canDecide ? (
        <section className={styles.section} aria-labelledby="actions-h">
          <Heading level={2} styleAs="h3" id="actions-h">Decision</Heading>
          <div className={styles.workflow}>
            {(["ACCEPTED", "DECLINED"] as const).filter((s) => s !== r.status).map((s) => (
              <form key={s} action={membershipStatusAction}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="status" value={s} />
                <Button type="submit" variant="secondary">{s === "ACCEPTED" ? "Accept application" : "Decline application"}</Button>
              </form>
            ))}
            {can(ctx.actor.principal, "membership.delete") ? (
              <form action={membershipDeleteAction}>
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton label="Delete permanently" title="Delete this application?" message={<p>The application and its birthday entries are removed from the database and cannot be recovered. The copy (PDF) in the church mailbox is not removed: delete it there too. The audit log keeps only the fact that it was deleted.</p>} confirmLabel="Delete permanently" />
              </form>
            ) : null}
          </div>
        </section>
      ) : null}
    </AdminShell>
  );
}
