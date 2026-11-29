import { describe, it, expect } from "vitest";
import {
  getSettingsAccess,
  getVisibleSettingsSections,
  getRoleLabel,
} from "../src/data/settingsConstants.js";

const superadminUser = {
  email: "yuradhyan@gmail.com",
  role: "admin",
  subscriptionTier: "team",
  memberType: "team",
};

const freeUser = {
  email: "member@example.com",
  role: "member",
  subscriptionTier: "free",
  memberType: "free",
};

describe("Settings role access and discoverability", () => {
  it("gives a superadmin the superadmin role label and both entry points", () => {
    const access = getSettingsAccess({ user: superadminUser, billingTier: "team" });
    expect(access.canSuperadmin).toBe(true);
    expect(access.canIntegrations).toBe(true);
    expect(access.roleLabel).toBe("Superadmin");
    expect(getRoleLabel(access)).toBe("Superadmin");

    const labels = getVisibleSettingsSections(access).map((section) => section.label);
    expect(labels).toContain("Admin panel");
    expect(labels).toContain("Integrations & MCP");
  });

  it("hides admin and MCP entry points from a free account", () => {
    const access = getSettingsAccess({ user: freeUser, billingTier: "free" });
    expect(access.canSuperadmin).toBe(false);
    expect(access.canIntegrations).toBe(false);
    expect(access.roleLabel).toBe("Free");
    expect(getRoleLabel(access)).toBe("Free");

    const labels = getVisibleSettingsSections(access).map((section) => section.label);
    expect(labels).not.toContain("Admin panel");
    expect(labels).not.toContain("Integrations & MCP");
  });
});
