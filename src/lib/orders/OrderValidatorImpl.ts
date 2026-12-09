import type {
  CancelOrderRequest,
  CreateOrderRequest,
  FieldErrors,
  IOrderValidator,
  ValidationOutcome,
  VerifyPaymentRequest,
} from "./contracts/IOrderValidator";
import { validateShipping, extractShipping } from "./shipping-validator";
import { validateAll, IMAGE_FIELDS } from "./validation-schema";

const INVALID_BODY: ValidationOutcome<never> = {
  valid: false,
  errors: { _form: "Invalid request body" },
};

function asRecord(body: unknown): Record<string, unknown> | null {
  return typeof body === "object" && body !== null
    ? (body as Record<string, unknown>)
    : null;
}

function trimmedString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function requireField(data: Record<string, unknown>, field: string, errors: FieldErrors): string {
  const value = trimmedString(data[field]);
  if (!value) {
    errors[field] = `${field} is required.`;
  }
  return value;
}

function outcome<T>(errors: FieldErrors, value: T): ValidationOutcome<T> {
  return Object.keys(errors).length > 0 ? { valid: false, errors } : { valid: true, value };
}

export class OrderValidatorImpl implements IOrderValidator {
  validateCreateOrderRequest(body: unknown): ValidationOutcome<CreateOrderRequest> {
    const data = asRecord(body);
    if (!data) return INVALID_BODY;

    const errors: FieldErrors = { ...validateAll(data, IMAGE_FIELDS) };

    const imageFilename = trimmedString(data.image_filename);
    const imageSrc = trimmedString(data.image_src);
    const imageTitle =
      typeof data.image_title === "string" ? data.image_title.trim() : imageFilename;

    const shipping = extractShipping(data.shipping);
    if (!shipping) {
      Object.assign(errors, validateShipping(data.shipping).errors);
      return { valid: false, errors };
    }

    return outcome(errors, {
      shipping,
      imageFilename,
      imageSrc,
      imageTitle,
    });
  }

  validateVerifyPaymentRequest(body: unknown): ValidationOutcome<VerifyPaymentRequest> {
    const data = asRecord(body);
    if (!data) return INVALID_BODY;

    const errors: FieldErrors = {};
    const razorpayOrderId = requireField(data, "razorpay_order_id", errors);
    const razorpayPaymentId = requireField(data, "razorpay_payment_id", errors);
    const razorpaySignature = requireField(data, "razorpay_signature", errors);
    const orderDbId = requireField(data, "order_db_id", errors);

    return outcome(errors, { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderDbId });
  }

  validateCancelOrderRequest(body: unknown): ValidationOutcome<CancelOrderRequest> {
    const data = asRecord(body);
    if (!data) return INVALID_BODY;

    const errors: FieldErrors = {};
    const orderId = requireField(data, "order_id", errors);

    return outcome(errors, { orderId });
  }
}
