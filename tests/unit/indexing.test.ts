import { afterEach, describe, expect, it, vi } from "vitest";
import { deploymentKind, indexingAllowed } from "@/server/deployment/environment";
import { pageMetadata } from "@/app/[locale]/_components/site";

afterEach(() => vi.unstubAllEnvs());

describe("search-engine indexing (owner launch decision, 10 Dec 2026)", () => {
  it("is allowed on production only", () => {
    expect(indexingAllowed({ NODE_ENV: "production" })).toBe(true);
    expect(indexingAllowed({ NODE_ENV: "production", NLTAG_DEPLOYMENT: "staging" })).toBe(false);
    expect(indexingAllowed({ NODE_ENV: "development" })).toBe(false);
    expect(indexingAllowed({ NODE_ENV: "test" })).toBe(false);
    expect(indexingAllowed({})).toBe(false);
    expect(deploymentKind({ NODE_ENV: "production" })).toBe("production");
  });

  it("public pages are indexable on production, noindex on staging and local", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(pageMetadata("en", "sermons").robots).toEqual({ index: true, follow: true });
    expect(pageMetadata("ta", "home").robots).toEqual({ index: true, follow: true });
    vi.stubEnv("NLTAG_DEPLOYMENT", "staging");
    expect(pageMetadata("en", "sermons").robots).toEqual({ index: false, follow: false });
    vi.stubEnv("NLTAG_DEPLOYMENT", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(pageMetadata("en", "sermons").robots).toEqual({ index: false, follow: false });
  });

  it("testimonies are indexable on production (owner decision, 10 Dec 2026) and noindex on staging", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(pageMetadata("en", "testimonies").robots).toEqual({ index: true, follow: true });
    expect(pageMetadata("ta", "testimonies", { path: "/testimonies/x" }).robots).toEqual({ index: true, follow: true });
    vi.stubEnv("NLTAG_DEPLOYMENT", "staging");
    expect(pageMetadata("en", "testimonies").robots).toEqual({ index: false, follow: false });
  });
});
