import type { Metadata } from "next";
import { CompleteClient } from "./CompleteClient";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/cart/complete",
  title: "Order confirmed",
  description: "Your Memory Makers order is confirmed.",
  noindex: true,
});

export default function CartCompletePage() {
  return <CompleteClient />;
}
