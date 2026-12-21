import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { CART_STORAGE_KEY, cartReducer, createCartItem, readStoredCart, writeStoredCartNote, readStoredCartNote, type CartAction } from "@/lib/cart";
import { calculateOrderTotals } from "@/lib/pricing";
import { memoryStorage } from "@/test/fixtures";
import type { CartItem, Product } from "@/types";

/**
 * End-to-end bag scenarios driven through the real cart reducer and the real
 * localStorage persistence layer — the same code the drawer and /tees use.
 */
const [teeA, teeB, teeC, teeD] = products;

function add(state: CartItem[], product: Product, size = "M", quantity = 1) {
  const item = createCartItem(product, size, product.availableColors[0], quantity)!;
  return cartReducer(state, { type: "add", item });
}

const totalsFor = (items: CartItem[]) => calculateOrderTotals(items);

describe("cart flow", () => {
  it("1. adding one tee prices it at the catalogue price with free shipping", () => {
    const state = add([], teeA);
    expect(totalsFor(state)).toMatchObject({ itemCount: 1, subtotal: 600, shipping: 0, total: 600, freeShippingUnlocked: true });
  });

  it("2. a mixed basket sums every line and keeps shipping free", () => {
    let state = add([], teeA);
    state = add(state, teeB);
    state = add(state, teeC);
    const totals = totalsFor(state);
    expect(totals).toMatchObject({ itemCount: 3, subtotal: 1800, shipping: 0, total: 1800 });
  });

  it("3. quantities can be updated and totals follow", () => {
    let state = add([], teeA, "M", 4);
    expect(totalsFor(state).total).toBe(2400);
    state = cartReducer(state, { type: "update", key: state[0].key, quantity: 8 });
    expect(totalsFor(state)).toMatchObject({ itemCount: 8, subtotal: 4800, total: 4800 });
  });

  it("4. removing a line recalculates automatically", () => {
    let state = add([], teeA);
    state = add(state, teeB);
    state = add(state, teeC);
    state = cartReducer(state, { type: "remove", key: state[2].key });
    expect(totalsFor(state)).toMatchObject({ itemCount: 2, subtotal: 1200, total: 1200 });
    state = cartReducer(state, { type: "remove", key: state[0].key });
    expect(totalsFor(state)).toMatchObject({ itemCount: 1, subtotal: 600, total: 600 });
  });

  it("5. refreshing the page restores the same items and the same total", () => {
    let state = add([], teeA, "L", 2);
    state = add(state, teeB, "M", 2);
    const before = totalsFor(state);

    const storage = memoryStorage();
    storage.setItem(CART_STORAGE_KEY, JSON.stringify({ version: 1, items: state }));
    const restored = readStoredCart(storage);

    expect(restored).toEqual(state);
    expect(totalsFor(restored)).toEqual(before);
    expect(before.total).toBe(2400);
  });

  it("6. the checkout payload prices match the cart's final amount", () => {
    const baskets: CartItem[][] = [
      add([], teeA),
      add(add([], teeA), teeB),
      add(add(add([], teeA), teeB), teeC),
      add([], teeA, "M", 8),
    ];
    for (const basket of baskets) {
      const totals = totalsFor(basket);
      const lineSum = basket.reduce((sum, item) => sum + item.price * item.quantity, 0);
      expect(totals.subtotal).toBe(lineSum);
      expect(totals.total).toBe(lineSum + totals.shipping);
    }
  });

  it("7. a multi-size basket keeps every line item separate", () => {
    let state = add([], teeA, "S");
    state = add(state, teeC, "XL");
    state = add(state, teeD, "M");
    state = add(state, teeD, "L");
    expect(state).toHaveLength(4);
    expect(totalsFor(state)).toMatchObject({ itemCount: 4, subtotal: 2400, total: 2400 });
  });

  it("caps quantities at configured stock when adding the same variant twice", () => {
    const limited = products.find((product) => product.stock === 3)!;
    let state = add([], limited, "M", 2);
    state = add(state, limited, "M", 5);
    expect(state[0].quantity).toBe(3);
    expect(state[0].maxQuantity).toBe(3);
  });

  it("never lets the quantity fall below one or exceed the ceiling", () => {
    let state = add([], teeA, "M", 2);
    state = cartReducer(state, { type: "update", key: state[0].key, quantity: -5 });
    expect(state[0].quantity).toBe(1);
    state = cartReducer(state, { type: "update", key: state[0].key, quantity: 99 });
    expect(state[0].quantity).toBe(state[0].maxQuantity);
  });

  it("persists the bag note with the bag", () => {
    const storage = memoryStorage();
    writeStoredCartNote(storage, "Gift wrap please");
    expect(readStoredCartNote(storage)).toBe("Gift wrap please");
    writeStoredCartNote(storage, "");
    expect(readStoredCartNote(storage)).toBe("");
  });

  it("clears the whole bag in one action", () => {
    let state = add([], teeA);
    state = add(state, teeB);
    state = cartReducer(state, { type: "clear" });
    expect(state).toHaveLength(0);
    expect(totalsFor(state).total).toBe(0);
  });
});

// Type-only guard: every reducer action stays exhaustive for future edits.
const actionSample: CartAction = { type: "clear" };
void actionSample;
