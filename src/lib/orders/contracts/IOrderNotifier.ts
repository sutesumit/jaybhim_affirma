import type { OrderRow } from "../types";

export interface IOrderNotifier {
  notifyOrderCreated(order: OrderRow, razorpayOrderId: string): Promise<void>;
  notifyPaymentVerified(order: OrderRow): Promise<void>;
  notifyOrderCancelled(order: OrderRow): Promise<void>;
  notifyWebhookError(errorMessage: string, razorpayOrderId?: string): Promise<void>;
}
