"use client";

import React from "react";
import type { OrderApi } from "./OrderApiService";
import type { BuyPrintImage } from "./BuyPrintImage";

interface ShippingFormData {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
}

type PaymentPhase = "idle" | "loading" | "error" | "success";

export function useRazorpayPayment() {
  const [phase, setPhase] = React.useState<PaymentPhase>("idle");
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  const pay = async (
    api: OrderApi,
    shippingFormData: ShippingFormData,
    image: BuyPrintImage,
    onRazorpayOpen?: () => void,
    onRazorpayClose?: () => void,
  ) => {
    setPhase("loading");
    setErrorMessage(null);

    try {
      const createResult = await api.createOrder({
        image_filename: image.filename,
        image_src: image.src,
        image_title: image.filename,
        shipping: {
          name: shippingFormData.name.trim(),
          phone: shippingFormData.phone.trim(),
          email: shippingFormData.email.trim(),
          address: shippingFormData.address.trim(),
          city: shippingFormData.city.trim(),
          pincode: shippingFormData.pincode.trim(),
        },
      });

      if (typeof window.Razorpay !== "function") {
        throw new Error("Payment system not loaded. Please refresh.");
      }

      onRazorpayOpen?.();

      const rzp = new window.Razorpay({
        key: createResult.razorpay_key_id,
        amount: createResult.amount_paise,
        currency: createResult.currency || "INR",
        name: "Art by Sumit Sute",
        order_id: createResult.razorpay_order_id,
        handler: async (response: any) => {
          try {
            await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              order_db_id: createResult.order_db_id,
            });

            setPhase("success");
          } catch {
            setPhase("error");
            setErrorMessage(
              "Payment confirmed but verification failed. Contact support.",
            );
          }
          onRazorpayClose?.();
        },
        modal: {
          ondismiss: () => {
            setPhase("idle");
            onRazorpayClose?.();
          },
        },
        prefill: {
          name: shippingFormData.name.trim(),
          email: shippingFormData.email.trim(),
          contact: shippingFormData.phone.trim(),
        },
        theme: { color: "#6366f1" },
      });

      rzp.on("payment.failed", (response: any) => {
        setPhase("error");
        setErrorMessage(
          response.error?.description || "Payment failed. Please try again.",
        );
      });

      rzp.open();
    } catch (err: unknown) {
      setPhase("error");
      onRazorpayClose?.();
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  const reset = () => {
    setPhase("idle");
    setErrorMessage(null);
  };

  return { phase, errorMessage, pay, reset };
}
