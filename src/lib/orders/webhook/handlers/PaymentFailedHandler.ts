import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { IOrderRepository } from "@/lib/orders/contracts/IOrderRepository";
import type { TelegramNotifier } from "@/lib/notifications/types";
import type { WebhookEventHandler, WebhookPayload } from "../WebhookEventHandlerRegistry";
import { toOrderNotificationPayload } from "../../order-notification-payload";

export class PaymentFailedHandler implements WebhookEventHandler {
  constructor(
    private orderRepo: IOrderRepository,
    private telegramNotifier: TelegramNotifier,
  ) {}

  async handle(
    supabase: SupabaseClient,
    parsed: WebhookPayload,
    webhookEventId: string,
  ): Promise<NextResponse> {
    const paymentId = parsed.payload?.payment?.entity?.id;
    const razorpayOrderId = parsed.payload?.payment?.entity?.order_id;
    const errorCode = parsed.payload?.payment?.entity?.error_code;
    const errorDesc = parsed.payload?.payment?.entity?.error_description;

    if (typeof razorpayOrderId !== "string") {
      return NextResponse.json({ status: "ignored" }, { status: 200 });
    }

    const order = await this.orderRepo.findByRazorpayOrderId(supabase, razorpayOrderId);

    if (!order) {
      return NextResponse.json({ status: "order_not_found" }, { status: 200 });
    }

    void this.orderRepo.insertEvent(supabase, {
      order_id: order.id,
      event: "payment.failed",
      metadata: {
        webhook_event_id: webhookEventId,
        razorpay_payment_id: paymentId,
        error_code: errorCode,
        error_description: errorDesc,
      },
    });

    void this.telegramNotifier.notifyOrder(
      toOrderNotificationPayload(order, "error", {
        errorMessage: `Payment failed: ${errorDesc || errorCode || "Unknown error"}`,
        razorpayOrderId,
        razorpayPaymentId: paymentId,
      }),
    );

    return NextResponse.json({ status: "logged" }, { status: 200 });
  }
}
