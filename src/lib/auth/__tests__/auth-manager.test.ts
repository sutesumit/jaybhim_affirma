import { describe, expect, it, vi, beforeEach } from "vitest";
import { NextResponse } from "next/server";

let cookieValue: string | undefined;
const mockVerifyAccessToken = vi.fn();

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => (cookieValue === undefined ? undefined : { value: cookieValue }),
  }),
}));

vi.mock("../token-verifier", () => ({
  verifyAccessToken: (...args: unknown[]) => mockVerifyAccessToken(...args),
}));

import { AuthManager } from "../auth-manager";

const validClaims = { sub: "user-123", exp: 9999999999, phone: "+919999999999", email: "" };

function setCookie(data: Record<string, unknown>) {
  cookieValue = JSON.stringify(data);
}

describe("AuthManager.getAuthenticatedUser", () => {
  beforeEach(() => {
    cookieValue = undefined;
    mockVerifyAccessToken.mockReset();
  });

  it("returns null when there is no cookie", async () => {
    expect(await AuthManager.getAuthenticatedUser()).toBeNull();
    expect(mockVerifyAccessToken).not.toHaveBeenCalled();
  });

  it("returns null for malformed cookie JSON", async () => {
    cookieValue = "{not json";
    expect(await AuthManager.getAuthenticatedUser()).toBeNull();
  });

  it("returns null when the cookie has no access token", async () => {
    setCookie({ id: "user-123", phone: "+919999999999" });
    expect(await AuthManager.getAuthenticatedUser()).toBeNull();
    expect(mockVerifyAccessToken).not.toHaveBeenCalled();
  });

  it("returns null when the token fails verification (forged cookie)", async () => {
    setCookie({ id: "victim-id", phone: "x", accessToken: "a.e30.b" });
    mockVerifyAccessToken.mockResolvedValueOnce(null);
    expect(await AuthManager.getAuthenticatedUser()).toBeNull();
    expect(mockVerifyAccessToken).toHaveBeenCalledWith("a.e30.b");
  });

  it("returns the user for a verified token", async () => {
    setCookie({
      id: "user-123",
      phone: "+919999999999",
      email: null,
      display_name: "Co-Traveller",
      created_at: "2026-01-01T00:00:00Z",
      accessToken: "real.jwt.token",
    });
    mockVerifyAccessToken.mockResolvedValueOnce(validClaims);
    const user = await AuthManager.getAuthenticatedUser();
    expect(user).toEqual({
      id: "user-123",
      phone: "+919999999999",
      email: null,
      display_name: "Co-Traveller",
      created_at: "2026-01-01T00:00:00Z",
      accessToken: "real.jwt.token",
    });
  });

  it("takes identity from the verified token, not the editable cookie", async () => {
    setCookie({ id: "victim-id", phone: "+910000000000", accessToken: "real.jwt.token" });
    mockVerifyAccessToken.mockResolvedValueOnce(validClaims);
    const user = await AuthManager.getAuthenticatedUser();
    expect(user?.id).toBe("user-123");
    expect(user?.phone).toBe("+919999999999");
  });

  it("returns null when verified claims have neither phone nor email", async () => {
    setCookie({ id: "user-123", phone: "+919999999999", accessToken: "real.jwt.token" });
    mockVerifyAccessToken.mockResolvedValueOnce({ sub: "user-123", exp: 9999999999 });
    expect(await AuthManager.getAuthenticatedUser()).toBeNull();
  });
});

describe("AuthManager.setAuthCookie", () => {
  it("writes an httpOnly, lax, root-path cookie holding the token", () => {
    const response = NextResponse.json({});
    AuthManager.setAuthCookie(
      response,
      { id: "user-123", phone: "+919999999999", created_at: "2026-01-01T00:00:00Z" },
      "real.jwt.token",
    );
    const cookie = response.cookies.get("auth-token");
    expect(cookie?.httpOnly).toBe(true);
    expect(cookie?.sameSite).toBe("lax");
    expect(cookie?.path).toBe("/");
    expect(JSON.parse(cookie!.value)).toMatchObject({ id: "user-123", accessToken: "real.jwt.token" });
  });
});
