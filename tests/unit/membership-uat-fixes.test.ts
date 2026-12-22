import { describe, expect, it } from "vitest";
import { parseMembership } from "@/server/membership/validation";
import { spaceCountryCode, validPhone } from "@/lib/phone";

const NOW = new Date("2026-12-21T10:00:00Z");
function form(extra: Record<string, string> = {}) {
  const f = new FormData();
  const base: Record<string, string> = {
    name: "Samuel Test", gender: "MALE", marital: "SINGLE", homeAddress: "1 Example Road, Nagercoil, India", kuwaitResidence: "Salmiya", phoneMobile: "+965 5000 0000", email: "samuel@nltag.test", birth: "09/03/1985", consent: "on",
  };
  for (const [k, v] of Object.entries({ ...base, ...extra })) f.set(k, v);
  return f;
}
const errorsOf = (extra: Record<string, string>) => {
  const r = parseMembership(form(extra), NOW);
  return r.ok ? {} : r.errors;
};

describe("UAT 1: names", () => {
  it("accepts real names, Tamil included", () => {
    for (const n of ["Mary-Ann O'Neil", "Dr. John K. Mathew", "அருள் குமார்", "செல்வி ஜெயா", "Aarti ʼSharma"]) {
      expect(errorsOf({ name: n }).name, n).toBeUndefined();
    }
  });
  it("rejects digits and special characters in every name field", () => {
    for (const n of ["Sam3", "Sam@home", "Sam_", "<b>Sam</b>", "$am", "Sam / Ruth", "1234"]) {
      expect(errorsOf({ name: n }).name, n).toBe("form.error.name");
      expect(errorsOf({ marital: "MARRIED", spouseName: n }).spouseName, n).toBe("form.error.name");
      expect(errorsOf({ childName1: n, childBirth1: "01/01/2015" }).childName1, n).toBe("form.error.name");
    }
  });
  it("the husband / wife name is optional when Married", () => {
    expect(errorsOf({ marital: "MARRIED" }).spouseName).toBeUndefined();
    const r = parseMembership(form({ marital: "MARRIED", spouseName: "" }), NOW);
    expect(r.ok && r.data.spouse?.name).toBe("");
  });
  it("a child row that was started still needs a name and a birth date", () => {
    expect(errorsOf({ childName1: "Joshua" }).childBirth1).toBe("form.errorRequired");
    expect(errorsOf({ childBirth1: "01/01/2015" }).childName1).toBe("form.errorRequired");
  });
});

describe("UAT 3: phone numbers", () => {
  it("counts digits: 6 to 15", () => {
    expect(validPhone("+965 5000 0000")).toBe(true);
    expect(validPhone("+91 98765 43210")).toBe(true);
    expect(validPhone("+123456789012345")).toBe(true); // 15 digits
    expect(validPhone("+1234567890123456")).toBe(false); // 16 digits
    expect(validPhone("12345")).toBe(false);
    expect(errorsOf({ phoneMobile: "1234567890123456789" }).phoneMobile).toBe("form.error.phone");
    expect(errorsOf({ phoneMobile: "+1 2345 6789 0123 456" }).phoneMobile).toBe("form.error.phone"); // 17 digits, spaces do not hide them
    expect(errorsOf({ phoneHome: "1234567890123456" }).phoneHome).toBe("form.error.phone");
    expect(errorsOf({ phoneHome: "" }).phoneHome).toBeUndefined(); // optional
  });
  it("puts a space after a known country code and leaves everything else as typed", () => {
    expect(spaceCountryCode("+96550000000")).toBe("+965 50000000");
    expect(spaceCountryCode("+919876543210")).toBe("+91 9876543210");
    expect(spaceCountryCode("+965 50000000")).toBe("+965 50000000");
    expect(spaceCountryCode("50000000")).toBe("50000000");
    expect(spaceCountryCode("+999123456")).toBe("+999123456");
    const r = parseMembership(form({ phoneMobile: "+96550000000" }), NOW);
    expect(r.ok && r.data.applicant.phoneMobile).toBe("+965 50000000");
  });
});

describe("UAT 4: emoji", () => {
  it("rejects emoji in names, contact and address fields; keeps digits and punctuation in addresses", () => {
    for (const e of ["😀", "👍🏽", "❤️", "🇰🇼", "1️⃣", "👨‍👩‍👧"]) {
      expect(errorsOf({ name: `Sam ${e}` }).name, e).toBe("form.error.emoji");
      expect(errorsOf({ homeAddress: `Road ${e}` }).homeAddress, e).toBe("form.error.emoji");
      expect(errorsOf({ kuwaitResidence: `Block 4 ${e}` }).kuwaitResidence, e).toBe("form.error.emoji");
      expect(errorsOf({ phoneMobile: `+965 5000 ${e}` }).phoneMobile, e).toBe("form.error.phone");
      expect(errorsOf({ email: `sam${e}@nltag.test` }).email, e).toBe("form.error.email");
    }
    expect(errorsOf({ homeAddress: "Flat 4/B, 12th Cross St., Nagercoil - 629001 (Tamil Nadu)" }).homeAddress).toBeUndefined();
  });
});
