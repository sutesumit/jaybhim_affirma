import type { PaymentVerificationPayload } from "./types";
import { getPaymentGateway } from "./payment-gateway";
import type { CreateOrderResult } from "./payment-gateway";

export type { CreateOrderResult as RazorpayOrderResult };

export async function createRazorpayOrder(
  receipt: string,
): Promise<CreateOrderResult> {
  return getPaymentGateway().createOrder(receipt);
}

export function verifyPaymentSignature(
  payload: PaymentVerificationPayload,
): boolean {
  return getPaymentGateway().verifyPayment(payload);
}

export function verifyWebhookSignature(
  body: string,
  signature: string,
): boolean {
  return getPaymentGateway().verifyWebhook(body, signature);
}
