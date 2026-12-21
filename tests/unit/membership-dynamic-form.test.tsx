// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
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
