// @vitest-environment node
import { describe, expect, it } from "vitest";
import { renderMembershipPdf, scriptRuns, displayDate } from "@/server/membership/pdf";
import type { MembershipInput } from "@/server/membership/validation";

const sample: MembershipInput = {
  applicant: {
    name: "சாமுவேல் Samuel", gender: "MALE", marital: "MARRIED", homeAddress: "12, Example Street, Nagercoil, Tamil Nadu, India", kuwaitResidence: "Salmiya, Kuwait",
    phoneHome: "", phoneMobile: "+965 5000 0000", email: "applicant@nltag.test", birth: "1985-03-09", salvation: "2001", baptized: "2003-05", holySpirit: "",
  },
  spouse: { name: "ரூத் Ruth", marriage: "2012-06-10", birth: "1988-11-02" },
  children: [{ name: "Joshua", birth: "2014-08-20", gender: "MALE" }, { name: "எஸ்தர்", birth: "2017-01-05", gender: "FEMALE" }],
};

describe("membership PDF", () => {
  it("splits Tamil and Latin runs", () => {
    expect(scriptRuns("சாமுவேல் Samuel.")).toEqual([{ text: "சாமுவேல்", tamil: true }, { text: " Samuel.", tamil: false }]);
    expect(scriptRuns("abc")).toEqual([{ text: "abc", tamil: false }]);
  });
  it("formats partial dates", () => {
    expect(displayDate("1985-03-09")).toBe("09/03/1985");
    expect(displayDate("2003-05")).toBe("05/2003");
    expect(displayDate("2001")).toBe("2001");
    expect(displayDate("")).toBe("");
  });
  it("renders a valid one-page PDF with Tamil text", async () => {
    const pdf = await renderMembershipPdf(sample, { id: "abcdef12-0000", submittedAt: new Date("2026-12-21T10:00:00Z") });
    expect(pdf.subarray(0, 5).toString()).toBe("%PDF-");
    expect(pdf.length).toBeGreaterThan(5_000);
    expect(pdf.toString("latin1")).toContain("/Count 1");
    if (process.env.PDF_SAMPLE_OUT) (await import("node:fs")).writeFileSync(process.env.PDF_SAMPLE_OUT, pdf);
  });
});
