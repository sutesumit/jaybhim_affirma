"use client";

import React from "react";
import { SHIPPING_FIELDS, validateAll } from "@/lib/orders/validation-schema";

export function useBuyPrintForm(userEmail?: string) {
  const [formData, setFormData] = React.useState({
    name: "",
    phone: "",
    email: userEmail || "",
    address: "",
    city: "",
    pincode: "",
  });
  const restored = React.useRef(false);

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  React.useEffect(() => {
    if (userEmail) {
      setFormData((prev) => (prev.email ? prev : { ...prev, email: userEmail }));
    }
  }, [userEmail]);

  const isEmpty = (d: typeof formData) =>
    !d.name && !d.phone && !d.address && !d.city && !d.pincode;

  React.useEffect(() => {
    if (!restored.current) return;
    if (isEmpty(formData)) return;
    if (typeof window !== "undefined") {
      localStorage.setItem("buyPrintShippingForm", JSON.stringify(formData));
    }
  }, [formData]);

  React.useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("buyPrintShippingForm");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setFormData((prev) => ({ ...prev, ...parsed }));
        } catch { /* ignore corrupt data */ }
      }
      restored.current = true;
    }
  }, []);

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): Record<string, string> => {
    const errors = validateAll(formData as unknown as Record<string, unknown>, SHIPPING_FIELDS);
    setFieldErrors(errors);
    return errors;
  };

  const reset = () => {
    setFormData({
      name: "",
      phone: "",
      email: userEmail || "",
      address: "",
      city: "",
      pincode: "",
    });
    setFieldErrors({});
  };

  return { formData, fieldErrors, handleChange, validate, reset };
}
