import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const mockGetAuthenticatedUser = vi.fn();
const mockFlowExecute = vi.fn();
const mockContainerResolve = vi.fn();

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
  },
}));

vi.mock("@/lib/di/container", () => ({
  container: {
    resolve: (token: symbol) => mockContainerResolve(token),
  },
}));

vi.mock("@/lib/di/register-services", () => ({
  registerServices: () => {},
}));

vi.mock("@/lib/supabase", () => ({
  getServerSupabase: () => ({}),
  getAdminSupabase: () => ({}),
}));

vi.mock("../VerifyPaymentFlow", () => ({
  VerifyPaymentFlow: vi.fn().mockImplementation(function (this: any, deps: any) {
    this.execute = mockFlowExecute;
  }),
}));

import { POST } from "../route";

function mockRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/orders/verify-payment", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const authenticatedUser = {
  id: "user-abc-123",
  email: "rohit@example.com",
  phone: null,
  display_name: "Rohit Sharma",
  created_at: "2026-01-01T00:00:00Z",
  accessToken: "jwt_test_token",
};

const validBody = {
  razorpay_order_id: "order_abc123",
  razorpay_payment_id: "pay_xyz789",
  razorpay_signature: "some_signature",
  order_db_id: "db-ord-001",
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/orders/verify-payment", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(null);

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/auth/i);
  });

  it("returns 401 when user has no access token", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      ...authenticatedUser,
      accessToken: undefined,
    });

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/session/i);
  });

  it("delegates to VerifyPaymentFlow on success", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: true,
        order: { id: "db-ord-001", status: "paid" },
      }), { status: 200, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.order.status).toBe("paid");
    expect(mockFlowExecute).toHaveBeenCalledTimes(1);
  });

  it("returns correct error when flow returns 400", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Missing required fields.",
        errors: { razorpay_signature: "razorpay_signature is required." },
      }), { status: 400, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest({}));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
  });

  it("returns 404 when flow returns 404", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Order not found.",
      }), { status: 404, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(404);
    expect(body.success).toBe(false);
  });

  it("returns 500 when flow returns 500", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Internal server error",
      }), { status: 500, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
  });
});
