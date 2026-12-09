import { Resend } from "resend";
import type { OrderRow } from "./types";
import { escapeHtml } from "@/lib/escape-html";
import { buildOrderEmailHtml, buildBuyerConfirmationHtml } from "./email-templates";

let _resend: Resend | null = null;

function getResend(): Resend {
  if (!_resend) {
    _resend = new Resend(process.env.RESEND_API_KEY || "");
  }
  return _resend;
}

export async function sendOwnerOrderEmail(
  order: OrderRow
): Promise<void> {
  const ownerEmail = process.env.PRINT_ORDER_OWNER_EMAIL;
  if (!ownerEmail) {
    console.warn("[orders/email] PRINT_ORDER_OWNER_EMAIL not set — skipping email");
    return;
  }

  if (process.env.NODE_ENV === "development") {
    console.log(
      "[Dev] Owner order email skipped:",
      `To: ${ownerEmail}`,
      `Order: ${order.id}`,
      `Image: ${order.image_filename}`,
      `Buyer: ${escapeHtml(order.shipping_name)}`
    );
    return;
  }

  const subject = `New Print Order: ${order.image_filename}`;
  const html = buildOrderEmailHtml(order);

  const fromEmail = process.env.PRINT_ORDER_FROM_EMAIL || "Print Orders <orders@jaybhimaffirma.com>";

  try {
    const resend = getResend();
    await resend.emails.send({
      from: fromEmail,
      to: ownerEmail,
      subject,
      html,
    });
  } catch (err) {
    console.error("[orders/email] Failed to send owner notification:", err);
  }
}

export async function sendBuyerOrderEmail(
  order: OrderRow
): Promise<void> {
  if (process.env.NODE_ENV === "development") {
    console.log(
      "[Dev] Buyer order email skipped:",
      `To: ${order.shipping_email}`,
      `Order: ${order.id}`,
      `Image: ${order.image_filename}`,
    );
    return;
  }

  const fromEmail = process.env.PRINT_ORDER_FROM_EMAIL || "Print Orders <orders@jaybhimaffirma.com>";

  const subject = `Order Confirmation: ${order.image_filename}`;
  const html = buildBuyerConfirmationHtml(order);

  try {
    const resend = getResend();
    await resend.emails.send({
      from: fromEmail,
      to: order.shipping_email,
      subject,
      html,
    });
  } catch (err) {
    console.error("[orders/email] Failed to send buyer confirmation:", err);
  }
}
