import { requireAuthenticatedUser } from "@/lib/auth/route-guards";
import { getAdminSupabase, getServerSupabase } from "@/lib/supabase";
import { getContainer, ORDER_REPOSITORY, ORDER_NOTIFIER, ORDER_VALIDATOR } from "@/lib/di";
import { CancelOrderFlow } from "./CancelOrderFlow";

export async function POST(request: Request) {
  const { user, response } = await requireAuthenticatedUser();
  if (response) return response;

  const container = getContainer();

  const flow = new CancelOrderFlow({
    orderRepo: container.resolve(ORDER_REPOSITORY),
    orderNotifier: container.resolve(ORDER_NOTIFIER),
    validator: container.resolve(ORDER_VALIDATOR),
  });

  return flow.execute(request, {
    user,
    getServerSupabase,
    getAdminSupabase,
  });
}
