import { describe, it, expect, afterEach, vi } from "vitest";
import { isMcpEligible } from "../server/lib/tierResolver.js";

type User = {
  role?: string;
  email?: string;
  subscriptionTier?: string;
  memberType?: string;
};

const superadminUser: User = {
  role: "admin",
  email: "admin@example.com",
  subscriptionTier: "free",
  memberType: "free",
};
const teamUser: User = {
  role: "user",
  email: "team@example.com",
  subscriptionTier: "team",
  memberType: "team",
};
const proUser: User = {
  role: "user",
  email: "pro@example.com",
  subscriptionTier: "pro",
  memberType: "pro",
};
const freeUser: User = {
  role: "user",
  email: "free@example.com",
  subscriptionTier: "free",
  memberType: "free",
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("isMcpEligible — operator gate flag (MCP_ALLOW_FREE)", () => {
  it.each([
    ["superadmin", superadminUser, true],
    ["team", teamUser, true],
    ["pro", proUser, true],
    ["free", freeUser, false],
  ] as Array<[string, User, boolean]>)(
    "%s with flag off -> eligible %s",
    (_label, user, expected) => {
      vi.stubEnv("MCP_ALLOW_FREE", "false");
      expect(isMcpEligible(user)).toBe(expected);
    }
  );

  it("free user eligible when MCP_ALLOW_FREE=true", () => {
    vi.stubEnv("MCP_ALLOW_FREE", "true");
    expect(isMcpEligible(freeUser)).toBe(true);
  });
});
