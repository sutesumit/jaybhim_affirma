import { describe, expect, it, vi, beforeEach } from "vitest";

const mockGetClaims = vi.fn();

vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({ auth: { getClaims: (...args: unknown[]) => mockGetClaims(...args) } }),
}));

import { verifyAccessToken } from "../token-verifier";

describe("verifyAccessToken", () => {
  beforeEach(() => {
    mockGetClaims.mockReset();
  });

  it("returns the verified claims for a valid token", async () => {
    mockGetClaims.mockResolvedValueOnce({
      data: { claims: { sub: "user-123", exp: 9999999999, phone: "+919999999999", email: "" } },
      error: null,
    });
    const claims = await verifyAccessToken("real.jwt.token");
    expect(mockGetClaims).toHaveBeenCalledWith("real.jwt.token");
    expect(claims).toEqual({ sub: "user-123", exp: 9999999999, phone: "+919999999999", email: "" });
  });

  it("returns null when Supabase rejects the token (bad signature)", async () => {
    mockGetClaims.mockResolvedValueOnce({ data: null, error: new Error("Invalid JWT signature") });
    expect(await verifyAccessToken("forged.jwt.token")).toBeNull();
  });

  it("returns null when verification throws (expired or missing exp)", async () => {
    mockGetClaims.mockRejectedValueOnce(new Error("Missing exp claim"));
    expect(await verifyAccessToken("a.e30.b")).toBeNull();
  });

  it("returns null when the claims carry no subject", async () => {
    mockGetClaims.mockResolvedValueOnce({ data: { claims: { exp: 9999999999 } }, error: null });
    expect(await verifyAccessToken("no.sub.token")).toBeNull();
  });

  it("returns null for an empty token without calling Supabase", async () => {
    expect(await verifyAccessToken("")).toBeNull();
    expect(mockGetClaims).not.toHaveBeenCalled();
  });
});
