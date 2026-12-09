import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthenticatedRouteUser } from "@/lib/auth/route-guards";

/** What every order flow receives from its route: the caller and the Supabase clients. */
export interface OrderFlowContext {
  user: Pick<AuthenticatedRouteUser, "id" | "accessToken">;
  getServerSupabase: (accessToken: string) => Promise<SupabaseClient>;
  getAdminSupabase: () => SupabaseClient;
}
