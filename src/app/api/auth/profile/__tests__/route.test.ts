import { describe, expect, it, vi, beforeEach } from "vitest";
import { PATCH } from "../route";
import { makeAuthenticatedUser, TEST_ACCESS_TOKEN } from "@/test/fixtures/auth";

const mockGetAuthenticatedUser = vi.fn();
const mockSetAuthCookie = vi.fn();
const mockGetServerSupabase = vi.fn(async (_accessToken?: string) => ({
  from: () => ({ upsert: async () => ({ error: null }) }),
}));

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
    setAuthCookie: (...args: unknown[]) => mockSetAuthCookie(...args),
  },
}));

vi.mock("@/lib/supabase", () => ({
  getServerSupabase: (accessToken?: string) => mockGetServerSupabase(accessToken),
}));

const cookieUser = makeAuthenticatedUser({ display_name: "Old Name" });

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
    mockGetServerSupabase.mockClear();
  });

  it("queries Supabase as the verified user", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(cookieUser);
    await PATCH(patchRequest("New Name"));
    expect(mockGetServerSupabase).toHaveBeenCalledWith(cookieUser.accessToken);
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
    expect(cookieArg.accessToken).toBe(TEST_ACCESS_TOKEN);
  });
});
