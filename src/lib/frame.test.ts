import { describe, expect, it } from "vitest";
import { products } from "@/data/products";
import { FRAME_PRODUCT_ID, FRAME_SIZE_PRICES } from "@/data/frame-pricing";
import { createCartItem, normalizeCartItems } from "@/lib/cart";
import { calculateOrderTotals } from "@/lib/pricing";
import { buildWhatsAppMessage } from "@/lib/whatsapp";
import { testCustomer } from "@/test/fixtures";

const frame = products.find((product) => product.id === FRAME_PRODUCT_ID)!;
const tee = products[0];

describe("personalised frame ordering", () => {
  it.each(Object.entries(FRAME_SIZE_PRICES))("prices %s at ₹%i through cart and WhatsApp", (size, price) => {
    const item = createCartItem(frame, size, frame.availableColors[0], 2)!;
    expect(item.price).toBe(price);
    expect(normalizeCartItems([{ ...item, price: 1 }])[0].price).toBe(price);
    expect(calculateOrderTotals([item])).toMatchObject({ subtotal: price * 2, total: price * 2, bundleDiscount: 0 });
    const message = buildWhatsAppMessage({ reference: "MM-ABC234", customer: testCustomer, items: [item] });
    expect(message).toContain(`Size: ${size}`);
    expect(message).toContain(`Unit Price: ₹${price.toLocaleString("en-IN")}`);
    expect(message).toContain("share the photo, names and date");
  });

  it("does not count frames toward the tee bundle", () => {
    const frameItem = createCartItem(frame, "12 x 18 inch", frame.availableColors[0], 4)!;
    const teeItem = createCartItem(tee, "M", tee.availableColors[0], 3)!;
    expect(calculateOrderTotals([frameItem, teeItem])).toMatchObject({ itemCount: 7, teeCount: 3, subtotal: 5396, bundleDiscount: 0, bundleRemaining: 1 });
    expect(calculateOrderTotals([frameItem, { ...teeItem, quantity: 4 }])).toMatchObject({ teeCount: 4, subtotal: 5996, bundleDiscount: 600, total: 5396 });
    expect(createCartItem(frame, "M", frame.availableColors[0])).toBeNull();
  });
});
