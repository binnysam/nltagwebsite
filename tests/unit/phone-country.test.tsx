// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { EnhancedForm as MembershipForm } from "@/app/[locale]/_components/forms/EnhancedForm.client";
import type { FieldSpec } from "@/app/[locale]/_components/forms/PublicForm.client";
import { formErrorText, formLabels } from "@/app/[locale]/_components/forms/copy";
import { maxNationalDigits, numberProblem, readNumber } from "@/lib/phone-country";
import { parseMembership } from "@/server/membership/validation";

describe("country phone rules", () => {
  it("limits the national number per country, without the calling code", () => {
    expect([maxNationalDigits("KW"), maxNationalDigits("IN"), maxNationalDigits("LK")]).toEqual([8, 10, 9]);
    expect(numberProblem("50000000", "KW")).toBeNull();
    expect(numberProblem("5000000", "KW")).toBe("incomplete");
    expect(numberProblem("500000000", "KW")).toBe("tooLong");
    expect(numberProblem("12345678", "KW")).toBe("invalid");
    expect(numberProblem("9876543210", "IN")).toBeNull();
  });
  it("reads pasted forms: +code, 00code, a domestic leading 0, the code without +", () => {
    expect(readNumber("+91 98765 43210", "KW")).toEqual({ country: "IN", national: "9876543210" });
    expect(readNumber("0096550000000", "IN")).toEqual({ country: "KW", national: "50000000" });
    expect(readNumber("09876543210", "IN")).toEqual({ country: "IN", national: "9876543210" });
    expect(readNumber("96550000000", "KW")).toEqual({ country: "KW", national: "50000000" });
  });
  it("the server applies the same rules and stores one string", () => {
    const run = (extra: Record<string, string>) => {
      const f = new FormData();
      for (const [k, v] of Object.entries({ name: "Test", gender: "MALE", marital: "SINGLE", homeAddress: "x road", kuwaitResidence: "Salmiya", email: "a@nltag.test", birth: "09/03/1985", consent: "on", phoneMobileCountry: "KW", ...extra })) f.set(k, v);
      return parseMembership(f, new Date("2026-12-22T00:00:00Z"));
    };
    const ok = run({ phoneMobile: "50000000", phoneHome: "9876543210", phoneHomeCountry: "IN" });
    expect(ok.ok && [ok.data.applicant.phoneMobile, ok.data.applicant.phoneHome]).toEqual(["+965 50000000", "+91 9876543210"]);
    for (const [v, key] of [["5000000", "form.error.phoneIncomplete"], ["500000001", "form.error.phoneTooLong"], ["12345678", "form.error.phone"], ["5000abcd", "form.error.phone"], ["", "form.errorRequired"]] as const) {
      const r = run({ phoneMobile: v });
      expect(!r.ok && r.errors.phoneMobile, v).toBe(key);
    }
  });
});

const labels = { country: "Country code", search: "Search country", none: "No country found", incomplete: "Incomplete", tooLong: "Too many digits", invalid: "Invalid" };
const fields: FieldSpec[] = [
  { kind: "select", name: "gender", label: "Gender", defaultValue: "", options: [{ value: "", label: "Choose" }, { value: "MALE", label: "Male" }, { value: "FEMALE", label: "Female" }] },
  { kind: "phone", name: "phoneMobile", label: "Mobile", required: true, labels },
];

describe("country dropdown and phone field", () => {
  afterEach(cleanup);
  const setup = () => {
    let posted: FormData | undefined, n = 0;
    const r = render(
      <MembershipForm
        id="m" locale="en" initialToken="t" fields={fields} noNativeValidation
        action={async (_p, f) => { posted = f; return { status: "invalid", errors: {}, values: {}, token: "t", seq: ++n }; }}
        labels={formLabels("en", "membership.submit", "membership.received")} errorText={formErrorText("en")}
      />,
    );
    return { ...r, posted: () => posted! };
  };
  const number = () => screen.getByLabelText(/^Mobile/, { selector: "input" }) as HTMLInputElement;
  const type = (v: string) => fireEvent.change(number(), { target: { value: v } });
  const country = () => screen.getByRole("combobox", { name: /Country code/ });

  it("refuses digits beyond the country's maximum and explains an incomplete number", () => {
    setup();
    type("50000000");
    type("500000001");
    expect(number().value).toBe("50000000");
    expect(screen.getByText("Too many digits")).toBeTruthy();
    type("5000");
    fireEvent.blur(number());
    expect(screen.getByText("Incomplete")).toBeTruthy();
  });

  it("searches and picks a country by keyboard, and keeps every choice after a failed send", async () => {
    const r = setup();
    fireEvent.keyDown(country(), { key: "ArrowDown" });
    const search = screen.getByRole("combobox", { name: "Search country" });
    fireEvent.change(search, { target: { value: "india" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(country().textContent).toContain("+91");
    type("9876543210");
    const gender = screen.getByRole("combobox", { name: /Gender/ });
    fireEvent.keyDown(gender, { key: "ArrowDown" });
    fireEvent.keyDown(gender, { key: "End" });
    fireEvent.keyDown(gender, { key: "Enter" });
    for (let i = 0; i < 2; i++) {
      await act(async () => { fireEvent.submit(r.container.querySelector("form")!); });
      expect([r.posted().get("gender"), r.posted().get("phoneMobileCountry"), r.posted().get("phoneMobile")]).toEqual(["FEMALE", "IN", "9876543210"]);
      expect(number().value).toBe("9876543210");
      expect(country().textContent).toContain("+91");
      expect(gender.textContent).toContain("Female");
    }
  });
});
