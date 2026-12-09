import { sendOwnerOrderEmail, sendBuyerOrderEmail } from "./email";
import { telegramNotifier } from "@/lib/notifications/telegram-notifier";
import type { OrderRow } from "./types";
import type { OrderNotificationStatus } from "@/lib/notifications/types";
import { toOrderNotificationPayload } from "./order-notification-payload";

export function notifyOrderPaid(
  order: OrderRow,
  source: string,
  status: OrderNotificationStatus,
) {
  sendOwnerOrderEmail(order).catch((err) => {
    console.error(`[${source}] Owner email failed:`, err);
  });
  sendBuyerOrderEmail(order).catch((err) => {
    console.error(`[${source}] Buyer email failed:`, err);
  });

  void telegramNotifier.notifyOrder(toOrderNotificationPayload(order, status));
}
