import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BuyPrintForm } from "../BuyPrintForm";
import { ORDER_AMOUNT_PAISE } from "@/lib/orders/constants";

const { mockUseAuthContext } = vi.hoisted(() => ({
  mockUseAuthContext: vi.fn(),
}));

const { localStorageStore } = vi.hoisted(() => ({
  localStorageStore: {} as Record<string, string>,
}));

vi.mock("@/auth/useAuthContext", () => ({
  useAuthContext: mockUseAuthContext,
}));

vi.mock("@/components/features/protected", async () => {
  const React = await import("react");
  return {
    ProtectedAuthWrapper: function ({
      children,
    }: {
      children: React.ReactNode;
    }) {
      const ctx = mockUseAuthContext();
      if (!ctx.isAuthenticated) {
        return React.createElement("div", null, "Authentication Required");
      }
      return React.createElement(React.Fragment, null, children);
    },
  };
});

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({ toast: vi.fn() }),
}));

const mockImage = {
  filename: "photo-1.jpg",
  src: "/documentary_portfolio/photo-1.jpg",
  alt: "Photo 1",
  year: "2024",
  caption: "Test caption",
};

const mockUser = {
  id: "user-1",
  email: "test@example.com",
  display_name: "Test User",
  created_at: "2024-01-01",
};

const validShipping = {
  name: "Test User",
  phone: "9876543210",
  email: "test@example.com",
  address: "123 Test Street, Test Area",
  city: "Mumbai",
  pincode: "400001",
};

function fillForm(user: ReturnType<typeof userEvent.setup>) {
  return {
    async name(val: string) {
      await user.type(screen.getByLabelText(/name/i), val);
    },
    async phone(val: string) {
      await user.type(screen.getByLabelText(/phone/i), val);
    },
    async address(val: string) {
      await user.type(screen.getByLabelText(/address/i), val);
    },
    async city(val: string) {
      await user.type(screen.getByLabelText(/city/i), val);
    },
    async pincode(val: string) {
      await user.type(screen.getByLabelText(/pincode/i), val);
    },
  };
}

