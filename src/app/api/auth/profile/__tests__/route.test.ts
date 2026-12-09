import { describe, expect, it, vi, beforeEach } from "vitest";
import { PATCH } from "../route";

const mockGetAuthenticatedUser = vi.fn();
const mockSetAuthCookie = vi.fn();

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
    setAuthCookie: (...args: unknown[]) => mockSetAuthCookie(...args),
  },
}));

vi.mock("@/lib/supabase", () => ({
  getServerSupabase: async () => ({
    from: () => ({ upsert: async () => ({ error: null }) }),
  }),
}));

const cookieUser = {
  id: "user-123",
  phone: "+919999999999",
  email: null,
  display_name: "Old Name",
  created_at: "2026-01-01T00:00:00Z",
  accessToken: "header.payload.signature",
};

function patchRequest(displayName: string): Request {
  return new Request("http://localhost:3000/api/auth/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ displayName }),
  });
}

describe("PATCH /api/auth/profile", () => {
  beforeEach(() => {
    mockGetAuthenticatedUser.mockReset();
    mockSetAuthCookie.mockReset();
  });

  it("returns the updated user without the access token", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(cookieUser);
    const res = await PATCH(patchRequest("New Name"));
    const body = await res.json();
    expect(res.status).toBe(200);
    expect(body.user.display_name).toBe("New Name");
    expect(body.user).not.toHaveProperty("accessToken");
  });

  it("keeps the access token in the re-issued cookie", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(cookieUser);
    await PATCH(patchRequest("New Name"));
    const cookieArg = mockSetAuthCookie.mock.calls[0][1];
    expect(cookieArg.accessToken).toBe("header.payload.signature");
  });
});
