import { describe, expect, it } from "vitest";
import { formLabels, splitFirstSentence } from "../../src/app/[locale]/_components/forms/copy";
import { t } from "@/content/ui-strings";

describe("form confirmation text", () => {
  it("does not repeat the opening words in the title and the body", () => {
    expect(splitFirstSentence("Thank you. Your message has been sent to the church.")).toEqual({
      title: "Thank you",
      rest: "Your message has been sent to the church.",
    });
  });
  it("keeps a single sentence whole", () => {
    expect(splitFirstSentence("Received").rest).toBe("Received");
  });
  it("keeps every word of the approved text, in both languages, for all three forms", () => {
    for (const locale of ["en", "ta"] as const) {
      for (const key of ["prayer.received", "contactForm.received", "testimonyForm.received"] as const) {
        const full = t(key, locale);
        const l = formLabels(locale, "prayer.submit", key);
        expect(`${l.receivedTitle}. ${l.received}`, `${key} ${locale}`).toBe(full);
      }
    }
  });
});

describe("privacy link under the forms", () => {
  it("has a label in both languages (Tamil is draft-review until the owner approves it)", () => {
    expect(formLabels("en", "prayer.submit", "prayer.received").privacyLink).toBe("How we use your details");
    expect(formLabels("ta", "prayer.submit", "prayer.received").privacyLink.length).toBeGreaterThan(0);
  });
});

describe("consent wording matches the privacy page draft (12-month retention, D9 proposed)", () => {
  it("prayer consent and contact notice state the retention in both languages", () => {
    expect(t("prayer.consent", "en")).toMatch(/12 months/);
    expect(t("prayer.consent", "ta")).toMatch(/12/);
    expect(t("contactForm.privacy", "en")).toMatch(/12 months/);
    expect(t("contactForm.privacy", "ta")).toMatch(/12/);
  });
});

describe("testimony publication consent", () => {
  it("says the author can ask for removal, in both languages", () => {
    expect(t("testimonyForm.consentPublish", "en")).toMatch(/ask for it to be removed at any time/);
    expect(t("testimonyForm.consentPublish", "ta")).toMatch(/எப்போது வேண்டுமானாலும்/);
  });
});
