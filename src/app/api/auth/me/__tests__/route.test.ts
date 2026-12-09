import { describe, expect, it, vi, beforeEach } from "vitest";
import { GET } from "../route";
import { makeAuthenticatedUser, TEST_ACCESS_TOKEN } from "@/test/fixtures/auth";

const mockGetAuthenticatedUser = vi.fn();

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
  },
}));

const cookieUser = makeAuthenticatedUser();

describe("GET /api/auth/me", () => {
  beforeEach(() => {
    mockGetAuthenticatedUser.mockReset();
  });

  it("returns 401 when not authenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(null);
    const res = await GET();
    expect(res.status).toBe(401);
  });

  it("returns the user's public fields", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(cookieUser);
    const res = await GET();
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body).toMatchObject({
      id: "user-123",
      phone: "+919999999999",
      display_name: "Co-Traveller",
    });
  });

  it("never sends the access token to the browser", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(cookieUser);
    const res = await GET();
    const body = await res.json();
    expect(body).not.toHaveProperty("accessToken");
    expect(JSON.stringify(body)).not.toContain(TEST_ACCESS_TOKEN);
  });
});
