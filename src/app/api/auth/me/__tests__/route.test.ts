import { describe, expect, it, vi, beforeEach } from "vitest";
import { GET } from "../route";

const mockGetAuthenticatedUser = vi.fn();

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
  },
}));

const cookieUser = {
  id: "user-123",
  phone: "+919999999999",
  email: null,
  display_name: "Co-Traveller",
  created_at: "2026-01-01T00:00:00Z",
  accessToken: "header.payload.signature",
};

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
    expect(JSON.stringify(body)).not.toContain("header.payload.signature");
  });
});