describe("BuyPrintForm", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    vi.clearAllMocks();
    Object.keys(localStorageStore).forEach((k) => delete localStorageStore[k]);
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => localStorageStore[key] ?? null,
      setItem: (key: string, value: string) => { localStorageStore[key] = value; },
      removeItem: (key: string) => { delete localStorageStore[key]; },
    });
    vi.stubGlobal("Razorpay", undefined);
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          razorpay_order_id: "order_xyz",
          razorpay_key_id: "rzp_test_xxx",
          amount_paise: ORDER_AMOUNT_PAISE,
          currency: "INR",
          order_db_id: "uuid-123",
        }),
      }),
    );
  });

  it("renders AuthCard when user is not authenticated", () => {
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: false,
      user: null,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    expect(screen.getByText(/authentication required/i)).toBeInTheDocument();
  });

  it("renders 6-field shipping form when authenticated", () => {
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/city/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/pincode/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /pay/i })).toBeInTheDocument();
  });

  it("pre-fills email from authenticated user", () => {
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: { ...mockUser, email: "prefilled@example.com" },
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    expect(screen.getByLabelText(/email/i)).toHaveValue(
      "prefilled@example.com",
    );
  });

  it("shows field-level validation errors when submitting empty form", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    const emailInput = screen.getByLabelText(/email/i);
    await user.clear(emailInput);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(screen.getByText(/name.*required/i)).toBeInTheDocument();
    expect(screen.getByText(/phone.*required/i)).toBeInTheDocument();
    expect(screen.getByText(/address.*required/i)).toBeInTheDocument();
  });

  it("shows phone validation error for invalid number", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    const emailInput = screen.getByLabelText(/email/i);
    await user.clear(emailInput);

    await user.type(screen.getByLabelText(/phone/i), "12345");
    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(screen.getByText(/valid.*10-digit/i)).toBeInTheDocument();
  });

  it("shows pincode validation error", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    const emailInput = screen.getByLabelText(/email/i);
    await user.clear(emailInput);

    await user.type(screen.getByLabelText(/pincode/i), "12");
    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(screen.getByText(/valid.*6-digit/i)).toBeInTheDocument();
  });

  it("calls create-razorpay-order API on valid submit", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        razorpay_order_id: "order_xyz",
        razorpay_key_id: "rzp_test_xxx",
        amount_paise: ORDER_AMOUNT_PAISE,
        currency: "INR",
        order_db_id: "uuid-123",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/orders/create-razorpay-order",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("image_filename"),
      }),
    );
  });

  it("shows error message when create-order API returns 502", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => ({ error: "Payment gateway error." }),
    });
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(screen.getByText(/try again/i)).toBeInTheDocument();
  });

  it("shows green success confirmation after verify-payment succeeds", async () => {
    const user = userEvent.setup();
    let rzpHandler: (r: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => void;

    class RazorpayMock {
      open = vi.fn();
      constructor(opts: { handler: typeof rzpHandler }) {
        rzpHandler = opts.handler;
      }
    }
    vi.stubGlobal("Razorpay", RazorpayMock);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          razorpay_order_id: "order_xyz",
          razorpay_key_id: "rzp_test_xxx",
          amount_paise: ORDER_AMOUNT_PAISE,
          currency: "INR",
          order_db_id: "uuid-123",
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    await rzpHandler!({
      razorpay_payment_id: "pay_1",
      razorpay_order_id: "order_xyz",
      razorpay_signature: "sig_1",
    });

    expect(await screen.findByText(/payment confirmed/i)).toBeInTheDocument();
  });

  it("returns to form with data preserved when Razorpay overlay is dismissed", async () => {
    const user = userEvent.setup();
    let onDismiss: () => void;

    class RazorpayMock {
      open = vi.fn();
      constructor(opts: { modal?: { ondismiss?: () => void } }) {
        onDismiss = opts.modal?.ondismiss || (() => {});
      }
    }
    vi.stubGlobal("Razorpay", RazorpayMock);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        razorpay_order_id: "order_xyz",
        razorpay_key_id: "rzp_test_xxx",
        amount_paise: ORDER_AMOUNT_PAISE,
        currency: "INR",
        order_db_id: "uuid-123",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    onDismiss!();

    expect(screen.getByLabelText(/name/i)).toHaveValue(validShipping.name);
    expect(screen.getByLabelText(/phone/i)).toHaveValue(validShipping.phone);
  });

  it("onOrderComplete callback fires when payment succeeds", async () => {
    const user = userEvent.setup();
    const onOrderComplete = vi.fn();
    let rzpHandler: (r: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
    }) => void;

    class RazorpayMock {
      open = vi.fn();
      constructor(opts: { handler: typeof rzpHandler }) {
        rzpHandler = opts.handler;
      }
    }
    vi.stubGlobal("Razorpay", RazorpayMock);
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          razorpay_order_id: "order_xyz",
          razorpay_key_id: "rzp_test_xxx",
          amount_paise: ORDER_AMOUNT_PAISE,
          currency: "INR",
          order_db_id: "uuid-123",
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(
      <BuyPrintForm image={mockImage} onOrderComplete={onOrderComplete} />,
    );

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    await rzpHandler!({
      razorpay_payment_id: "pay_1",
      razorpay_order_id: "order_xyz",
      razorpay_signature: "sig_1",
    });

    expect(onOrderComplete).toHaveBeenCalledOnce();
  });

  it("shows spinner on button while loading", async () => {
    const user = userEvent.setup();
    let resolveFetch: (v: unknown) => void;
    const fetchMock = vi.fn().mockReturnValue(
      new Promise((r) => {
        resolveFetch = r;
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    const form = fillForm(user);
    await form.name(validShipping.name);
    await form.phone(validShipping.phone);
    await form.address(validShipping.address);
    await form.city(validShipping.city);
    await form.pincode(validShipping.pincode);

    await user.click(screen.getByRole("button", { name: /pay/i }));

    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByText(/processing/i)).toBeInTheDocument();

    resolveFetch!({
      ok: true,
      json: async () => ({
        success: true,
        razorpay_order_id: "order_xyz",
        razorpay_key_id: "rzp_test_xxx",
        amount_paise: ORDER_AMOUNT_PAISE,
        currency: "INR",
        order_db_id: "uuid-123",
      }),
    });
  });

  it("restores shipping form from localStorage on mount", () => {
    const stored = { ...validShipping };
    localStorageStore["buyPrintShippingForm"] = JSON.stringify(stored);
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);
    expect(screen.getByLabelText(/name/i)).toHaveValue(stored.name);
    expect(screen.getByLabelText(/phone/i)).toHaveValue(stored.phone);
    expect(screen.getByLabelText(/email/i)).toHaveValue(stored.email);
    expect(screen.getByLabelText(/address/i)).toHaveValue(stored.address);
    expect(screen.getByLabelText(/city/i)).toHaveValue(stored.city);
    expect(screen.getByLabelText(/pincode/i)).toHaveValue(stored.pincode);
  });

  it("persists shipping form data to localStorage on change", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: mockUser,
      loading: false,
    });
    render(<BuyPrintForm image={mockImage} />);

    await user.type(screen.getByLabelText(/name/i), "Test Name");

    const stored = JSON.parse(localStorageStore["buyPrintShippingForm"]);
    expect(stored.name).toBe("Test Name");
  });
});
