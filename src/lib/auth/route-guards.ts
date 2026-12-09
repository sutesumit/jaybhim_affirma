import { AuthManager } from "@/lib/auth/auth-manager";
import type { User } from "@/lib/auth/auth-types";
import { NextResponse } from "next/server";

/** A signed-in user whose session carries the JWT that Supabase RLS needs. */
export type AuthenticatedRouteUser = User & { accessToken: string };

type AuthGuardResult =
  | { user: AuthenticatedRouteUser; response: null }
  | { user: null; response: NextResponse };

export async function requireAuthenticatedUser(): Promise<AuthGuardResult> {
  const user = await AuthManager.getAuthenticatedUser();

  if (!user) {
    return {
      user: null,
      response: NextResponse.json(
        { success: false, error: "Authentication required." },
        { status: 401 },
      ),
    };
  }

  const { accessToken } = user;
  if (!accessToken) {
    return {
      user: null,
      response: NextResponse.json(
        {
          success: false,
          error:
            "Your session is incomplete (missing JWT). Please log out and log in again.",
        },
        { status: 401 },
      ),
    };
  }

  return { user: { ...user, accessToken }, response: null };
}
