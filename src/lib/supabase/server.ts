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
