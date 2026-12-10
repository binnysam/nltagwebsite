import { describe, expect, it } from "vitest";
import { auditActorLabel } from "@/server/cms/audit-label";

describe("audit actor label", () => {
  it("shows the display name when there is one", () => {
    expect(auditActorLabel("Church Admin", "admin@nltag.test")).toBe("Church Admin");
  });
  it("falls back to the email when the name is empty or blank", () => {
    expect(auditActorLabel("", "prayer@nltag.test")).toBe("prayer@nltag.test");
    expect(auditActorLabel("   ", "prayer@nltag.test")).toBe("prayer@nltag.test");
  });
  it("is null (shown as System) only when no account did it", () => {
    expect(auditActorLabel(null, null)).toBeNull();
    expect(auditActorLabel(undefined, "")).toBeNull();
  });
});
