import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Notice } from "@/design-system/components";
import { Container } from "@/design-system/primitives";
import { t, type Locale } from "@/content/ui-strings";
import { issueFormToken } from "@/server/forms/protection";
import { formAvailable } from "@/server/forms/service";
import { formsViewer } from "@/server/forms/viewer";
import { membershipOpenTo } from "@/server/membership/mode";
import { MAX_CHILDREN } from "@/server/membership/validation";
import { membershipAction } from "../form-actions";
import { PublicShell } from "../_components/PublicShell";
import { Block, PageBand } from "../_components/bands";
import type { DateFieldLabels } from "@/design-system/components";
import type { FieldSpec, ShowWhen } from "../_components/forms/PublicForm.client";
import { EnhancedForm } from "../_components/forms/EnhancedForm.client";
import { downloadLabels, formErrorText, formLabels, phoneLabels } from "../_components/forms/copy";
import { pageMetadata } from "../_components/site";
import styles from "../_components/forms/form-page.module.css";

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
  const dl = (partial: boolean): DateFieldLabels => ({
    open: T("membership.date.open"), dialog: T("membership.date.dialog"), previousMonth: T("membership.date.previous"), nextMonth: T("membership.date.next"),
    month: T("membership.date.month"), year: T("membership.date.year"), close: T("membership.date.close"),
    ...(partial ? { monthOnly: T("membership.date.monthOnly"), yearOnly: T("membership.date.yearOnly") } : {}),
  });
  const date = (name: string, label: string, opts: { required?: boolean; partial?: boolean; autoComplete?: string; showWhen?: ShowWhen; full?: boolean; hint?: string } = {}): FieldSpec => ({
    kind: "date", name, label, labels: dl(Boolean(opts.partial)), ...opts,
  });
  const phone = phoneLabels(locale);
  const married: ShowWhen = { field: "marital", equals: "MARRIED" };
  const fields: FieldSpec[] = [
    { kind: "heading", label: T("membership.section.you"), text: T("membership.section.youHint") },
    { kind: "text", name: "name", label: T("membership.field.name"), required: true, maxLength: 120, autoComplete: "name", full: true },
    gender("gender", T("membership.field.gender")),
    { kind: "select", name: "marital", label: T("membership.field.marital"), defaultValue: "", options: [{ value: "", label: T("membership.choose") }, { value: "MARRIED", label: T("membership.marital.married") }, { value: "SINGLE", label: T("membership.marital.single") }] },
    { kind: "textarea", name: "homeAddress", label: T("membership.field.homeAddress"), hint: T("membership.field.homeAddressHint"), required: true, maxLength: 500, rows: 3 },
    { kind: "textarea", name: "kuwaitResidence", label: T("membership.field.kuwaitResidence"), hint: T("membership.field.kuwaitResidenceHint"), required: true, maxLength: 300, rows: 2 },
    { kind: "phone", name: "phoneMobile", label: T("membership.field.phoneMobile"), required: true, labels: phone },
    { kind: "phone", name: "phoneHome", label: T("membership.field.phoneHome"), labels: phone },
    { kind: "email", name: "email", label: T("membership.field.email"), required: true, maxLength: 254, autoComplete: "email", full: true },
    date("birth", T("membership.field.birth"), { required: true, autoComplete: "bday", full: true, hint: T("membership.dateHint") }),
    { kind: "heading", label: T("membership.section.faith"), text: T("membership.section.faithHint") },
    date("salvation", T("membership.field.salvation"), { partial: true }),
    date("baptized", T("membership.field.baptized"), { partial: true }),
    date("holySpirit", T("membership.field.holySpirit"), { partial: true, full: true }),
    { kind: "heading", label: T("membership.section.spouse"), showWhen: married },
    { kind: "text", name: "spouseName", label: T("membership.field.name"), maxLength: 120, showWhen: married, full: true },
    date("spouseMarriage", T("membership.field.marriage"), { partial: true, showWhen: married }),
    date("spouseBirth", T("membership.field.birth"), { showWhen: married }),
    { kind: "heading", label: T("membership.section.children"), showWhen: married },
    {
      kind: "repeat", max: MAX_CHILDREN, showWhen: married, itemLabel: T("membership.child"),
      addFirst: T("membership.child.addFirst"), addMore: T("membership.child.addMore"), remove: T("membership.child.remove"),
      fields: [
        { kind: "text", name: "childName", label: T("membership.field.name"), required: true, maxLength: 120 },
        { kind: "date", name: "childBirth", label: T("membership.field.birth"), required: true, labels: dl(false) },
        { kind: "select", name: "childGender", label: T("membership.field.gender"), defaultValue: "", options: [{ value: "", label: T("membership.choose") }, { value: "MALE", label: T("membership.gender.male") }, { value: "FEMALE", label: T("membership.gender.female") }] },
      ],
    },
    { kind: "heading", label: T("membership.section.declaration") },
    { kind: "checkbox", name: "consent", label: T("membership.consent"), required: true },
  ];
  return (
    <PublicShell locale={locale} route="membership">
      <PageBand title={T("membership.title")} lead={T("membership.lead")} />
      <Block tight label={T("membership.title")}>
        <Container className={styles.wide}>
          {available ? (
            <EnhancedForm
              id="membership"
              locale={locale}
              action={membershipAction}
              initialToken={issueFormToken("membership")}
              labels={formLabels(locale, "membership.submit", "membership.received")}
              errorText={formErrorText(locale)}
              fields={fields}
              noNativeValidation
              layout="sections"
              confirmation={{ url: `/${locale}/membership/sent`, download: downloadLabels(locale) }}
            />
          ) : (
            <Notice tone="info" title={T("form.unavailable")} />
          )}
        </Container>
      </Block>
    </PublicShell>
  );
}
