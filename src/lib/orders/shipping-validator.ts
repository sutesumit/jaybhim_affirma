import type { ShippingFields, ValidationResult } from "./types";
import { SHIPPING_FIELDS, validateAll, trim } from "./validation-schema";

export function validateShipping(raw: unknown): ValidationResult {
  if (typeof raw !== "object" || raw === null) {
    return { valid: false, errors: { _form: "Invalid request body" } };
  }

  const errors = validateAll(raw as Record<string, unknown>, SHIPPING_FIELDS);
  return { valid: Object.keys(errors).length === 0, errors };
}

export function extractShipping(raw: unknown): ShippingFields | null {
  const result = validateShipping(raw);
  if (!result.valid) return null;

  const data = raw as Record<string, unknown>;
  return {
    name: trim(data.name),
    phone: trim(data.phone),
    email: trim(data.email),
    address: trim(data.address),
    city: trim(data.city),
    pincode: trim(data.pincode),
    state: typeof data.state === "string" ? data.state.trim() : "",
  };
}
