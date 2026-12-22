// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { Confirmation } from "@/app/[locale]/membership/sent/Confirmation.client";

const text = { title: "Thank you", received: "Received.", expired: "No longer available", formLink: "Membership", download: { button: "Download", note: "30 minutes" } };
const at = (hash: string) => {
  window.location.hash = hash;
  return render(<Confirmation locale="en" text={text} />).container;
};
afterEach(cleanup);

describe("membership confirmation page (UAT item 5)", () => {
  it("offers the download for a token, posting it in the body, never in an address", () => {
    const c = at("id.123.sig");
    const form = c.querySelector("form")!;
    expect(form.getAttribute("method")).toBe("post");
    expect(form.getAttribute("action")).toBe("/api/membership/pdf");
    expect(c.querySelector<HTMLInputElement>("input[name=token]")!.value).toBe("id.123.sig");
    expect(c.textContent).toContain("Received.");
  });
  it("shows no download when there is nothing to give, when expired, or when opened directly", () => {
    expect(at("sent").querySelector("form")).toBeNull();
    cleanup();
    const expired = at("expired");
    expect(expired.textContent).toContain("No longer available");
    expect(expired.querySelector("form")).toBeNull();
    cleanup();
    const bare = at("");
    expect(bare.textContent).not.toContain("Received.");
    expect(bare.querySelector("a")!.getAttribute("href")).toBe("/en/membership");
  });
});
