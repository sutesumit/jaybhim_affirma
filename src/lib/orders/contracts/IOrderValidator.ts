import type { ShippingFields } from "../types";

/** Field name → human-readable error. `_form` is used when the body itself is unusable. */
export type FieldErrors = Record<string, string>;

export type ValidationOutcome<T> =
  | { valid: true; value: T }
  | { valid: false; errors: FieldErrors };

export interface CreateOrderRequest {
  shipping: ShippingFields;
  imageFilename: string;
  imageSrc: string;
  imageTitle: string;
}

export interface VerifyPaymentRequest {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  orderDbId: string;
}

export interface CancelOrderRequest {
  orderId: string;
}

export interface IOrderValidator {
  validateCreateOrderRequest(body: unknown): ValidationOutcome<CreateOrderRequest>;
  validateVerifyPaymentRequest(body: unknown): ValidationOutcome<VerifyPaymentRequest>;
  validateCancelOrderRequest(body: unknown): ValidationOutcome<CancelOrderRequest>;
}
