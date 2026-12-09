import type { IOrderRepository } from "@/lib/orders/contracts/IOrderRepository";
import type { IOrderNotifier } from "@/lib/orders/contracts/IOrderNotifier";
import type { IOrderValidator } from "@/lib/orders/contracts/IOrderValidator";
import type { PaymentGateway } from "@/lib/orders/payment-gateway";
import type { TelegramNotifier } from "@/lib/notifications/types";
import type { WebhookEventHandlerRegistry } from "@/lib/orders/webhook/WebhookEventHandlerRegistry";

/**
 * A container key that carries the type of the service it resolves to, so
 * `container.resolve(ORDER_REPOSITORY)` is typed as `IOrderRepository`
 * without a cast at the call site. `__service` exists only at the type level.
 */
export type ServiceToken<T> = symbol & { readonly __service?: T };

function createToken<T>(name: string): ServiceToken<T> {
  return Symbol(name) as ServiceToken<T>;
}

export const ORDER_REPOSITORY = createToken<IOrderRepository>("ORDER_REPOSITORY");
export const PAYMENT_GATEWAY = createToken<PaymentGateway>("PAYMENT_GATEWAY");
export const ORDER_NOTIFIER = createToken<IOrderNotifier>("ORDER_NOTIFIER");
export const ORDER_VALIDATOR = createToken<IOrderValidator>("ORDER_VALIDATOR");
export const TELEGRAM_NOTIFIER = createToken<TelegramNotifier>("TELEGRAM_NOTIFIER");
export const WEBHOOK_EVENT_HANDLER_REGISTRY = createToken<WebhookEventHandlerRegistry>(
  "WEBHOOK_EVENT_HANDLER_REGISTRY",
);
