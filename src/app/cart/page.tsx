import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/cart",
  title: "Your Bag",
  description: "Review your MEMORY MAKERS pieces, sizes and colours, then continue to the WhatsApp checkout.",
  noindex: true,
});

export default function CartPage() {
  return <CartView />;
}
