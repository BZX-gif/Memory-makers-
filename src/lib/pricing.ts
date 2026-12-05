import { FRAME_PRODUCT_ID, FRAME_SIZE_PRICES } from "@/data/frame-pricing";

/**
 * THE ONLY PRICING SOURCE OF TRUTH.
 *
 * Product cards, product pages, quick view, the cart drawer, the cart page,
 * checkout, saved order drafts and the WhatsApp message all read their money
 * values from this file. Never hardcode a rupee amount in a component.
 *
 * Rules:
 *  - Every T-shirt sells for ₹600 (original ₹1,200); frame prices vary by size.
 *  - Shipping is always free.
 *  - 4 or more tees unlock exactly one ₹600 bundle discount per order.
 *    The discount is never multiplied — 8 tees still get one ₹600 discount.
 */

export const UNIT_PRICE = 600;
export const ORIGINAL_UNIT_PRICE = 1200;
export const BUNDLE_QUANTITY = 4;
export const BUNDLE_DISCOUNT = 600;
export const SHIPPING_FEE = 0;
export const SHIPPING_LABEL = "FREE";

/** Maximum quantity a customer may hold of any single variant. */
export const MAX_LINE_QUANTITY = 10;

export type PriceableItem = { quantity: number; productId?: string; size?: string };

/** Resolve prices from catalogue policy, never persisted browser values. */
export function unitPrice(item: Pick<PriceableItem, "productId" | "size">): number {
  if (item.productId === FRAME_PRODUCT_ID) return FRAME_SIZE_PRICES[item.size ?? ""] ?? 0;
  return UNIT_PRICE;
}
export function originalUnitPrice(item: Pick<PriceableItem, "productId" | "size">): number {
  return item.productId === FRAME_PRODUCT_ID ? unitPrice(item) : ORIGINAL_UNIT_PRICE;
}
export function productSizePrice(productId: string, size: string): number {
  return unitPrice({ productId, size });
}

export interface OrderTotals {
  /** Total number of items in the order. */
  itemCount: number;
  /** Only apparel counts toward the tee bundle. */
  teeCount: number;
  /** Sum of line totals, before any bundle reward. */
  subtotal: number;
  /** Exactly ₹600 when 4+ tees are present, otherwise ₹0. */
  bundleDiscount: number;
  /** Always ₹0 — shipping is free on every order. */
  shipping: number;
  /** subtotal − bundleDiscount + shipping. */
  total: number;
  /** How many more tees unlock the ₹600 reward. */
  bundleRemaining: number;
  /** True once the order qualifies for the bundle reward. */
  bundleUnlocked: boolean;
  /** Bundle progress from 0 to 1, for progress indicators. */
  bundleProgress: number;
  /** Tee savings against original prices, plus the bundle reward. */
  savings: number;
}

function safeQuantity(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return 0;
  return Math.min(MAX_LINE_QUANTITY, Math.max(0, Math.floor(value)));
}

/** Catalogue unit price × quantity. */
export function calculateLineTotal(item: PriceableItem): number {
  return safeQuantity(item?.quantity) * unitPrice(item ?? {});
}

/** The same value as the product page, used on every list surface. */
export function calculateOriginalLineTotal(item: PriceableItem): number {
  return safeQuantity(item?.quantity) * originalUnitPrice(item ?? {});
}

/**
 * Shared, pure calculation used by the cart, checkout, order drafts and the
 * WhatsApp message. Safe for malformed or tampered item arrays.
 */
export function calculateOrderTotals(items: readonly PriceableItem[]): OrderTotals {
  const itemCount = Array.isArray(items)
    ? items.reduce<number>((total, item) => total + safeQuantity(item?.quantity), 0)
    : 0;

  const safeItems = Array.isArray(items) ? items : [];
  const teeCount = safeItems.reduce<number>((total, item) => total + (item?.productId === FRAME_PRODUCT_ID ? 0 : safeQuantity(item?.quantity)), 0);
  const subtotal = safeItems.reduce((total, item) => total + calculateLineTotal(item), 0);
  const bundleUnlocked = teeCount >= BUNDLE_QUANTITY;
  const bundleDiscount = bundleUnlocked ? BUNDLE_DISCOUNT : 0;
  const shipping = SHIPPING_FEE;
  const total = Math.max(0, subtotal - bundleDiscount + shipping);
  const bundleRemaining = Math.max(0, BUNDLE_QUANTITY - teeCount);

  return {
    itemCount,
    subtotal,
    bundleDiscount,
    shipping,
    total,
    bundleRemaining,
    bundleUnlocked,
    bundleProgress: Math.min(1, teeCount / BUNDLE_QUANTITY),
    teeCount,
    savings: safeItems.reduce((total, item) => total + calculateOriginalLineTotal(item) - calculateLineTotal(item), 0) + bundleDiscount,
  };
}

/** Human copy for the bundle reward, shared by every surface. */
export function bundleMessage(totals: OrderTotals) {
  if (totals.teeCount === 0) {
    return `Add ${BUNDLE_QUANTITY} tees and unlock ₹${BUNDLE_DISCOUNT} off.`;
  }
  if (totals.bundleUnlocked) {
    return `Your ₹${BUNDLE_DISCOUNT} discount has been applied.`;
  }
  const noun = totals.bundleRemaining === 1 ? "tee" : "tees";
  return `Add ${totals.bundleRemaining} more ${noun} and unlock ₹${BUNDLE_DISCOUNT} off.`;
}
