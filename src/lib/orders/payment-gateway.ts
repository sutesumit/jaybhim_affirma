import { createHmac, timingSafeEqual } from "node:crypto";
import Razorpay from "razorpay";
import { ORDER_AMOUNT_PAISE, ORDER_CURRENCY } from "./constants";
import type { PaymentVerificationPayload } from "./types";

export interface CreateOrderResult {
  id: string;
  amount: number;
  amount_due: number;
  amount_paid: number;
  currency: string;
  status: string;
  receipt: string;
  created_at: number;
}

export interface PaymentGateway {
  createOrder(receipt: string): Promise<CreateOrderResult>;
  verifyPayment(payload: PaymentVerificationPayload): boolean;
  verifyWebhook(body: string, signature: string): boolean;
}

export interface RazorpayConfig {
  keyId: string;
  keySecret: string;
  webhookSecret: string;
}

export class RazorpayGateway implements PaymentGateway {
  private razorpay: Razorpay;
  private keySecret: string;
  private webhookSecret: string;

  constructor(config: RazorpayConfig) {
    this.razorpay = new Razorpay({
      key_id: config.keyId,
      key_secret: config.keySecret,
    });
    this.keySecret = config.keySecret;
    this.webhookSecret = config.webhookSecret;
  }

  async createOrder(receipt: string): Promise<CreateOrderResult> {
    try {
      const order = await this.razorpay.orders.create({
        amount: ORDER_AMOUNT_PAISE,
        currency: ORDER_CURRENCY,
        receipt,
      });
      return {
        id: order.id,
        amount: Number(order.amount),
        amount_due: order.amount_due,
        amount_paid: order.amount_paid,
        currency: order.currency,
        status: order.status,
        receipt: order.receipt || receipt,
        created_at: order.created_at,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new Error(`Razorpay API error: ${message}`);
    }
  }

  verifyPayment(payload: PaymentVerificationPayload): boolean {
    if (!this.keySecret) return false;
    const expected = this.hmacSha256(
      `${payload.razorpay_order_id}|${payload.razorpay_payment_id}`,
      this.keySecret,
    );
    return safeCompareHex(expected, payload.razorpay_signature);
  }

  verifyWebhook(body: string, signature: string): boolean {
    if (!this.webhookSecret) return false;
    const expected = this.hmacSha256(body, this.webhookSecret);
    return safeCompareHex(expected, signature);
  }

  private hmacSha256(data: string, secret: string): string {
    return createHmac("sha256", secret).update(data).digest("hex");
  }
}

function safeCompareHex(expected: string, actual: string): boolean {
  if (!/^[a-f0-9]+$/i.test(expected) || !/^[a-f0-9]+$/i.test(actual)) {
    return false;
  }

  const expectedBuffer = Buffer.from(expected, "hex");
  const actualBuffer = Buffer.from(actual, "hex");

  if (expectedBuffer.length !== actualBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, actualBuffer);
}

let _gateway: PaymentGateway | null = null;

export function getPaymentGateway(): PaymentGateway {
  if (!_gateway) {
    _gateway = new RazorpayGateway({
      keyId: process.env.RAZORPAY_KEY_ID || "",
      keySecret: process.env.RAZORPAY_KEY_SECRET || "",
      webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET || "",
    });
  }
  return _gateway;
}

export function resetPaymentGateway(): void {
  _gateway = null;
}
