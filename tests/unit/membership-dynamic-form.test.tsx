// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { PublicForm, type FieldSpec } from "@/app/[locale]/_components/forms/PublicForm.client";
import { formErrorText, formLabels } from "@/app/[locale]/_components/forms/copy";
import { initialFormState } from "@/app/[locale]/_components/forms/form-state";

const dl = { open: "Choose a date", dialog: "Calendar", previousMonth: "Previous", nextMonth: "Next", month: "Month", year: "Year", close: "Close" };
const married = { field: "marital", equals: "MARRIED" };
const fields: FieldSpec[] = [
  { kind: "select", name: "marital", label: "Marital status", defaultValue: "", options: [{ value: "", label: "Select" }, { value: "MARRIED", label: "Married" }, { value: "SINGLE", label: "Single" }] },
  { kind: "text", name: "spouseName", label: "Spouse name", maxLength: 100, showWhen: married },
  { kind: "heading", label: "Children", showWhen: married },
  {
    kind: "repeat", max: 3, showWhen: married, itemLabel: "Child {n}", addFirst: "Add a child", addMore: "Add more", remove: "Remove",
    fields: [{ kind: "text", name: "childName", label: "Name", maxLength: 100 }, { kind: "date", name: "childBirth", label: "Born", labels: dl }],
  },
];
const setup = () =>
  render(
    <PublicForm
      id="m" locale="en" initialToken="t" fields={fields}
      action={async () => initialFormState("t")}
      labels={formLabels("en", "membership.submit", "membership.received")} errorText={formErrorText("en")}
    />,
  );
const names = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLInputElement>("input[name^=child]")).map((i) => i.name);

describe("membership form: conditional and repeated fields", () => {
  it("shows the spouse and children only when Married, starting with one child", () => {
    const { container } = setup();
    expect(screen.queryByText("Spouse name")).toBeNull();
    expect(screen.queryByText("Children")).toBeNull();
    fireEvent.change(screen.getByLabelText("Marital status"), { target: { value: "MARRIED" } });
    expect(screen.getByLabelText(/Spouse name/)).toBeTruthy();
    expect(names(container)).toEqual(["childName1", "childBirth1"]);
    fireEvent.change(screen.getByLabelText("Marital status"), { target: { value: "SINGLE" } });
    expect(container.querySelector("input[name=spouseName]")).toBeNull();
    expect(names(container)).toEqual([]);
  });

  it("adds up to the limit, removes any one, and keeps names in order", () => {
    const { container } = setup();
    fireEvent.change(screen.getByLabelText("Marital status"), { target: { value: "MARRIED" } });
    fireEvent.click(screen.getByText("Add more"));
    fireEvent.click(screen.getByText("Add more"));
    expect(names(container)).toEqual(["childName1", "childBirth1", "childName2", "childBirth2", "childName3", "childBirth3"]);
    expect(screen.queryByText("Add more")).toBeNull(); // limit reached
    const second = container.querySelector<HTMLInputElement>("input[name=childName2]")!;
    fireEvent.change(second, { target: { value: "Second" } });
    fireEvent.click(screen.getByText("Remove (Child 1)"));
    expect(names(container)).toEqual(["childName1", "childBirth1", "childName2", "childBirth2"]);
    expect(container.querySelector<HTMLInputElement>("input[name=childName1]")!.value).toBe("Second"); // typed text kept
    fireEvent.click(screen.getByText("Remove (Child 1)"));
    fireEvent.click(screen.getByText("Remove (Child 1)"));
    expect(names(container)).toEqual([]);
    expect(screen.getByText("Add a child")).toBeTruthy();
  });
});

