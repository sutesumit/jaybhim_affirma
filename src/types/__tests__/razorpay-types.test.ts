import { describe, it, expect, vi } from "vitest";
import { ORDER_AMOUNT_PAISE } from "@/lib/orders/constants";

describe("razorpay.d.ts type declarations", () => {
  it("compiles successfully alongside a usage that mimics BuyPrintForm", () => {
    class RazorpayMock {
      open = vi.fn();
      constructor(_opts: RazorpayOptions) {}
    }
    vi.stubGlobal("Razorpay", RazorpayMock as unknown as RazorpayConstructor);

    const options: RazorpayOptions = {
      key: "rzp_test_xxx",
      amount: ORDER_AMOUNT_PAISE,
      currency: "INR",
      name: "Test",
      order_id: "order_xxx",
      handler: () => {},
      modal: { ondismiss: () => {} },
      prefill: { name: "A", email: "a@b.com", contact: "9999999999" },
      theme: { color: "#6366f1" },
    };
    expect(options.key).toBe("rzp_test_xxx");

    const response: RazorpaySuccessResponse = {
      razorpay_payment_id: "pay_xxx",
      razorpay_order_id: "order_xxx",
      razorpay_signature: "sig_xxx",
    };
    expect(response.razorpay_payment_id).toBe("pay_xxx");

    const rzp = new window.Razorpay(options);
    expect(rzp).toBeDefined();
  });
});
