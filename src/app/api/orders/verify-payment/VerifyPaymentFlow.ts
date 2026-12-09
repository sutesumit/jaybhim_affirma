import { NextResponse } from "next/server";
import type { OrderFlowContext } from "../order-flow-context";
import type { IOrderRepository } from "@/lib/orders/contracts/IOrderRepository";
import type { IOrderNotifier } from "@/lib/orders/contracts/IOrderNotifier";
import type { IOrderValidator } from "@/lib/orders/contracts/IOrderValidator";
import type { PaymentGateway } from "@/lib/orders/payment-gateway";

interface VerifyPaymentDeps {
  orderRepo: IOrderRepository;
  paymentGateway: PaymentGateway;
  orderNotifier: IOrderNotifier;
  validator: IOrderValidator;
}

export class VerifyPaymentFlow {
  constructor(private deps: VerifyPaymentDeps) {}

  async execute(request: Request, ctx: OrderFlowContext): Promise<NextResponse> {
    try {
      let body: Record<string, unknown>;
      try {
        body = await request.json();
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid request body." },
          { status: 400 },
        );
      }

      const validation = this.deps.validator.validateVerifyPaymentRequest(body);
      if (!validation.valid) {
        return NextResponse.json(
          { success: false, error: "Missing required fields.", errors: validation.errors },
          { status: 400 },
        );
      }
      const paymentRequest = validation.value;

      const supabase = await ctx.getServerSupabase(ctx.user.accessToken);

      const { data: order, error: fetchError } = await this.deps.orderRepo.findById(
        supabase,
        ctx.user.id,
        paymentRequest.orderDbId,
      );

      if (fetchError || !order) {
        return NextResponse.json(
          { success: false, error: "Order not found." },
          { status: 404 },
        );
      }

      if (order.status === "paid") {
        void this.deps.orderRepo.insertEvent(ctx.getAdminSupabase(), {
          order_id: order.id,
          event: "payment.duplicate_verify",
          metadata: {
            razorpay_order_id: paymentRequest.razorpayOrderId,
            razorpay_payment_id: paymentRequest.razorpayPaymentId,
          },
        });
        return NextResponse.json({
          success: true,
          message: "already_paid",
          order,
        });
      }

      if (order.razorpay_order_id !== paymentRequest.razorpayOrderId) {
        return NextResponse.json(
          { success: false, error: "Payment order mismatch." },
          { status: 400 },
        );
      }

      const isValidSignature = this.deps.paymentGateway.verifyPayment({
        razorpay_order_id: paymentRequest.razorpayOrderId,
        razorpay_payment_id: paymentRequest.razorpayPaymentId,
        razorpay_signature: paymentRequest.razorpaySignature,
      });

      if (!isValidSignature) {
        return NextResponse.json(
          { success: false, error: "Invalid payment signature." },
          { status: 400 },
        );
      }

      const { data: paidOrderRow, error: updateError, raceRecovered } =
        await this.deps.orderRepo.updateToPaid(ctx.getAdminSupabase(), {
          orderId: paymentRequest.orderDbId,
          paymentId: paymentRequest.razorpayPaymentId,
          signature: paymentRequest.razorpaySignature,
          paidAt: new Date().toISOString(),
        });

      if (updateError) {
        console.error(
          "[verify-payment] DB update failed:",
          updateError,
          { order_db_id: paymentRequest.orderDbId, razorpay_order_id: paymentRequest.razorpayOrderId },
        );
        return NextResponse.json(
          { success: false, error: "Failed to verify payment." },
          { status: 500 },
        );
      }

      if (!paidOrderRow) {
        return NextResponse.json(
          { success: false, error: "Failed to verify payment." },
          { status: 500 },
        );
      }

      if (raceRecovered) {
        void this.deps.orderRepo.insertEvent(ctx.getAdminSupabase(), {
          order_id: paidOrderRow.id,
          event: "payment.duplicate_verify",
          metadata: {
            razorpay_order_id: paidOrderRow.razorpay_order_id,
            razorpay_payment_id: paidOrderRow.razorpay_payment_id,
          },
        });
        return NextResponse.json({
          success: true,
          message: "already_paid",
          order: paidOrderRow,
        });
      }

      void this.deps.orderRepo.insertEvent(ctx.getAdminSupabase(), {
        order_id: paidOrderRow.id,
        event: "payment.verified",
        metadata: {
          razorpay_payment_id: paymentRequest.razorpayPaymentId,
          razorpay_order_id: paymentRequest.razorpayOrderId,
        },
      });

      await this.deps.orderNotifier.notifyPaymentVerified(paidOrderRow);

      return NextResponse.json({
        success: true,
        order: paidOrderRow,
      });
    } catch (error: unknown) {
      console.error("[verify-payment] Unexpected error:", error);
      return NextResponse.json(
        { success: false, error: "Internal server error" },
        { status: 500 },
      );
    }
  }
}
