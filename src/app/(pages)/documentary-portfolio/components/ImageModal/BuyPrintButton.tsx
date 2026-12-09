"use client";

import { ORDER_AMOUNT_PAISE } from "@/lib/orders/constants";
import { ProtectedActionDrawer } from "@/components/features/protected";

interface BuyPrintButtonProps {
  showBuyForm: boolean;
  onClick: () => void;
}

export function BuyPrintButton({ showBuyForm, onClick }: BuyPrintButtonProps) {
  return (
    <ProtectedActionDrawer
      mode="action"
      description="Authentication required to purchase a print."
    >
      <button
        onClick={onClick}
        className="button-style gradient-button h-8 flex-1"
        title={
          showBuyForm
            ? `Pay ₹${ORDER_AMOUNT_PAISE / 100}`
            : "Get this print"
        }
        aria-label={showBuyForm ? "Pay for print" : "Buy photo"}
      >
        {showBuyForm
          ? `Pay ₹${ORDER_AMOUNT_PAISE / 100}`
          : "Get this print"}
      </button>
    </ProtectedActionDrawer>
  );
}
