import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Notice } from "@/design-system/components";
import { Container, Section } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { issueFormToken } from "@/server/forms/protection";
import { formAvailable } from "@/server/forms/service";
import { formsViewer } from "@/server/forms/viewer";
import { membershipOpenTo } from "@/server/membership/mode";
import { MAX_CHILDREN } from "@/server/membership/validation";
import { membershipAction } from "../form-actions";
import { PublicShell } from "../_components/PublicShell";
import { PageHead } from "../_components/sections";
import { PublicForm, type FieldSpec } from "../_components/forms/PublicForm.client";
import { formErrorText, formLabels } from "../_components/forms/copy";
import { pageMetadata } from "../_components/site";

type Props = { params: Promise<{ locale: Locale }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(locale, "membership", { title: t("membership.title", locale), description: t("membership.lead", locale) });
}

/**
 * Membership application form (owner approval 21 Dec 2026), the online version of the church's
 * paper form. Stored encrypted, read only by the Church Admin and the Membership Team, the PDF goes
 * to the church mailbox (src/server/membership). Off (404) unless NLTAG_MEMBERSHIP_FORM allows it.
 */
export default async function MembershipPage({ params }: Props) {
  const { locale } = await params;
  await connection(); // the form token carries the time the page was served
  const viewer = await formsViewer();
  if (!membershipOpenTo(viewer)) notFound();
  const available = formAvailable("membership", viewer);
  const T = (k: Parameters<typeof t>[0]) => t(k, locale);
  const gender = (name: string, label: string): FieldSpec => ({
    kind: "select", name, label, defaultValue: "",
    options: [{ value: "", label: T("membership.choose") }, { value: "MALE", label: T("membership.gender.male") }, { value: "FEMALE", label: T("membership.gender.female") }],
  });
  const fields: FieldSpec[] = [
    { kind: "heading", label: T("membership.section.you") },
    { kind: "text", name: "name", label: T("membership.field.name"), required: true, maxLength: 120, autoComplete: "name" },
    gender("gender", T("membership.field.gender")),
    { kind: "select", name: "marital", label: T("membership.field.marital"), defaultValue: "", options: [{ value: "", label: T("membership.choose") }, { value: "MARRIED", label: T("membership.marital.married") }, { value: "SINGLE", label: T("membership.marital.single") }] },
    { kind: "textarea", name: "homeAddress", label: T("membership.field.homeAddress"), hint: T("membership.field.homeAddressHint"), required: true, maxLength: 500, rows: 3 },
    { kind: "textarea", name: "kuwaitResidence", label: T("membership.field.kuwaitResidence"), hint: T("membership.field.kuwaitResidenceHint"), required: true, maxLength: 300, rows: 2 },
    { kind: "tel", name: "phoneMobile", label: T("membership.field.phoneMobile"), required: true, maxLength: 20, autoComplete: "tel" },
    { kind: "tel", name: "phoneHome", label: T("membership.field.phoneHome"), maxLength: 20 },
    { kind: "email", name: "email", label: T("membership.field.email"), required: true, maxLength: 254, autoComplete: "email" },
    { kind: "text", name: "birth", label: T("membership.field.birth"), hint: T("membership.dateHint"), required: true, maxLength: 10, autoComplete: "bday" },
    { kind: "text", name: "salvation", label: T("membership.field.salvation"), hint: T("membership.eventDateHint"), maxLength: 10 },
    { kind: "text", name: "baptized", label: T("membership.field.baptized"), hint: T("membership.eventDateHint"), maxLength: 10 },
    { kind: "text", name: "holySpirit", label: T("membership.field.holySpirit"), hint: T("membership.eventDateHint"), maxLength: 10 },
    { kind: "heading", label: T("membership.section.spouse") },
    { kind: "text", name: "spouseName", label: T("membership.field.name"), maxLength: 120 },
    { kind: "text", name: "spouseMarriage", label: T("membership.field.marriage"), hint: T("membership.eventDateHint"), maxLength: 10 },
    { kind: "text", name: "spouseBirth", label: T("membership.field.birth"), hint: T("membership.dateHint"), maxLength: 10 },
    { kind: "heading", label: T("membership.section.children") },
    ...Array.from({ length: MAX_CHILDREN }, (_, i) => i + 1).flatMap((n): FieldSpec[] => [
      { kind: "heading", label: T("membership.child").replace("{n}", String(n)) },
      { kind: "text", name: `childName${n}`, label: T("membership.field.name"), maxLength: 120 },
      { kind: "text", name: `childBirth${n}`, label: T("membership.field.birth"), hint: T("membership.dateHint"), maxLength: 10 },
      gender(`childGender${n}`, T("membership.field.gender")),
    ]),
    { kind: "heading", label: T("membership.section.declaration") },
    { kind: "checkbox", name: "consent", label: T("membership.consent"), required: true },
  ];
  return (
    <PublicShell locale={locale} route="membership">
      <PageHead title={T("membership.title")} lead={T("membership.lead")} />
      <Container>
        <Section aria-label={T("membership.title")}>
          {available ? (
            <PublicForm
              id="membership"
              locale={locale}
              action={membershipAction}
              initialToken={issueFormToken("membership")}
              labels={formLabels(locale, "membership.submit", "membership.received")}
              errorText={formErrorText(locale)}
              fields={fields}
            />
          ) : (
            <Notice tone="info" title={T("form.unavailable")} />
          )}
        </Section>
      </Container>
    </PublicShell>
  );
}
