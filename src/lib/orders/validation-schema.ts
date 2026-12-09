export interface FieldRule {
  key: string;
  label: string;
  required: boolean;
  pattern?: RegExp;
  minLength?: number;
  maxLength?: number;
  errorMessages: Record<string, string>;
}

const PHONE_REGEX = /^(\+91|0)?[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PINCODE_REGEX = /^\d{6}$/;

export const SHIPPING_FIELDS: FieldRule[] = [
  {
    key: "name",
    label: "Name",
    required: true,
    minLength: 2,
    maxLength: 100,
    errorMessages: {
      required: "Name is required",
      minLength: "Name must be at least 2 characters",
      maxLength: "Name must be at most 100 characters",
    },
  },
  {
    key: "phone",
    label: "Phone",
    required: true,
    pattern: PHONE_REGEX,
    errorMessages: {
      required: "Phone is required",
      pattern: "Enter a valid 10-digit Indian mobile number",
    },
  },
  {
    key: "email",
    label: "Email",
    required: true,
    pattern: EMAIL_REGEX,
    errorMessages: {
      required: "Email is required",
      pattern: "Enter a valid email address",
    },
  },
  {
    key: "address",
    label: "Address",
    required: true,
    minLength: 5,
    maxLength: 500,
    errorMessages: {
      required: "Address is required",
      minLength: "Address must be at least 5 characters",
      maxLength: "Address must be at most 500 characters",
    },
  },
  {
    key: "city",
    label: "City",
    required: true,
    minLength: 2,
    maxLength: 100,
    errorMessages: {
      required: "City is required",
      minLength: "City must be at least 2 characters",
      maxLength: "City must be at most 100 characters",
    },
  },
  {
    key: "pincode",
    label: "Pincode",
    required: true,
    pattern: PINCODE_REGEX,
    errorMessages: {
      required: "Pincode is required",
      pattern: "Enter a valid 6-digit pincode",
    },
  },
];

export const IMAGE_FIELDS: FieldRule[] = [
  {
    key: "image_filename",
    label: "Image File",
    required: true,
    maxLength: 500,
    errorMessages: {
      required: "image_filename is required.",
      maxLength: "Image filename must be at most 500 characters",
    },
  },
  {
    key: "image_src",
    label: "Image Source",
    required: true,
    maxLength: 2000,
    errorMessages: {
      required: "image_src is required.",
      maxLength: "Image source must be at most 2000 characters",
    },
  },
];

function trim(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function validateField(value: string, rule: FieldRule): string | null {
  if (!value) {
    if (rule.required) return rule.errorMessages.required;
    return null;
  }
  if (rule.minLength !== undefined && value.length < rule.minLength) {
    return rule.errorMessages.minLength;
  }
  if (rule.maxLength !== undefined && value.length > rule.maxLength) {
    return rule.errorMessages.maxLength;
  }
  if (rule.pattern && !rule.pattern.test(value)) {
    return rule.errorMessages.pattern;
  }
  return null;
}

export function validateAll(
  data: Record<string, unknown>,
  rules: FieldRule[],
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const rule of rules) {
    const value = trim(data[rule.key]);
    const error = validateField(value, rule);
    if (error) errors[rule.key] = error;
  }
  return errors;
}

export { trim };
