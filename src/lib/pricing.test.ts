import { describe, expect, it } from "vitest";
import {
  FREE_SHIPPING_THRESHOLD,
  ORIGINAL_UNIT_PRICE,
  SHIPPING_FEE,
  UNIT_PRICE,
  calculateLineTotal,
  calculateOrderTotals,
  shippingForSubtotal,
} from "@/lib/pricing";
import { freeShippingMessage } from "@/lib/utils";

const items = (quantity: number) => [{ quantity }];

describe("single-source pricing", () => {
  it("keeps the store rule: ₹600 per tee, ₹1,200 MRP, free shipping", () => {
    expect(UNIT_PRICE).toBe(600);
    expect(ORIGINAL_UNIT_PRICE).toBe(1200);
    expect(SHIPPING_FEE).toBe(0);
    // [YOUR THRESHOLD] ships unset: free on every order.
    expect(FREE_SHIPPING_THRESHOLD).toBeNull();
  });

  it.each([
    [1, 600],
    [2, 1200],
    [3, 1800],
    [4, 2400],
    [8, 4800],
    [10, 6000],
  ])("prices %i tee(s) as subtotal ₹%i with free shipping", (quantity, subtotal) => {
    const totals = calculateOrderTotals(items(quantity));
    expect(totals.subtotal).toBe(subtotal);
    expect(totals.shipping).toBe(0);
    expect(totals.total).toBe(subtotal);
  });

  it("starts from zero for an empty bag", () => {
    expect(calculateOrderTotals([])).toMatchObject({
      itemCount: 0,
      subtotal: 0,
      shipping: 0,
      total: 0,
      freeShippingUnlocked: true,
      freeShippingProgress: 1,
    });
  });

  it("charges the catalogue price of each line, not a global constant", () => {
    const totals = calculateOrderTotals([
      { quantity: 2, price: 600 },
      { quantity: 1, price: 899 },
    ]);
    expect(totals.subtotal).toBe(600 * 2 + 899);
    expect(totals.total).toBe(totals.subtotal + totals.shipping);
  });

  it("calculates a line total and falls back to UNIT_PRICE without one", () => {
    expect(calculateLineTotal({ quantity: 1 })).toBe(600);
    expect(calculateLineTotal({ quantity: 3, price: 750 })).toBe(2250);
    expect(calculateLineTotal({ quantity: 0 })).toBe(0);
  });

  it("ignores malformed quantities instead of producing NaN or a negative total", () => {
    const malformed = [{ quantity: NaN }, { quantity: -4 }, { quantity: Infinity }, { quantity: 2.7 }, null as never];
    const totals = calculateOrderTotals(malformed);
    expect(Number.isInteger(totals.total)).toBe(true);
    expect(totals.total).toBeGreaterThanOrEqual(0);
    expect(totals.itemCount).toBe(2);
    expect(calculateOrderTotals(null as never).total).toBe(0);
  });

  it("reports savings against the compare-at price", () => {
    expect(calculateOrderTotals([{ quantity: 1, price: 600, compareAtPrice: 1200 }]).savings).toBe(600);
    expect(calculateOrderTotals([{ quantity: 4, price: 600, compareAtPrice: 1200 }]).savings).toBe(2400);
  });

  it("keeps free shipping unlocked with no threshold configured", () => {
    const totals = calculateOrderTotals(items(1));
    expect(totals.freeShippingUnlocked).toBe(true);
    expect(freeShippingMessage(totals)).toBe("Free shipping unlocked.");
    expect(shippingForSubtotal(600)).toBe(0);
  });
});
