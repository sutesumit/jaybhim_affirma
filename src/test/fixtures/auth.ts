import type { User } from "@/lib/auth/auth-types";

export const TEST_ACCESS_TOKEN = "header.payload.signature";

export function makeAuthenticatedUser(overrides: Partial<User> = {}): User {
  return {
    id: "user-123",
    phone: "+919999999999",
    email: null,
    display_name: "Co-Traveller",
    created_at: "2026-01-01T00:00:00Z",
    accessToken: TEST_ACCESS_TOKEN,
    ...overrides,
  };
}
