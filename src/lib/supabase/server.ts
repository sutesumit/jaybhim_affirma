import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * Creates a per-request Supabase client that propagates the user's JWT.
 * This allows Row Level Security (RLS) to function correctly in server-side API routes.
 */
export async function getServerSupabase(accessToken?: string) {
    const supabaseUrl = process.env.SUPABASE_URL || "";
    const supabaseKey = process.env.SUPABASE_ANON_KEY || "";

    if (accessToken) {
        return createClient(supabaseUrl, supabaseKey, {
            global: {
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            },
        });
    }

    return createClient(supabaseUrl, supabaseKey);
}

let authVerifierClient: SupabaseClient | null = null;

export function getAuthVerifierSupabase(): SupabaseClient {
    if (!authVerifierClient) {
        authVerifierClient = createClient(
            process.env.SUPABASE_URL || "",
            process.env.SUPABASE_ANON_KEY || "",
            { auth: { persistSession: false, autoRefreshToken: false } },
        );
    }
    return authVerifierClient;
}

export function getAdminSupabase() {
  const supabaseUrl = process.env.SUPABASE_URL || "";
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  if (!serviceRoleKey) {
    throw new Error(
      "getAdminSupabase: SUPABASE_SERVICE_ROLE_KEY is not set. " +
      "This key is required for admin-level database operations (e.g., webhook payment updates).",
    );
  }
  return createClient(supabaseUrl, serviceRoleKey);
}
