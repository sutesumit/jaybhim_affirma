import type { OrderRow, CancellationRules } from "./types";

export function canCancelOrder(
  status: OrderRow["status"],
  fulfillmentStatus: string | null | undefined,
): CancellationRules {
  if (status === "cancelled") {
    return { allowed: false, reason: "Order is already cancelled." };
  }

  if (fulfillmentStatus === "shipped" || fulfillmentStatus === "delivered") {
    return { allowed: false, reason: `Order has already been ${fulfillmentStatus}. Contact support.` };
  }

  return { allowed: true, reason: null };
}
