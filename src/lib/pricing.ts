/**
 * THE ONLY PRICING SOURCE OF TRUTH.
 *
 * Product cards, product pages, the cart drawer, the cart page, checkout and
 * every money figure on the site read their values from this file (or from the
 * catalogue's per-product price). Never hardcode a rupee amount in a component.
 *
 * Rules:
 *  - Display fallback price: ₹600 per tee (MRP ₹1,200). The catalogue's own
 *    `price` / `compareAtPrice` fields win when present, so Shopify stays the
 *    source of truth once connected.
 *  - Shipping is free when FREE_SHIPPING_THRESHOLD is null (the current
 *    default). Set it to a rupee amount — [YOUR THRESHOLD] from the client —
 *    and orders below it are charged SHIPPING_FEE while the cart shows a
 *    free-shipping progress bar.
 *  - Hosted checkout (Shopify or Stripe) is the only place payment happens;
 *    this module never collects money itself.
 */

export const UNIT_PRICE = 600;
export const ORIGINAL_UNIT_PRICE = 1200;

/**
 * [YOUR THRESHOLD] — free-shipping threshold in rupees.
 * null = free shipping on every order (progress bar shows it as unlocked).
 * Example: 1499 → orders under ₹1,499 are charged SHIPPING_FEE.
 */
export const FREE_SHIPPING_THRESHOLD: number | null = null;

/** Flat fee charged below FREE_SHIPPING_THRESHOLD when a threshold is set. */
export const SHIPPING_FEE = 0;
export const SHIPPING_LABEL = "FREE";

/** Maximum quantity a customer may hold of any single variant. */
export const MAX_LINE_QUANTITY = 10;

export type PriceableItem = {
  quantity: number;
  /** Line price in INR; falls back to UNIT_PRICE when absent. */
  price?: number;
  /** Display-only MRP for savings maths. */
  compareAtPrice?: number;
  productId?: string;
};

function safeQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(MAX_LINE_QUANTITY * 50, Math.max(0, Math.floor(value)));
}

function safePrice(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value) || value < 0) return null as unknown as number;
  return Math.round(value);
}

/** Catalogue unit price × quantity. */
export function calculateLineTotal(item: PriceableItem): number {
  const price = typeof item?.price === "number" && Number.isFinite(item.price) && item.price >= 0 ? item.price : UNIT_PRICE;
  return safeQuantity(item?.quantity) * price;
}

/** The MRP line total, used only for "you save" displays. */
export function calculateOriginalLineTotal(item: PriceableItem): number {
  const price =
    typeof item?.compareAtPrice === "number" && Number.isFinite(item.compareAtPrice) && item.compareAtPrice > 0
      ? item.compareAtPrice
      : ORIGINAL_UNIT_PRICE;
  return safeQuantity(item?.quantity) * price;
}

/** Shipping for a subtotal under the configured free-shipping policy. */
export function shippingForSubtotal(subtotal: number): number {
  if (FREE_SHIPPING_THRESHOLD === null) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
}

export interface OrderTotals {
  /** Total number of items in the order. */
  itemCount: number;
  /** Sum of line totals, before shipping. */
  subtotal: number;
  /** Shipping charged under the current free-shipping policy. */
  shipping: number;
  /** subtotal + shipping. */
  total: number;
  /** How many rupees remain before free shipping (0 when unlocked). */
  freeShippingRemaining: number;
  /** Free-shipping progress from 0 to 1, for progress indicators. */
  freeShippingProgress: number;
  /** True when the order ships free (always true with no threshold). */
  freeShippingUnlocked: boolean;
  /** MRP savings across the bag, plus nothing else. */
  savings: number;
}

/**
 * Shared, pure calculation used by the cart, the notice, the drawer and the
 * checkout handoff. Safe for malformed or tampered item arrays.
 */
export function calculateOrderTotals(items: readonly PriceableItem[]): OrderTotals {
  const safeItems = Array.isArray(items) ? items : [];
  const itemCount = safeItems.reduce<number>((total, item) => total + safeQuantity(item?.quantity), 0);
  const subtotal = safeItems.reduce((total, item) => total + calculateLineTotal(item), 0);
  const shipping = shippingForSubtotal(subtotal);
  const total = Math.max(0, subtotal + shipping);

  const freeShippingUnlocked = FREE_SHIPPING_THRESHOLD === null || subtotal >= FREE_SHIPPING_THRESHOLD;
  const freeShippingRemaining = FREE_SHIPPING_THRESHOLD === null ? 0 : Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  return {
    itemCount,
    subtotal,
    shipping,
    total,
    freeShippingRemaining,
    freeShippingProgress:
      FREE_SHIPPING_THRESHOLD === null ? 1 : Math.min(1, subtotal / FREE_SHIPPING_THRESHOLD),
    freeShippingUnlocked,
    savings: safeItems.reduce((total, item) => total + calculateOriginalLineTotal(item) - calculateLineTotal(item), 0),
  };
}

