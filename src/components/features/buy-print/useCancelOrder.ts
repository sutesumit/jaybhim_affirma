"use client";

import { useCallback } from "react";

export function useCancelOrder() {
  const cancelOrder = useCallback(async (orderId: string) => {
    const response = await fetch("/api/orders/cancel-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ order_id: orderId }),
    });
    const data = await response.json();
    return data;
  }, []);

  return { cancelOrder };
}
