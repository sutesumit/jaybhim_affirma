import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { GET } from "../route";

const mockGetAuthenticatedUser = vi.fn();
const mockFindAllByUserAndImage = vi.fn();

vi.mock("@/lib/auth/auth-manager", () => ({
  AuthManager: {
    getAuthenticatedUser: () => mockGetAuthenticatedUser(),
  },
}));

vi.mock("@/lib/supabase", () => ({
  getServerSupabase: () => ({}),
}));

vi.mock("@/lib/di", () => ({
  ORDER_REPOSITORY: Symbol("ORDER_REPOSITORY"),
  getContainer: () => ({
    resolve: () => ({
      findAllByUserAndImage: (...args: unknown[]) => mockFindAllByUserAndImage(...args),
    }),
  }),
}));

function mockRequest(imageFilename: string | null): Request {
  const url = imageFilename
    ? `http://localhost:3000/api/orders?image_filename=${encodeURIComponent(imageFilename)}`
    : "http://localhost:3000/api/orders";
  return new Request(url, { method: "GET" });
}

const authenticatedUser = {
  id: "user-abc-123",
  email: "rohit@example.com",
  phone: null,
  display_name: "Rohit Sharma",
  created_at: "2026-01-01T00:00:00Z",
  accessToken: "jwt_test_token",
};

const mockOrderRow = {
  id: "ord-001",
  user_id: "user-abc-123",
  image_filename: "sunset-palace.jpg",
  image_src: "/images/sunset-palace.jpg",
  image_title: "Sunset Palace",
  amount_paise: 100,
  currency: "INR",
  print_size: "12x18 inches",
  razorpay_order_id: "order_abc123",
  razorpay_payment_id: "pay_abc123",
  razorpay_signature: "sig_abc123",
  shipping_name: "Rohit Sharma",
  shipping_phone: "+919876543210",
  shipping_email: "rohit@example.com",
  shipping_address: "42 Marine Drive, Colaba",
  shipping_city: "Mumbai",
  shipping_pincode: "400001",
  shipping_state: "Maharashtra",
  status: "paid",
  paid_at: "2026-06-01T12:00:00Z",
  created_at: "2026-06-01T11:00:00Z",
  updated_at: "2026-06-01T12:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/orders", () => {
  it("returns 401 when not authenticated", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(null);

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/auth/i);
  });

  it("returns 400 when image_filename is missing", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);

    const response = await GET(mockRequest(null));
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/image_filename/i);
  });

  it("returns paid order in orders array", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFindAllByUserAndImage.mockResolvedValueOnce({
      data: [mockOrderRow],
      error: null,
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.orders).toEqual([mockOrderRow]);
  });

  it("returns pending order in orders array when no paid order exists", async () => {
    const pendingRow = { ...mockOrderRow, status: "pending", paid_at: null };
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFindAllByUserAndImage.mockResolvedValueOnce({
      data: [pendingRow],
      error: null,
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.orders).toEqual([pendingRow]);
  });

  it("returns empty orders array when no orders exist", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFindAllByUserAndImage.mockResolvedValueOnce({
      data: [],
      error: null,
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.orders).toEqual([]);
  });

  it("returns multiple orders in orders array sorted by created_at DESC", async () => {
    const olderRow = {
      ...mockOrderRow,
      id: "ord-002",
      status: "cancelled",
      created_at: "2026-05-01T11:00:00Z",
    };
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFindAllByUserAndImage.mockResolvedValueOnce({
      data: [mockOrderRow, olderRow],
      error: null,
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.success).toBe(true);
    expect(body.orders).toEqual([mockOrderRow, olderRow]);
  });

  it("returns 500 when database query fails", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce(authenticatedUser);
    mockFindAllByUserAndImage.mockResolvedValueOnce({
      data: [],
      error: new Error("DB connection failed"),
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(500);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/failed/i);
  });

  it("returns 401 when user has no accessToken", async () => {
    mockGetAuthenticatedUser.mockResolvedValueOnce({
      ...authenticatedUser,
      accessToken: undefined,
    });

    const response = await GET(mockRequest("sunset-palace.jpg"));
    const body = await response.json();

    expect(response.status).toBe(401);
    expect(body.success).toBe(false);
    expect(body.error).toMatch(/session/i);
  });
});