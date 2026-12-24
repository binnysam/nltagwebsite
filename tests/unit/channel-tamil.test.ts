// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { channelApprovedTamil } from "@/content/tamil-approvals";

describe("channel content Tamil (owner approval, 24 Dec 2026)", () => {
  it("is exactly the 36 approved lines", () => {
    const source = readFileSync("src/content/channel-content.ts", "utf8");
    const used = [...new Set([...source.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string).filter((s) => /[\u0B80-\u0BFF]/.test(s)))];
    expect(channelApprovedTamil).toHaveLength(36);
    expect(used).toEqual(channelApprovedTamil);
    for (const s of used) expect(s).toBe(s.normalize("NFC"));
  });
});
