// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Confirmation } from "@/app/[locale]/membership/sent/Confirmation.client";

const text = { page: "Membership application", thanks: "Thank you", received: "Received.", formLink: "Membership", home: "Back to home", download: { button: "Download", note: "30 minutes" } };
const at = (hash: string) => {
  window.location.hash = hash;
  return render(<Confirmation locale="en" text={text} />).container;
};
afterEach(cleanup);

describe("membership confirmation page (UAT item 5)", () => {
  it("offers the download for a token, posting it in the body, never in an address", () => {
    const token = "0f8fad5b-d9cb-469f-a165-70867728950e.1800000000000.sig_A-1";
    const c = at(token);
    const form = c.querySelector("form")!;
    expect(form.getAttribute("method")).toBe("post");
    expect(form.getAttribute("action")).toBe("/api/membership/pdf");
    expect(c.querySelector<HTMLInputElement>("input[name=token]")!.value).toBe(token);
    expect(c.textContent).toContain("Received.");
  });
  it("shows no download when there is nothing to give, and claims nothing for any other address", () => {
    const sent = at("sent");
    expect(sent.textContent).toContain("Received.");
    expect(sent.querySelector("form")).toBeNull();
    expect(sent.querySelector("h1")!.textContent).toBe("Thank you");
    for (const hash of ["", "expired", "anything", "id.123.sig"]) {
      cleanup();
      const c = at(hash);
      expect(c.textContent, hash).not.toContain("Received.");
      expect(c.textContent, hash).not.toContain("Thank you");
      expect(c.querySelector("form"), hash).toBeNull();
      expect(c.querySelector("a")!.getAttribute("href"), hash).toBe("/en/membership");
    }
  });
});
