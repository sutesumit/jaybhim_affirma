import { requireAuthenticatedUser } from "@/lib/auth/route-guards";
import { getAdminSupabase, getServerSupabase } from "@/lib/supabase";
import { getContainer, ORDER_REPOSITORY, PAYMENT_GATEWAY, ORDER_NOTIFIER, ORDER_VALIDATOR } from "@/lib/di";
import { VerifyPaymentFlow } from "./VerifyPaymentFlow";

export async function POST(request: Request) {
  const { user, response } = await requireAuthenticatedUser();
  if (response) return response;

  const container = getContainer();

  const flow = new VerifyPaymentFlow({
    orderRepo: container.resolve(ORDER_REPOSITORY),
    paymentGateway: container.resolve(PAYMENT_GATEWAY),
    orderNotifier: container.resolve(ORDER_NOTIFIER),
    validator: container.resolve(ORDER_VALIDATOR),
  });

  return flow.execute(request, {
    user,
    getServerSupabase,
    getAdminSupabase,
  });
}
