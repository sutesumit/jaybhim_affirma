import { escapeHtml } from "@/lib/escape-html";
import type { OrderRow } from "./types";

const SITE_URL = "https://art.sumitsute.com";

export function buildBuyerConfirmationHtml(order: OrderRow): string {
  const truncatedId = order.id.length > 8 ? order.id.slice(0, 8) + "..." : order.id;
  const imageUrl = `${SITE_URL}/documentary-portfolio?image=${encodeURIComponent(order.image_filename)}`;

  const addressParts = [
    order.shipping_name,
    order.shipping_address,
    `${order.shipping_city} - ${order.shipping_pincode}`,
    order.shipping_state,
  ].filter(Boolean);

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;padding:24px;max-width:600px;margin:0 auto;">
  <h2>Thank you for your order!</h2>
  <p>We're delighted to bring your print to life.</p>
  <table style="width:100%;border-collapse:collapse;margin:16px 0;">
    <tr><td style="padding:8px 4px;color:#666;">Order ID</td>
        <td style="padding:8px 4px;">${escapeHtml(truncatedId)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Image</td>
        <td style="padding:8px 4px;"><a href="${escapeHtml(imageUrl)}">${escapeHtml(order.image_filename)}</a></td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Print Size</td>
        <td style="padding:8px 4px;">${escapeHtml(order.print_size)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Amount</td>
        <td style="padding:8px 4px;">₹${(order.amount_paise / 100).toFixed(2)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Shipping Address</td>
        <td style="padding:8px 4px;">${addressParts.map(p => escapeHtml(p)).join("<br>")}</td></tr>
  </table>
  <p>We'll ship within 5–7 business days. You'll receive a notification once your order is on its way.</p>
  <p style="color:#999;font-size:12px;">If you have any questions, reply to this email or contact us.</p>
</body>
</html>`.trim();
}

export function buildOrderEmailHtml(order: OrderRow): string {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="font-family:sans-serif;padding:24px;max-width:600px;margin:0 auto;">
  <h2>New Print Order</h2>
  <table style="width:100%;border-collapse:collapse;margin:16px 0;">
    <tr><td style="padding:8px 4px;color:#666;">Order ID</td>
        <td style="padding:8px 4px;">${escapeHtml(order.id)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Image</td>
        <td style="padding:8px 4px;">${escapeHtml(order.image_filename)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Print Size</td>
        <td style="padding:8px 4px;">${escapeHtml(order.print_size)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Amount</td>
        <td style="padding:8px 4px;">₹${(order.amount_paise / 100).toFixed(2)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Buyer</td>
        <td style="padding:8px 4px;">${escapeHtml(order.shipping_name)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Phone</td>
        <td style="padding:8px 4px;">${escapeHtml(order.shipping_phone)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Email</td>
        <td style="padding:8px 4px;">${escapeHtml(order.shipping_email)}</td></tr>
    <tr><td style="padding:8px 4px;color:#666;">Address</td>
        <td style="padding:8px 4px;">${escapeHtml(order.shipping_address)}, ${escapeHtml(order.shipping_city)} - ${escapeHtml(order.shipping_pincode)}</td></tr>
  </table>
  <p style="color:#999;font-size:12px;">Paid via Razorpay | ${escapeHtml(order.razorpay_payment_id || "—")}</p>
</body>
</html>`.trim();
}
