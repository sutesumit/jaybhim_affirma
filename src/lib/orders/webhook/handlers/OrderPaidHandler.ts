import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { IOrderRepository } from "@/lib/orders/contracts/IOrderRepository";
import type { WebhookEventHandler, WebhookPayload } from "../WebhookEventHandlerRegistry";

export class OrderPaidHandler implements WebhookEventHandler {
  constructor(
    private orderRepo: IOrderRepository,
  ) {}

  async handle(
    supabase: SupabaseClient,
    parsed: WebhookPayload,
    webhookEventId: string,
  ): Promise<NextResponse> {
    const razorpayOrderId =
      parsed.payload?.order?.entity?.razorpay_order_id ||
      parsed.payload?.order?.entity?.id;

    if (typeof razorpayOrderId !== "string") {
      return NextResponse.json({ status: "ignored" }, { status: 200 });
    }

    const order = await this.orderRepo.findByRazorpayOrderId(supabase, razorpayOrderId);

    if (!order) {
      return NextResponse.json({ status: "order_not_found" }, { status: 200 });
    }

    void this.orderRepo.insertEvent(supabase, {
      order_id: order.id,
      event: "order.paid",
      metadata: { webhook_event_id: webhookEventId, razorpay_order_id: razorpayOrderId },
    });

    return NextResponse.json({ status: "logged" }, { status: 200 });
  }
}
