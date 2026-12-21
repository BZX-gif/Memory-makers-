import { hasConfiguredWhatsApp, storeConfig } from "@/config/store";
import { calculateLineTotal, calculateOrderTotals, SHIPPING_LABEL } from "@/lib/pricing";
import { clampQuantity, formatINR, getDisplayTitle } from "@/lib/utils";
import { normalizeIndianMobile } from "@/lib/validation";
import type { CartItem, CheckoutCustomer } from "@/types";

/**
 * WhatsApp is the store's primary buy channel: the checkout form prepares
 * this message and hands the customer to wa.me. It is also used for the
 * footer/contact quick-chat links.
 */

export function buildWhatsAppUrl(message: string, number: string = storeConfig.whatsappNumber) {
  if (!hasConfiguredWhatsApp(number) || !message.trim()) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/* ---------------------------------- order message ----------------------- */

/** Keep user-entered content readable without allowing fake message sections. */
export function cleanMessageField(value: unknown, maxLength = 240) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export function generateOrderReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";

  try {
    const random = new Uint32Array(6);
    globalThis.crypto.getRandomValues(random);
    code = Array.from(random, (number) => alphabet[number % alphabet.length]).join("");
  } catch {
    // Non-cryptographic fallback: this is a reference, not a security token.
    code = Array.from({ length: 6 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  }

  return `MM-${code}`;
}

interface BuildMessageInput {
  reference: string;
  customer: CheckoutCustomer;
  items: CartItem[];
  /** Optional bag note captured on the cart page or drawer. */
  note?: string;
}

/**
 * The WhatsApp order message. Every rupee figure comes from
 * calculateOrderTotals() — the exact same function that renders the cart
 * and the checkout summary — so the sent message can never disagree with
 * the screen the customer just approved.
 */
export function buildWhatsAppMessage({ reference, customer, items, note }: BuildMessageInput) {
  try {
    const orderItems = items.map((item) => ({ ...item, quantity: clampQuantity(item.quantity, item.maxQuantity) }));
    const totals = calculateOrderTotals(orderItems);

    const address = [
      cleanMessageField(customer.address, 240),
      cleanMessageField(customer.city, 60),
      cleanMessageField(customer.state, 60),
    ].filter(Boolean).join(", ");

    const lines = [
      `${storeConfig.brandName} — NEW ORDER`,
      "",
      `Order Reference: ${cleanMessageField(reference, 20)}`,
      "",
      "Customer Details:",
      `Name: ${cleanMessageField(customer.fullName, 80)}`,
      `Mobile: ${normalizeIndianMobile(customer.mobile)}`,
      `Address: ${address}`,
      `Pincode: ${cleanMessageField(customer.pinCode, 6)}`,
      "",
      "ORDER DETAILS:",
      "",
    ];

    orderItems.forEach((item) => {
      lines.push(
        `Product: ${getDisplayTitle(item.name)} [${cleanMessageField(item.slug, 60)}]`,
        `Size: ${cleanMessageField(item.size, 12)}`,
        `Color: ${cleanMessageField(item.color.name, 40)}`,
        `Quantity: ${item.quantity}`,
        `Unit Price: ${formatINR(item.price)}`,
        `Item Total: ${formatINR(calculateLineTotal(item))}`,
        "",
      );
    });

    const instructions = cleanMessageField(customer.instructions, 300);
    if (instructions) lines.push(`Delivery Note: ${instructions}`, "");

    const bagNote = cleanMessageField(note, 300);
    if (bagNote) lines.push(`Note for the store: ${bagNote}`, "");

    lines.push(
      `Subtotal: ${formatINR(totals.subtotal)}`,
      `Shipping: ${totals.shipping > 0 ? formatINR(totals.shipping) : SHIPPING_LABEL}`,
      `FINAL AMOUNT PAYABLE: ${formatINR(totals.total)}`,
      "",
      "Payment Method: Confirm with seller",
      "",
      "Please confirm availability and delivery details.",
    );

    return lines.join("\n");
  } catch {
    return `${storeConfig.brandName} — NEW ORDER\n\nWe could not format the order automatically. Please reply to the customer to confirm their request.`;
  }
}
