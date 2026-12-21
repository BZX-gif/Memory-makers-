"use client";

import { useCart } from "@/context/CartContext";

/** Live bag count in the editorial nav; opens the slide-over drawer. */
export function BagLink() {
  const { itemCount, hydrated, openDrawer } = useCart();
  return (
    <button
      type="button"
      className="bag-link"
      onClick={openDrawer}
      aria-haspopup="dialog"
      aria-label={`Open your bag, ${hydrated ? itemCount : 0} ${itemCount === 1 ? "item" : "items"}`}
    >
      Bag ({hydrated ? itemCount : 0})
    </button>
  );
}
