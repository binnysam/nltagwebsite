import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, ButtonLink, DataTable, ListboxField, StatusBadge } from "@/design-system/components";
import { Surface, Text } from "@/design-system/primitives";
import { MEMBERSHIP_STATUSES, type MembershipStatus } from "@/server/db/schema";
import { listApplications } from "@/server/membership/service";
import { membershipConfigured } from "@/server/membership/mode";
import { requireStaffPage } from "../_lib/staff";
import { MEMBERSHIP_STATUS_LABEL } from "../_lib/labels";
import { AdminShell } from "../_components/AdminShell";
import { InboxPager } from "../_components/InboxPager";
import { PageHead, ResultNotice, when, one } from "../_components/parts";
import styles from "../admin.module.css";

export const metadata = { title: "Membership applications" };

/**
 * Church Admin and Membership Team only (membership.read_any); everyone else gets 404. The list
 * shows the applicant's name (decrypted for this page; the listing is recorded in the audit log).
 * Opening an application, printing it and viewing birthdays are audited too.
 */
export default async function MembershipInbox({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!membershipConfigured()) notFound();
  const ctx = await requireStaffPage("membership.read_any");
  const sp = await searchParams;
  const status = (MEMBERSHIP_STATUSES as readonly string[]).includes(one(sp.status) ?? "") ? (one(sp.status) as MembershipStatus) : "";
  const data = await listApplications(ctx, { status, page: Number(one(sp.page) ?? 1) });
  return (
    <AdminShell ctx={ctx}>
      <PageHead
        title="Membership applications"
        lead="Readable only by the Church Admin and the Membership Team. Declined applications are due for deletion after 12 months. A copy of each form (PDF) is also in the church mailbox: delete it there on the same schedule."
        actions={<ButtonLink href="/admin/membership/birthdays" variant="secondary">Birthdays</ButtonLink>}
      />
      <ResultNotice done={one(sp.done)} error={one(sp.error)} />
      <form className={styles.filters} method="get" aria-label="Filter membership applications">
        <ListboxField id="status" name="status" label="Status" options={[{ value: "", label: "All" }, ...MEMBERSHIP_STATUSES.map((s) => ({ value: s, label: MEMBERSHIP_STATUS_LABEL[s] }))]} defaultValue={status} />
        <span />
        <Button type="submit" variant="secondary">Apply</Button>
      </form>
      {data.rows.length === 0 ? (
        <Surface><Text>No membership applications.</Text></Surface>
      ) : (
        <DataTable caption="Membership applications" captionHidden>
          <thead>
            <tr>
              <th scope="col">Received (Kuwait)</th>
              <th scope="col">Name</th>
              <th scope="col">Language</th>
              <th scope="col">Status</th>
              <th scope="col">Email to church</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.id}>
                <th scope="row"><Link className={styles.rowLink} href={`/admin/membership/${r.id}`}>{when(r.createdAt)}</Link></th>
                <td>{r.name}</td>
                <td>{r.locale === "ta" ? "Tamil" : "English"}</td>
                <td>
                  {MEMBERSHIP_STATUS_LABEL[r.status]}
                  {r.dueForDeletion ? <> <StatusBadge tone="warning">Due for deletion</StatusBadge></> : null}
                </td>
                <td className={styles.meta}>{r.notifiedAt ? "Sent" : "Not sent"}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
      <InboxPager base="/admin/membership" page={data.page} total={data.total} pageSize={data.pageSize} query={{ status }} />
    </AdminShell>
  );
}
