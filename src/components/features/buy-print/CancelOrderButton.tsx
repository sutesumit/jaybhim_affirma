import React, { useState } from "react";

interface CancelOrderButtonProps {
  orderId: string;
  onCancel: (orderId: string) => Promise<{ success?: boolean }>;
}

export function CancelOrderButton({ orderId, onCancel }: CancelOrderButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  if (showConfirm) {
    return (
      <div className="mt-2">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Cancel this order?</span>
          <button
            onClick={async () => {
              const result = await onCancel(orderId);
              if (result?.success) setShowConfirm(false);
            }}
            className="rounded bg-red-600 px-2 py-0.5 text-xs font-medium text-white hover:bg-red-700"
          >
            Yes, cancel
          </button>
          <button
            onClick={() => setShowConfirm(false)}
            className="rounded bg-white/10 px-2 py-0.5 text-xs text-muted-foreground hover:bg-white/20"
          >
            No
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <button
        onClick={() => setShowConfirm(true)}
        className="rounded bg-white/10 px-2 py-1 text-xs text-muted-foreground hover:bg-white/20 hover:text-white"
      >
        Cancel Order
      </button>
    </div>
  );
}
