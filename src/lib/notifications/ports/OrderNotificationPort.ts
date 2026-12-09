import type { OrderNotificationPayload } from "../types";

export interface OrderNotificationPort {
  notifyOrder(payload: OrderNotificationPayload): Promise<void>;
}
