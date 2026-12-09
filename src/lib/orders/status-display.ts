import type { FulfillmentStatus } from "./types";

export interface StatusDisplay {
  label: string;
  color: string;
  icon: string;
}

type OrderStatus = "pending" | "paid" | "cancelled";

export function deriveDisplayStatus(
  status: OrderStatus,
  fulfillmentStatus: FulfillmentStatus,
): StatusDisplay {
  if (status === "cancelled") {
    return { label: "Cancelled", color: "gray", icon: "x" };
  }

  if (fulfillmentStatus === "delivered") {
    return { label: "Delivered", color: "green", icon: "package" };
  }

  if (fulfillmentStatus === "shipped") {
    return { label: "Shipped", color: "blue", icon: "truck" };
  }

  if (status === "paid") {
    return { label: "Paid", color: "green", icon: "check" };
  }

  return { label: "Pending", color: "yellow", icon: "clock" };
}
