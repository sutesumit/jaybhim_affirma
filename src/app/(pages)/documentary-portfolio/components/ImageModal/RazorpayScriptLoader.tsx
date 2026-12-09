"use client";

import Script from "next/script";

export function RazorpayScriptLoader() {
  return (
    <Script
      src="https://checkout.razorpay.com/v1/checkout.js"
      strategy="lazyOnload"
    />
  );
}
