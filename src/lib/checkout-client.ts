import type { CartItem } from "@/types";

/**
 * Browser-side handoff to the hosted checkout (Shopify or Stripe).
 * The server validates every line against the catalogue before redirecting.
 */

export interface CheckoutStartResult {
  url?: string;
  provider?: string;
  error?: string;
}

export async function startHostedCheckout(items: CartItem[], note: string): Promise<CheckoutStartResult> {
  try {
    const response = await fetch("/api/checkout/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({ slug: item.slug, size: item.size, color: item.color.name, quantity: item.quantity })),
        note,
      }),
    });
    const result = (await response.json().catch(() => ({}))) as CheckoutStartResult;
    if (!response.ok || !result.url) {
      return { error: result.error ?? "Checkout could not be started right now." };
    }
    return result;
  } catch {
    return { error: "We could not reach checkout. Check your connection and try again." };
  }
}
