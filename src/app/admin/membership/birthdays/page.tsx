import { notFound } from "next/navigation";
import { Button, DataTable, ListboxField } from "@/design-system/components";
import { Surface, Text } from "@/design-system/primitives";
import { birthdaysInMonth } from "@/server/membership/service";
import { membershipConfigured } from "@/server/membership/mode";
import { requireStaffPage } from "../../_lib/staff";
import { AdminShell } from "../../_components/AdminShell";
import { PageHead, one } from "../../_components/parts";
import styles from "../../admin.module.css";

export const metadata = { title: "Birthdays" };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const RELATION = { member: "Member", spouse: "Wife / husband", child: "Child" } as const;

/** Birthdays of the applicant, spouse and children in one month (membership.birthdays). Opening it is audited. */
export default async function BirthdaysPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!membershipConfigured()) notFound();
  const ctx = await requireStaffPage("membership.birthdays");
  const sp = await searchParams;
  const now = new Date();
  const asked = Number(one(sp.month));
  const month = asked >= 1 && asked <= 12 ? asked : now.getUTCMonth() + 1;
  const list = await birthdaysInMonth(ctx, month, now);
  return (
    <AdminShell ctx={ctx}>
      <PageHead title="Birthdays" lead="Members who applied online, with their wives, husbands and children. Declined applications are not listed. Wishes are sent by church staff." back={{ href: "/admin/membership", label: "All applications" }} />
      <form className={styles.filters} method="get" aria-label="Choose a month">
        <ListboxField id="month" name="month" label="Month" options={MONTHS.map((m, i) => ({ value: String(i + 1), label: m }))} defaultValue={String(month)} />
        <span />
        <Button type="submit" variant="secondary">Show</Button>
      </form>
      {list.length === 0 ? (
        <Surface><Text>No birthdays in {MONTHS[month - 1]}.</Text></Surface>
      ) : (
        <DataTable caption={`Birthdays in ${MONTHS[month - 1]}`} captionHidden>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Name</th>
              <th scope="col">Who</th>
              <th scope="col">Turns</th>
            </tr>
          </thead>
          <tbody>
            {list.map((b, i) => (
              <tr key={`${b.applicationId}-${i}`}>
                <th scope="row">{b.day} {MONTHS[month - 1]}</th>
                <td>{b.name}</td>
                <td>{RELATION[b.relation]}</td>
                <td>{b.turning ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </DataTable>
      )}
    </AdminShell>
  );
}
