import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MapPlaceholder } from "@/app/[locale]/_components/MapPlaceholder";
import { churchMapLink } from "@/content/church";

describe("Contact map slot", () => {
  for (const locale of ["ta", "en"] as const) {
    it(`${locale}: keeps the placeholder and adds a plain Google Maps link that loads nothing`, () => {
      const { container } = render(<MapPlaceholder locale={locale} />);
      expect(container.querySelector("[data-map=placeholder]")).not.toBeNull();
      const link = screen.getByRole("link", { name: "Google Maps" });
      expect(link).toHaveAttribute("href", churchMapLink);
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
      expect(container.querySelector("iframe, script, img")).toBeNull();
    });
  }
});
