import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { IOrderRepository } from "@/lib/orders/contracts/IOrderRepository";
import type { IOrderNotifier } from "@/lib/orders/contracts/IOrderNotifier";
import type { TelegramNotifier } from "@/lib/notifications/types";
import type { WebhookEventHandler, WebhookPayload } from "../WebhookEventHandlerRegistry";
import {
  toOrderErrorNotificationPayload,
  toOrderNotificationPayload,
} from "../../order-notification-payload";

export class PaymentCapturedHandler implements WebhookEventHandler {
  constructor(
    private orderRepo: IOrderRepository,
    private orderNotifier: IOrderNotifier,
    private telegramNotifier: TelegramNotifier,
  ) {}

  async handle(
    supabase: SupabaseClient,
    parsed: WebhookPayload,
    webhookEventId: string,
  ): Promise<NextResponse> {
    const paymentId = parsed.payload?.payment?.entity?.id;
    const razorpayOrderId = parsed.payload?.payment?.entity?.order_id;

    if (typeof paymentId !== "string" || typeof razorpayOrderId !== "string") {
      return NextResponse.json({ status: "ignored" }, { status: 200 });
    }

    const order = await this.orderRepo.findByRazorpayOrderId(supabase, razorpayOrderId);

    if (!order) {
      void this.telegramNotifier.notifyOrder(
        toOrderErrorNotificationPayload(
          `order_not_found for razorpay_order_id ${razorpayOrderId}`,
          razorpayOrderId,
        ),
      );
      return NextResponse.json({ status: "order_not_found" }, { status: 200 });
    }

    if (order.status === "paid") {
      void this.orderRepo.insertEvent(supabase, {
        order_id: order.id,
        event: "webhook.received",
        metadata: { event: "payment.captured", webhook_event_id: webhookEventId, razorpay_payment_id: paymentId },
      });
      void this.telegramNotifier.notifyOrder(
        toOrderNotificationPayload(order, "already_paid", { razorpayOrderId }),
      );
      return NextResponse.json({ status: "already_paid" }, { status: 200 });
    }

    const { data: updatedOrderRow, error: updateError, raceRecovered } =
      await this.orderRepo.updateToPaid(supabase, {
        orderId: order.id,
        paymentId,
        signature: "",
        paidAt: new Date().toISOString(),
      });

    if (updateError) {
      console.error(
        "[webhook] DB update failed:",
        updateError,
        { razorpay_order_id: razorpayOrderId },
      );
      void this.orderRepo.insertEvent(supabase, {
        order_id: order.id,
        event: "webhook.received",
        metadata: { event: "payment.captured", razorpay_payment_id: paymentId },
      });
      void this.telegramNotifier.notifyOrder(
        toOrderNotificationPayload(order, "error", {
          errorMessage: `DB update failed: ${updateError}`,
          razorpayOrderId,
        }),
      );
      return NextResponse.json({ error: "Update failed" }, { status: 500 });
    }

    if (raceRecovered) {
      void this.orderRepo.insertEvent(supabase, {
        order_id: order.id,
        event: "webhook.received",
        metadata: { event: "payment.captured", webhook_event_id: webhookEventId, razorpay_payment_id: paymentId },
      });
      void this.telegramNotifier.notifyOrder(
        toOrderNotificationPayload(order, "already_paid", { razorpayOrderId }),
      );
      return NextResponse.json({ status: "already_paid" }, { status: 200 });
    }

    const paidOrder = updatedOrderRow || order;

    void this.orderRepo.insertEvent(supabase, {
      order_id: paidOrder.id,
      event: "webhook.received",
      metadata: { event: "payment.captured", webhook_event_id: webhookEventId, razorpay_payment_id: paymentId },
    });

    await this.orderNotifier.notifyPaymentVerified(paidOrder);

    return NextResponse.json({ status: "marked_paid" }, { status: 200 });
  }
}
