import React from "react";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ImageModal } from "./ImageModal";

const toastMock = vi.fn();
const imageLikeButtonMock = vi.fn();

const { mockUseAuthContext } = vi.hoisted(() => ({
  mockUseAuthContext: vi.fn(),
}));

vi.mock("@/auth/useAuthContext", () => ({
  useAuthContext: mockUseAuthContext,
}));

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) =>
      React.createElement("div", props, children),
    span: ({ children, ...props }: React.HTMLAttributes<HTMLSpanElement>) =>
      React.createElement("span", props, children),
  },
}));

vi.mock("@/hooks", () => ({
  randomInRange: () => 0,
}));

vi.mock("@/hooks/use-toast", () => ({
  useToast: () => ({
    toast: toastMock,
  }),
}));

vi.mock("@/components/ui/dialog", () => ({
  DialogHeader: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", null, children),
  DialogFooter: ({ children }: { children: React.ReactNode }) =>
    React.createElement("div", null, children),
  DialogTitle: ({ children }: { children: React.ReactNode }) =>
    React.createElement("h2", null, children),
}));

vi.mock("@/components/features/protected", () => ({
  ProtectedActionDrawer: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
  ProtectedAuthWrapper: ({ children }: { children: React.ReactNode }) =>
    React.createElement(React.Fragment, null, children),
}));

vi.mock("@/components/features/likes", () => ({
  ImageLikeButton: (props: { pathName: string }) => {
    imageLikeButtonMock(props);
    return React.createElement("button", { type: "button" }, "Like image");
  },
}));

vi.mock("../GalleryImageViewport", () => ({
  GalleryImageViewport: ({ image }: { image: { alt: string } }) =>
    React.createElement("div", null, image.alt),
}));

vi.mock("@/components/features/buy-print", async () => {
  const React = await import("react");
  const BuyPrintFormMock = ({ image }: { image: { filename: string } }) =>
    React.createElement("div", { "data-testid": "buy-print-form" }, [
      React.createElement(
        "label",
        { key: "name-label", htmlFor: "print-name" },
        "Name",
      ),
      React.createElement("input", {
        key: "name-input",
        id: "print-name",
        type: "text",
      }),
    ]);
  return {
    BuyPrintForm: BuyPrintFormMock,
    BuyPrintFormContainer: BuyPrintFormMock,
    BuyPrintSection: ({ show }: { show: boolean }) =>
      show ? React.createElement(BuyPrintFormMock, { image: { filename: "test.jpg" } }) : null,
    OrderStatusSection: () => null,
    OrderStatusList: () => null,
    useOrdersQuery: () => ({ orders: [], loading: false, refresh: vi.fn() }),
    useCancelOrder: () => ({ cancelOrder: vi.fn() }),
    BuyPrintFormHandle: null,
  };
});

vi.mock("next/script", () => {
  const React = require("react");
  return {
    __esModule: true,
    default: ({ src, strategy }: { src: string; strategy: string }) =>
      React.createElement("script", {
        "data-src": src,
        "data-strategy": strategy,
      }),
  };
});

const mockImage = {
  filename: "photo-1.jpg",
  src: "/photo-1.jpg",
  alt: "Photo 1",
  caption: "Caption",
  year: "2024",
};

describe("ImageModal", () => {
  afterEach(() => {
    cleanup();
  });

  beforeEach(() => {
    toastMock.mockReset();
    imageLikeButtonMock.mockReset();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: false,
      user: null,
      loading: false,
    });
    vi.restoreAllMocks();
  });

  it("calls onShowBuyFormChange when 'Get this print' is clicked", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: { id: "u1", email: "a@b.com", created_at: "2024" },
      loading: false,
    });

    const onShowBuyFormChange = vi.fn();
    const onRazorpayOpenChange = vi.fn();

    render(React.createElement(ImageModal, { image: mockImage, showBuyForm: false, onShowBuyFormChange, onRazorpayOpenChange }));

    await user.click(screen.getByRole("button", { name: /buy photo/i }));

    expect(onShowBuyFormChange).toHaveBeenCalledWith(true);
  });

  it("shows buy form when showBuyForm is true", () => {
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: { id: "u1", email: "a@b.com", created_at: "2024" },
      loading: false,
    });

    const onShowBuyFormChange = vi.fn();
    const onRazorpayOpenChange = vi.fn();

    render(React.createElement(ImageModal, { image: mockImage, showBuyForm: true, onShowBuyFormChange, onRazorpayOpenChange }));

    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /pay for print/i }),
    ).toBeInTheDocument();
  });

  it("does not hide the form — button remains Pay after form is open", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: { id: "u1", email: "a@b.com", created_at: "2024" },
      loading: false,
    });

    const onShowBuyFormChange = vi.fn();
    const onRazorpayOpenChange = vi.fn();

    render(React.createElement(ImageModal, { image: mockImage, showBuyForm: true, onShowBuyFormChange, onRazorpayOpenChange }));

    await user.click(screen.getByRole("button", { name: /pay for print/i }));
    // Clicking the Pay button triggers form submission, not hide
    expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /pay for print/i }),
    ).toBeInTheDocument();
  });

  it("does NOT show coming-soon toast when print button is clicked", async () => {
    const user = userEvent.setup();
    mockUseAuthContext.mockReturnValue({
      isAuthenticated: true,
      user: { id: "u1", email: "a@b.com", created_at: "2024" },
      loading: false,
    });

    const onShowBuyFormChange = vi.fn();
    const onRazorpayOpenChange = vi.fn();

    render(React.createElement(ImageModal, { image: mockImage, showBuyForm: false, onShowBuyFormChange, onRazorpayOpenChange }));

    await user.click(screen.getByRole("button", { name: /buy photo/i }));

    expect(toastMock).not.toHaveBeenCalledWith(
      expect.objectContaining({ title: "Coming Soon" }),
    );
  });

  it("passes an image-specific like path and label to the like control", () => {
    render(
      React.createElement(ImageModal, {
        image: {
          filename: "photo 1.jpg",
          src: "/photo-1.jpg",
          alt: "Photo 1",
          caption: "Caption",
          year: "2024",
        },
        showBuyForm: false,
        onShowBuyFormChange: vi.fn(),
        onRazorpayOpenChange: vi.fn(),
      }),
    );

    expect(imageLikeButtonMock).toHaveBeenCalledWith({
      pathName: "/documentary-portfolio?image=photo%201.jpg",
    });
  });

  it("copies the current URL and shows success feedback when share is clicked", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);

    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        href: "https://example.com/documentary-portfolio?image=photo-1.jpg",
      },
    });
    Object.defineProperty(window.navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(
      React.createElement(ImageModal, {
        image: {
          filename: "photo-1.jpg",
          src: "/photo-1.jpg",
          alt: "Photo 1",
          caption: "Caption",
          year: "2024",
        },
        showBuyForm: false,
        onShowBuyFormChange: vi.fn(),
        onRazorpayOpenChange: vi.fn(),
      }),
    );

    const shareButtons = screen.getAllByRole("button", {
      name: "Share this image",
    });

    await user.click(shareButtons[shareButtons.length - 1]);

    expect(writeText).toHaveBeenCalledWith(
      "https://example.com/documentary-portfolio?image=photo-1.jpg",
    );
    expect(toastMock).toHaveBeenCalledWith({
      variant: "success",
      title: "Link Copied",
      description: "The link is with you now. Pass it along.",
    });
  });
});
