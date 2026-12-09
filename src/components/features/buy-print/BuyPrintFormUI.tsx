import React from "react";
import { Loader2 } from "lucide-react";
import { ORDER_AMOUNT_PAISE } from "@/lib/orders/constants";
import { ShippingFormFields } from "./ShippingFormFields";
import type { BuyPrintImage } from "./BuyPrintImage";

export interface BuyPrintFormUIProps {
  formData: Record<string, string>;
  fieldErrors: Record<string, string>;
  disabled: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onChange: (field: string, value: string) => void;
  errorMessage: string | null;
  hideSubmitButton?: boolean;
}

export const BuyPrintFormUI = React.forwardRef<HTMLFormElement, BuyPrintFormUIProps>(
  function BuyPrintFormUI(
    { formData, fieldErrors, disabled, onSubmit, onChange, errorMessage, hideSubmitButton = false },
    ref,
  ) {
    return (
      <form ref={ref} onSubmit={onSubmit} className="space-y-3 p-4">
        {errorMessage && (
          <div className="rounded-sm border border-red-400 bg-red-50 p-3 text-sm text-red-700">
            {errorMessage}
          </div>
        )}

        <ShippingFormFields
          formData={formData}
          fieldErrors={fieldErrors}
          disabled={disabled}
          onChange={onChange}
        />

        {!hideSubmitButton && (
          <button
            type="submit"
            disabled={disabled}
            className="button-style gradient-button flex h-8 w-full items-center justify-center gap-2"
          >
            {disabled ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              `Pay ₹${ORDER_AMOUNT_PAISE / 100}`
            )}
          </button>
        )}
      </form>
    );
  },
);
