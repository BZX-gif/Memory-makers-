import { describe, expect, it } from "vitest";
import { createCartItem, ORDER_STORAGE_PREFIX } from "@/lib/cart";
import { readOrderDraft, saveOrderDraft } from "@/lib/order";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { memoryStorage, multiColorProduct, picturedProduct, testCustomer, testOrderDraft } from "@/test/fixtures";
import type { OrderDraft } from "@/types";

function readPayload(payload: unknown) {
  const reference = "MM-ABC234";
  return readOrderDraft(
    memoryStorage({ [`${ORDER_STORAGE_PREFIX}${reference}`]: JSON.stringify(payload) }),
    reference,
  );
}

describe("browser-local order handoff drafts", () => {
  it("round-trips a priced order with its shared totals", () => {
    const storage = memoryStorage();
    const draft = testOrderDraft();
    expect(saveOrderDraft(storage, draft)).toBe(true);
    expect(readOrderDraft(storage, draft.reference)).toEqual(draft);
    expect(draft).toMatchObject({ subtotal: 600, shipping: 0, total: 600, source: "cart" });
    expect(draft.message).toContain("FINAL AMOUNT PAYABLE: ₹600");
  });

  it("prices a multi-tee order exactly like the cart", () => {
    const item = createCartItem(picturedProduct, "L", picturedProduct.availableColors[0], 4)!;
    const draft = testOrderDraft([item]);
    expect(draft).toMatchObject({ subtotal: 2400, shipping: 0, total: 2400 });
    expect(readPayload(draft)).toEqual(draft);
    expect(draft.message).toContain("FINAL AMOUNT PAYABLE: ₹2,400");
    expect(draft.message).not.toContain("Bundle");
  });

  it("keeps colour-specific images for mixed selections", () => {
    const item = createCartItem(multiColorProduct, "L", multiColorProduct.availableColors[1], 2)!;
    const draft = testOrderDraft([item]);
    expect(readPayload(draft)?.items[0].image).toBe(multiColorProduct.images[1]);
    expect(readPayload(draft)?.source).toBe("cart");
  });

  it("rejects edited or inconsistent money values", () => {
    const draft = testOrderDraft();
    expect(readPayload({ ...draft, total: 0 })).toBeNull();
    expect(readPayload({ ...draft, subtotal: 1200 })).toBeNull();
    expect(readPayload({ ...draft, shipping: 49 })).toBeNull();
    expect(readPayload({ ...draft, total: undefined })).toBeNull();
    expect(readPayload({ ...draft, subtotal: undefined })).toBeNull();
  });

  it("rejects a reference whose totals were hand-edited away from pricing", () => {
    const item = createCartItem(picturedProduct, "M", picturedProduct.availableColors[0], 8)!;
    const draft = testOrderDraft([item]);
    expect(readPayload({ ...draft, subtotal: 1, total: 1 })).toBeNull();
  });

  it.each([0, 11, -1, 1.5, null, "2"])("rejects invalid persisted quantity %s", (quantity) => {
    const draft = testOrderDraft();
    expect(readPayload({ ...draft, items: [{ ...draft.items[0], quantity }] })).toBeNull();
  });

  it("rejects tampered identities, images and colours", () => {
    const draft = testOrderDraft();
    expect(readPayload({ ...draft, reference: "MM-HACKED1" })).toBeNull();
    expect(readPayload({ ...draft, items: [{ ...draft.items[0], image: "/fake.jpg" }] })).toBeNull();
    expect(readPayload({ ...draft, items: [{ ...draft.items[0], color: undefined }] })).toBeNull();
    expect(readPayload({ ...draft, source: "buy-now" })).toBeNull();
    expect(readPayload({ ...draft, createdAt: 42 })).toBeNull();
  });

  it("never accepts a malformed reference", () => {
    const draft = testOrderDraft();
    const storage = memoryStorage({ [`${ORDER_STORAGE_PREFIX}${draft.reference}`]: JSON.stringify(draft) });
    expect(readOrderDraft(storage, "../../etc/passwd")).toBeNull();
    expect(readOrderDraft(storage, "MM-12")).toBeNull();
    expect(readOrderDraft(storage, "not-a-reference")).toBeNull();
  });

  it("reports a full message built from the shared pricing module", () => {
    const items = [createCartItem(picturedProduct, "M", picturedProduct.availableColors[0], 2)!];
    const message = buildWhatsAppMessage({ reference: "MM-ABC234", customer: testCustomer, items, note: "Gift wrap" });
    expect(message).toContain("MEMORY MAKERS — NEW ORDER");
    expect(message).toContain("Order Reference: MM-ABC234");
    expect(message).toContain("Name: Test Customer");
    expect(message).toContain("Mobile: 9876543210");
    expect(message).toContain("Size: M");
    expect(message).toContain("Quantity: 2");
    expect(message).toContain("Subtotal: ₹1,200");
    expect(message).toContain("Shipping: FREE");
    expect(message).toContain("FINAL AMOUNT PAYABLE: ₹1,200");
    expect(message).toContain("Note for the store: Gift wrap");
    expect(message).toContain("Delivery Note: Call before delivery");
    expect(message).toContain("Payment Method: Confirm with seller");
    expect(message).not.toContain("Bundle");
  });
});
