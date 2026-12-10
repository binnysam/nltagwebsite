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
