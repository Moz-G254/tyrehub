import type { OrderEnquiry } from '@/orders';
import { formatAud } from '@/data/tyres';

/**
 * Business contact details for order enquiry links.
 * Update these values to change the destinations across the whole site.
 */
export const WHATSAPP_PHONE_NUMBER = '14505904464';
export const BUSINESS_EMAIL = 'support@tyrehub.com.au';
/** Facebook Page ID or username for Messenger (without the @ prefix). */
export const MESSENGER_PAGE_ID = '1440132322523912';

export type ContactMethod = 'WhatsApp' | 'Email' | 'Messenger';

/**
 * Build a pre-filled order enquiry message body.
 * Shared by WhatsApp and Email links so the content is identical everywhere.
 */
export function buildOrderMessage(order: OrderEnquiry): string {
  const lines: string[] = [
    `Hi TyreHub Australia, I'd like to confirm my order request.`,
    '',
    `Order reference: ${order.reference}`,
    `Name: ${order.customer.name}`,
    `Email: ${order.customer.email}`,
    `Phone: ${order.customer.phone}`,
    `Vehicle: ${order.vehicle.make} ${order.vehicle.model} ${order.vehicle.year}`.trim(),
    '',
    'Items:',
    ...order.items.map(
      (item) =>
        `• ${item.brand} ${item.name} — ${item.size} (Qty: ${item.quantity}) @ ${formatAud(item.unitPrice)} each`
    ),
    '',
    `Estimated subtotal: ${formatAud(order.subtotal)}`,
    `Shipping (estimated): ${order.shipping === 0 ? 'Free' : formatAud(order.shipping)}`,
    `Estimated total: ${formatAud(order.total)}`,
    '',
    `Delivery preference: ${order.delivery.preference}`,
    `Delivery address: ${order.delivery.address}, ${order.delivery.suburb} ${order.delivery.state} ${order.delivery.postcode}`.trim(),
  ];

  if (order.notes) {
    lines.push('', `Notes: ${order.notes}`);
  }

  lines.push(
    '',
    'Please confirm stock availability, final pricing, delivery and payment arrangements.',
    'I understand no payment has been made yet — this is a request only.'
  );

  return lines.join('\n');
}

/** WhatsApp click-to-chat URL with a pre-filled message. */
export function buildWhatsAppUrl(order: OrderEnquiry): string {
  return `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(buildOrderMessage(order))}`;
}

/** Email mailto link with a pre-filled subject and body. */
export function buildEmailUrl(order: OrderEnquiry): string {
  const subject = `Order Request — ${order.reference}`;
  return `mailto:${BUSINESS_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(buildOrderMessage(order))}`;
}

/**
 * Facebook Messenger click-to-chat URL.
 * NOTE: m.me links do NOT support pre-filling message text.
 * The order details must be copied to the clipboard separately
 * so the customer can paste them into the chat. See copyOrderMessage().
 */
export function buildMessengerUrl(_order: OrderEnquiry): string {
  return `https://m.me/${MESSENGER_PAGE_ID}`;
}

/**
 * Copy the pre-filled order enquiry message to the clipboard.
 * Returns true if successful. Used for Messenger (and as a fallback)
 * since m.me links cannot pre-fill the chat body.
 */
export async function copyOrderMessage(order: OrderEnquiry): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(buildOrderMessage(order));
    return true;
  } catch {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = buildOrderMessage(order);
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      return true;
    } catch {
      return false;
    }
  }
}

/** Get the appropriate link for the given contact method. */
export function buildContactUrl(order: OrderEnquiry, method: ContactMethod): string {
  switch (method) {
    case 'WhatsApp':
      return buildWhatsAppUrl(order);
    case 'Email':
      return buildEmailUrl(order);
    case 'Messenger':
      return buildMessengerUrl(order);
  }
}