// UAT 22 Dec 2026 (items 2, 6, 7, 8): what a failed send must not lose, and when old messages go.
describe("membership form: after a failed send", () => {
  const sel = (opts: [string, string][]) => opts.map(([value, label]) => ({ value, label }));
  const uat: FieldSpec[] = [
    { kind: "text", name: "name", label: "Full name", required: true, maxLength: 50 },
    { kind: "select", name: "gender", label: "Gender", defaultValue: "", options: sel([["", "Choose"], ["MALE", "Male"], ["FEMALE", "Female"]]) },
    { kind: "select", name: "marital", label: "Marital status", defaultValue: "", options: sel([["", "Choose"], ["MARRIED", "Married"], ["SINGLE", "Single"]]) },
    { kind: "text", name: "spouseName", label: "Spouse name", maxLength: 50, showWhen: married },
    {
      kind: "repeat", max: 3, showWhen: married, itemLabel: "Child {n}", addFirst: "Add a child", addMore: "Add more", remove: "Remove",
      fields: [
        { kind: "text", name: "childName", label: "Child name", required: true, maxLength: 50 },
        { kind: "date", name: "childBirth", label: "Born", labels: dl },
        { kind: "select", name: "childGender", label: "Child gender", defaultValue: "", options: sel([["", "Choose"], ["MALE", "Male"], ["FEMALE", "Female"]]) },
      ],
    },
    { kind: "checkbox", name: "consent", label: "I agree", required: true },
  ];
  const errors = { name: "form.errorRequired", childName1: "form.errorRequired", consent: "form.error.consent" };
  const submitInvalid = async (locale: "en" | "ta" = "en") => {
    let n = 0;
    const r = render(
      <PublicForm
        id="m" locale={locale} initialToken="t" fields={uat} noNativeValidation
        // the server's answer: nothing kept, as the real action returns after a failed validation
        action={async () => ({ status: "invalid" as const, errors, values: {}, token: "t2", seq: ++n })}
        labels={formLabels(locale, "membership.submit", "membership.received")} errorText={formErrorText(locale)}
      />,
    );
    return r;
  };
  const choose = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
  const send = async (container: HTMLElement) => {
    await act(async () => { fireEvent.submit(container.querySelector("form")!); });
  };

  it("keeps the chosen gender, marital status and child gender (UAT 8, 2)", async () => {
    const { container } = await submitInvalid();
    choose("Gender", "FEMALE");
    choose("Marital status", "MARRIED");
    choose("Child gender", "MALE");
    await send(container);
    expect((screen.getByLabelText("Gender") as HTMLSelectElement).value).toBe("FEMALE");
    expect((screen.getByLabelText("Marital status") as HTMLSelectElement).value).toBe("MARRIED");
    expect((screen.getByLabelText("Child gender") as HTMLSelectElement).value).toBe("MALE");
    expect(screen.getByLabelText(/Spouse name/)).toBeTruthy(); // the section that depends on it is still there
    // and again: a second failed send still keeps them
    await send(container);
    expect((screen.getByLabelText("Gender") as HTMLSelectElement).value).toBe("FEMALE");
    expect((screen.getByLabelText("Child gender") as HTMLSelectElement).value).toBe("MALE");
  });

  it("a removed child's choices do not move to the next one", async () => {
    const { container } = await submitInvalid();
    choose("Marital status", "MARRIED");
    fireEvent.click(screen.getByText("Add more"));
    fireEvent.change(container.querySelector<HTMLSelectElement>("select[name=childGender1]")!, { target: { value: "FEMALE" } });
    fireEvent.change(container.querySelector<HTMLSelectElement>("select[name=childGender2]")!, { target: { value: "MALE" } });
    fireEvent.click(screen.getByText("Remove (Child 1)"));
    await send(container);
    expect(container.querySelector<HTMLSelectElement>("select[name=childGender1]")!.value).toBe("MALE");
  });

  it("hides a field's old error once it is filled, and keeps the others (UAT 6)", async () => {
    const { container } = await submitInvalid("ta");
    await send(container);
    const errs = () => Array.from(container.querySelectorAll("p[id$=-error]")).map((e) => e.id);
    expect(errs()).toContain("m-name-error");
    expect(errs()).toContain("m-consent-error");
    fireEvent.change(container.querySelector<HTMLInputElement>("input[name=name]")!, { target: { value: "அருள்" } });
    expect(errs()).not.toContain("m-name-error");
    expect(errs()).toContain("m-consent-error");
    fireEvent.click(container.querySelector<HTMLInputElement>("input[name=consent]")!);
    expect(errs()).not.toContain("m-consent-error");
    // emptied again: the message returns
    fireEvent.change(container.querySelector<HTMLInputElement>("input[name=name]")!, { target: { value: "" } });
    expect(errs()).toContain("m-name-error");
  });

  it("shows the checkbox message in Tamil and turns the browser's own bubble off (UAT 7)", async () => {
    const { container } = await submitInvalid("ta");
    expect(container.querySelector("form")!.noValidate).toBe(true);
    await send(container);
    expect(container.querySelector("#m-consent-error")!.textContent).toBe("தொடர இந்தப் பெட்டியைத் தேர்வு செய்யவும்.");
  });
});
