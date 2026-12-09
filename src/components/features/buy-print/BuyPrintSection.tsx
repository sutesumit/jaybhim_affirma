"use client";

import React from "react";
import { BuyPrintForm } from "./BuyPrintForm";
import type { BuyPrintFormHandle } from "./BuyPrintFormContainer";
import type { BuyPrintImage } from "./BuyPrintImage";
import type { OrderApi } from "./OrderApiService";

interface BuyPrintSectionProps {
  image: BuyPrintImage;
  show: boolean;
  onShowChange: (show: boolean) => void;
  onRazorpayOpenChange: (open: boolean) => void;
  onOrderComplete: () => void;
  buyFormRef: React.RefObject<BuyPrintFormHandle | null>;
}

export function BuyPrintSection({
  image,
  show,
  onOrderComplete,
  onRazorpayOpenChange,
  buyFormRef,
}: BuyPrintSectionProps) {
  if (!show) return null;

  return (
    <div className="rounded-sm glass-hover">
      <BuyPrintForm
        ref={buyFormRef}
        image={image}
        hideSubmitButton
        onOrderComplete={onOrderComplete}
        onRazorpayOpen={() => onRazorpayOpenChange(true)}
        onRazorpayClose={() => onRazorpayOpenChange(false)}
      />
    </div>
  );
}
