import { createClient } from "@supabase/supabase-js";

export interface VerifiedClaims {
  sub: string;
  exp: number;
  phone?: string;
  email?: string;
}

const verifierClient = createClient(
  process.env.SUPABASE_URL || "",
  process.env.SUPABASE_ANON_KEY || "",
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export async function verifyAccessToken(token: string): Promise<VerifiedClaims | null> {
  if (!token) return null;

  try {
    const { data, error } = await verifierClient.auth.getClaims(token);
    if (error || !data?.claims) return null;

    const { sub, exp, phone, email } = data.claims as VerifiedClaims;
    if (!sub || typeof exp !== "number") return null;

    return { sub, exp, phone, email };
  } catch {
    return null;
  }
}
