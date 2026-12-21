"use client";

import { useCallback, useState } from "react";
import { useCart } from "@/context/CartContext";
import { startHostedCheckout } from "@/lib/checkout-client";

/** Shared hosted-checkout handoff for the drawer and the cart page. */
export function useCheckout() {
  const { items, note, hydrated } = useCart();
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState("");

  const beginCheckout = useCallback(async () => {
    if (!hydrated || items.length === 0 || checkingOut) return;
    setCheckingOut(true);
    setError("");
    const result = await startHostedCheckout(items, note);
    if (result.url) {
      // Redirect to Shopify/Stripe hosted checkout; stay in the loading state.
      window.location.assign(result.url);
      return;
    }
    setError(result.error ?? "Checkout could not be started right now.");
    setCheckingOut(false);
  }, [hydrated, items, note, checkingOut]);

  const dismissError = useCallback(() => setError(""), []);

  return { beginCheckout, checkingOut, error, dismissError };
}
