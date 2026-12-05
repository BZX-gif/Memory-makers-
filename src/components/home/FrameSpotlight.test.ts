import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FrameSpotlight } from "@/components/home/FrameSpotlight";
import { OrderBreakdown } from "@/components/cart/OrderBreakdown";
import { FRAME_PRODUCT_ID } from "@/data/frame-pricing";
import { getRelatedProducts, products } from "@/data/products";
import { createCartItem } from "@/lib/cart";
import { calculateOrderTotals } from "@/lib/pricing";

const frame = products.find((product) => product.id === FRAME_PRODUCT_ID)!;

describe("memory frame presentation", () => {
  it("gives the frame its own showcase, all three prices and a path to order", () => {
    const html = renderToStaticMarkup(createElement(FrameSpotlight));
    expect(html).toContain("A moment");
    expect(html).toContain("personalised-couple-frame.png");
    expect(html).toContain("₹399");
    expect(html).toContain("₹899");
    expect(html).toContain("₹1,200");
    expect(html).toContain("/product/personalised-couple-photo-frame");
    expect(html).toContain("/frames");
    expect(html).toContain("WhatsApp");
  });

  it("keeps frame and apparel out of each other's related products", () => {
    expect(getRelatedProducts(frame).every((item) => item.category === "Photo Frames")).toBe(true);
    expect(getRelatedProducts(products[0]).every((item) => item.category !== "Photo Frames")).toBe(true);
  });

  it("does not promote the tee bundle in a frame-only order breakdown", () => {
    const item = createCartItem(frame, "8 x 12 inch", frame.availableColors[0])!;
    const html = renderToStaticMarkup(createElement(OrderBreakdown, { totals: calculateOrderTotals([item]) }));
    expect(html).toContain("₹399");
    expect(html).not.toContain("Bundle discount");
    expect(html).not.toContain("more for");
  });
});
