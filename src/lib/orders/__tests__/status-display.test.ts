import { describe, expect, it } from "vitest";
import { deriveDisplayStatus } from "../status-display";

describe("deriveDisplayStatus", () => {
  it("returns Cancelled for cancelled order regardless of fulfillment", () => {
    const result = deriveDisplayStatus("cancelled", null);
    expect(result.label).toBe("Cancelled");
    expect(result.color).toBe("gray");
  });

  it("returns Cancelled for cancelled order even if shipped", () => {
    const result = deriveDisplayStatus("cancelled", "shipped");
    expect(result.label).toBe("Cancelled");
  });

  it("returns Delivered when fulfillment is delivered", () => {
    const result = deriveDisplayStatus("paid", "delivered");
    expect(result.label).toBe("Delivered");
    expect(result.color).toBe("green");
  });

  it("returns Shipped when fulfillment is shipped (status=paid)", () => {
    const result = deriveDisplayStatus("paid", "shipped");
    expect(result.label).toBe("Shipped");
    expect(result.color).toBe("blue");
  });

  it("returns Shipped when fulfillment is shipped (status=pending)", () => {
    const result = deriveDisplayStatus("pending", "shipped");
    expect(result.label).toBe("Shipped");
  });

  it("returns Paid for paid order with no fulfillment", () => {
    const result = deriveDisplayStatus("paid", null);
    expect(result.label).toBe("Paid");
    expect(result.color).toBe("green");
  });

  it("returns Pending for pending order with no fulfillment", () => {
    const result = deriveDisplayStatus("pending", null);
    expect(result.label).toBe("Pending");
    expect(result.color).toBe("yellow");
  });

  it("returns Pending for pending with null fulfillment", () => {
    const result = deriveDisplayStatus("pending", null);
    expect(result.label).toBe("Pending");
  });
});
