import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/**
 * The church-approved logo files (owner's Logo folder, 9 Dec 2026) are used exactly as supplied.
 * These fingerprints fail if anyone edits, recolours or re-exports them; changing a logo needs the
 * owner's approval and a new fingerprint.
 */
const sha = (path: string) => createHash("sha256").update(readFileSync(path)).digest("hex");

const PRIMARY = "public/brand/new-life-tamil-primary-full-color-logo.svg";
const OUTLINED = "public/brand/new-life-tamil-primary-outlined-logo.svg";
const MICRO = "public/brand/new-life-tamil-micro-mark-ag.svg";
const ICON = "src/app/icon.svg";

describe("church-approved logo files", () => {
  it("are byte-identical to the supplied originals", () => {
    expect(sha(PRIMARY)).toBe("cb1e14499bf28231b3b49b0a04d987a8322b38c1f6d9673043fdbec17b061c35");
    expect(sha(MICRO)).toBe("78f5bdd3adc61855d01c8eb5d3d5c516b911b636ff8f870041924285283cbb64");
  });
  it("the outlined shield (used on the site) is the approved logo with its text converted to paths", () => {
    expect(sha(OUTLINED)).toBe("baa8e09591b5e9ecab25ccc57daf51658ed0bf92be4967109edb7de4695a96c4");
    expect(readFileSync(OUTLINED, "utf8")).not.toMatch(/<text|font-family/i);
  });
  it("the site icon is the approved micro mark in white on Deep Charcoal (owner request, 24 Dec 2026)", () => {
    const shapes = (f: string) => [...readFileSync(f, "utf8").matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
    expect(shapes(ICON)).toHaveLength(2);
    expect(shapes(ICON)).toEqual(shapes(MICRO));
    expect(sha(ICON)).toBe("7964fd0c27beb93e7814f9114b3c89b08895ccf19499ce0855879432e3a007c8");
  });
  it("carry no script, event handler or external reference", () => {
    for (const f of [PRIMARY, OUTLINED, MICRO, ICON]) {
      const svg = readFileSync(f, "utf8");
      expect(svg, f).not.toMatch(/<script|\son\w+=|href=|url\(|<image|<foreignObject/i);
    }
  });
});
