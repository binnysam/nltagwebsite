import { describe, expect, it } from "vitest";
import { launchPage } from "@/content/launch-content";

describe("launch contact page", () => {
  it("shows the venue as NECK, Kuwait with no street address, in both languages", () => {
    expect(launchPage("contact", "en")?.bodyMd).toContain("- **Address:** NECK, Kuwait");
    expect(launchPage("contact", "ta")?.bodyMd).toContain("- **முகவரி:** NECK, குவைத்");
  });
});
