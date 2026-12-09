"use client";

import React from "react";
import { ProtectedAuthWrapper } from "@/components/features/protected";
import { useAuthContext } from "@/auth/useAuthContext";
import { HttpOrderApi } from "./OrderApiService";
import type { OrderApi } from "./OrderApiService";
import type { BuyPrintImage } from "./BuyPrintImage";
import { useBuyPrintForm } from "./useBuyPrintForm";
import { useRazorpayPayment } from "./useRazorpayPayment";
import { BuyPrintFormUI } from "./BuyPrintFormUI";
import { BuyPrintSuccess } from "./BuyPrintSuccess";

export interface BuyPrintFormHandle {
  submit: () => void;
}

interface BuyPrintFormProps {
  image: BuyPrintImage;
  onOrderComplete?: () => void;
  hideSubmitButton?: boolean;
  orderApi?: OrderApi;
  onRazorpayOpen?: () => void;
  onRazorpayClose?: () => void;
}

export const BuyPrintFormContainer = React.forwardRef<
  BuyPrintFormHandle,
  BuyPrintFormProps
>(function BuyPrintFormContainer(
  { image, onOrderComplete, hideSubmitButton = false, orderApi, onRazorpayOpen, onRazorpayClose },
  ref,
) {
  const { user } = useAuthContext();
  const formRef = React.useRef<HTMLFormElement>(null);
  const api = orderApi ?? new HttpOrderApi();

  const { formData, fieldErrors, handleChange, validate } = useBuyPrintForm(user?.email ?? undefined);
  const { phase, errorMessage, pay } = useRazorpayPayment();

  React.useImperativeHandle(ref, () => ({
    submit: () => {
      if (phase !== "loading") {
        formRef.current?.requestSubmit();
      }
    },
  }), [phase]);

  if (phase === "success") {
    return <BuyPrintSuccess />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (phase === "loading") return;
    const errors = validate();
    if (Object.keys(errors).length > 0) return;

    await pay(api, formData, image, onRazorpayOpen, onRazorpayClose);
    onOrderComplete?.();
  };

  return (
    <ProtectedAuthWrapper description="Authentication required to purchase a print.">
      <BuyPrintFormUI
        ref={formRef}
        formData={formData}
        fieldErrors={fieldErrors}
        disabled={phase === "loading"}
        onSubmit={handleSubmit}
        onChange={handleChange}
        errorMessage={phase === "error" ? errorMessage : null}
        hideSubmitButton={hideSubmitButton}
      />
    </ProtectedAuthWrapper>
  );
});

export { BuyPrintFormContainer as BuyPrintForm };
