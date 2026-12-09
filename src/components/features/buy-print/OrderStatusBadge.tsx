import type { StatusDisplay } from "@/lib/orders/status-display";

interface OrderStatusBadgeProps {
  isPaid: boolean;
  isCancelled: boolean;
  display: StatusDisplay;
}

export function OrderStatusBadge({ isPaid, isCancelled, display }: OrderStatusBadgeProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span
          className={`inline-block h-2.5 w-2.5 rounded-full ${
            isPaid ? "bg-green-500" : isCancelled ? "bg-gray-500" : "bg-yellow-500"
          }`}
        />
        <span
          className={`text-sm font-semibold ${
            isPaid ? "text-green-500" : isCancelled ? "text-muted-foreground/50" : "text-yellow-500"
          }`}
        >
          {isPaid ? "Payment Confirmed" : isCancelled ? "Order Cancelled" : "Payment not completed"}
        </span>
      </div>
      {(display.label === "Shipped" || display.label === "Delivered") && (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          display.color === "blue"
            ? "bg-blue-500/20 text-blue-400"
            : "bg-gray-500/20 text-gray-400"
        }`}>
          {display.label}
        </span>
      )}
    </div>
  );
}
