import { ORDER_AMOUNT_PAISE } from "@/lib/orders/constants";

export function BuyPrintSuccess() {
  return (
    <div className="space-y-2 p-4 text-center">
      <div className="text-lg font-semibold text-green-600">
        Payment Confirmed
      </div>
      <div className="text-2xl font-bold">₹{ORDER_AMOUNT_PAISE / 100}</div>
      <div className="text-sm text-muted-foreground">
        Your print order has been placed.
      </div>
    </div>
  );
}
