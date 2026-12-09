import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const mockFlowExecute = vi.fn();
const mockOrderNotifier = { notifyWebhookError: vi.fn() };
const mockContainerResolve = vi.fn((token: symbol) => {
  if (String(token).includes("ORDER_NOTIFIER")) return mockOrderNotifier;
  return {};
});

vi.mock("@/lib/di/container", () => ({
  container: {
    resolve: (token: symbol) => mockContainerResolve(token),
  },
}));

vi.mock("@/lib/di/register-services", () => ({
  registerServices: () => {},
}));

vi.mock("@/lib/supabase", () => ({
  getAdminSupabase: () => ({}),
}));

vi.mock("../WebhookFlow", () => ({
  WebhookFlow: vi.fn().mockImplementation(function (this: any, deps: any) {
    this.execute = mockFlowExecute;
  }),
}));

import { POST } from "../route";

function mockRequest(body: unknown, signature?: string): Request {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (signature !== undefined) {
    headers["X-Razorpay-Signature"] = signature;
  }
  return new Request("http://localhost:3000/api/razorpay/webhook", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

const paymentCapturedPayload = {
  event: "payment.captured",
  payload: {
    payment: {
      entity: {
        id: "pay_xyz789",
        order_id: "order_abc123",
      },
    },
  },
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/razorpay/webhook", () => {
  it("returns 401 when X-Razorpay-Signature header is missing", async () => {
    const response = await POST(mockRequest(paymentCapturedPayload));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.error).toMatch(/Missing signature/i);
  });

  it("delegates to WebhookFlow when request is valid", async () => {
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({ status: "marked_paid" }), { status: 200, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(
      mockRequest(paymentCapturedPayload, "valid_signature"),
    );
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.status).toBe("marked_paid");
    expect(mockFlowExecute).toHaveBeenCalledTimes(1);
  });

  it("handles unexpected errors with 500", async () => {
    mockFlowExecute.mockRejectedValueOnce(new Error("Unexpected failure"));

    const response = await POST(
      mockRequest(paymentCapturedPayload, "valid_signature"),
    );
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.error).toMatch(/Update failed/i);
    expect(mockOrderNotifier.notifyWebhookError).toHaveBeenCalledWith("Unexpected failure");
  });
});
