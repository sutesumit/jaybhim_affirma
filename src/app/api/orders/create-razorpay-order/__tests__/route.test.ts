import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import type { Mock } from "vitest";
import { ORDER_AMOUNT_PAISE, ORDER_CURRENCY } from "@/lib/orders/constants";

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

vi.mock("../CreateOrderFlow", () => ({
  CreateOrderFlow: vi.fn().mockImplementation(function (this: any, deps: any) {
    this.execute = mockFlowExecute;
  }),
}));

function mockRequest(body: unknown): Request {
  return new Request("http://localhost:3000/api/orders/create-razorpay-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

const validBody = {
  image_filename: "sunset-palace.jpg",
  image_src: "/images/sunset-palace.jpg",
  image_title: "Sunset Palace",
  shipping: {
    name: "Rohit Sharma",
    phone: "+919876543210",
    email: "rohit@example.com",
    address: "42 Marine Drive, Colaba",
    city: "Mumbai",
    pincode: "400001",
  },
};

const authenticatedUser = {
  id: "user-abc-123",
  email: "rohit@example.com",
  phone: null,
  display_name: "Rohit Sharma",
  created_at: "2026-01-01T00:00:00Z",
  accessToken: "jwt_test_token",
};

import { POST } from "../route";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("POST /api/orders/create-razorpay-order", () => {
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

  it("delegates to CreateOrderFlow on success", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: true,
        razorpay_order_id: "order_abc123",
        razorpay_key_id: "key_test",
        amount_paise: ORDER_AMOUNT_PAISE,
        currency: ORDER_CURRENCY,
        order_db_id: "db-ord-001",
        image_title: "Sunset Palace",
      }), { status: 200, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.razorpay_order_id).toBe("order_abc123");
    expect(mockFlowExecute).toHaveBeenCalledTimes(1);
  });

  it("returns correct error when flow returns 400", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Validation failed.",
        errors: { image_filename: "image_filename is required." },
      }), { status: 400, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest({ ...validBody, image_filename: "" }));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.errors?.image_filename).toBeTruthy();
  });

  it("returns 502 when flow returns 502", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Payment gateway error.",
      }), { status: 502, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(502);
    expect(body.success).toBe(false);
  });

  it("returns 500 when flow returns 500", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFlowExecute.mockResolvedValueOnce(
      new Response(JSON.stringify({
        success: false,
        error: "Failed to create order.",
      }), { status: 500, headers: { "Content-Type": "application/json" } }),
    );

    const response = await POST(mockRequest(validBody));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
  });
});
