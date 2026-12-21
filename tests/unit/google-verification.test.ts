// @vitest-environment node
import { readFileSync } from "node:fs";

describe("Google Search Console ownership file (owner supplied, 10 Dec 2026)", () => {
  it("is served from public/ with the exact content Google expects", () => {
    const body = readFileSync("public/google1ca81fdced7b83d6.html", "utf8");
    expect(body).toBe("google-site-verification: google1ca81fdced7b83d6.html");
  });
});
