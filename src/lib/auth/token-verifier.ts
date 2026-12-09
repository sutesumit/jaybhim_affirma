import { getAuthVerifierSupabase } from "@/lib/supabase/server";

export interface VerifiedClaims {
  sub: string;
  phone?: string;
  email?: string;
}

export async function verifyAccessToken(token: string): Promise<VerifiedClaims | null> {
  if (!token) return null;

  try {
    const { data, error } = await getAuthVerifierSupabase().auth.getClaims(token);
    if (error || !data?.claims) return null;

    const { sub, exp, phone, email } = data.claims as VerifiedClaims & { exp?: unknown };
    if (!sub || typeof exp !== "number") return null;

    return { sub, phone, email };
  } catch {
    return null;
  }
}
