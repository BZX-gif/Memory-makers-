"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, X } from "lucide-react";
import { useEffect } from "react";
import { ShippingProgress } from "@/components/cart/ShippingProgress";
import { useCart } from "@/context/CartContext";
import { formatINR } from "@/lib/utils";

const VISIBLE_MS = 8000;

/**
 * A quiet, corner-anchored confirmation — not a modal. It never traps focus
 * and dismisses itself, so the customer is interrupted at most once per add.
 */
export function AddToCartNotice() {
  const { addNotice, dismissAddNotice, totals, openDrawer, hydrated } = useCart();
  const reduceMotion = useReducedMotion();
  const visible = Boolean(addNotice) && hydrated;

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(dismissAddNotice, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [addNotice, visible, dismissAddNotice]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissAddNotice();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, dismissAddNotice]);

  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-center sm:inset-x-auto sm:bottom-6 sm:right-6 sm:justify-end"
      aria-live="polite"
      aria-atomic="true"
    >
      <AnimatePresence>
        {visible && addNotice && (
          <motion.section
            key={addNotice.id}
            initial={reduceMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.99 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto w-full max-w-sm rounded-3xl border border-ink/20 bg-paper/98 p-5 shadow-[0_28px_70px_-38px_rgba(17,17,15,0.55)] backdrop-blur-sm sm:p-6"
            aria-label="Added to bag"
            role="status"
          >
            <div className="flex items-start justify-between gap-4">
              <p className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">
                <Check size={12} strokeWidth={2} aria-hidden="true" />
                Added to bag · {addNotice.quantity} {addNotice.quantity === 1 ? "piece" : "pieces"}
              </p>
              <button
                type="button"
                onClick={dismissAddNotice}
                className="-mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center text-muted transition-colors hover:text-ink"
                aria-label="Dismiss added-to-bag notice"
              >
                <X size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <h2 className="mt-3 text-xl font-semibold uppercase leading-none tracking-[-0.04em]">Good choice.</h2>
            <p className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink/80">{addNotice.productName}</p>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              {totals.itemCount} {totals.itemCount === 1 ? "piece" : "pieces"} in the bag · Subtotal{" "}
              <span className="font-semibold tabular-nums text-ink">{formatINR(totals.subtotal)}</span>
            </p>

            <ShippingProgress totals={totals} className="mt-4" showMessage={false} />

            <div className="mt-4 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={dismissAddNotice}
                className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted underline underline-offset-4 transition-colors hover:text-ink"
              >
                Continue shopping
              </button>
              <button
                type="button"
                onClick={openDrawer}
                className="inline-flex min-h-10 items-center gap-2 border border-ink bg-ink px-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-chalk transition-colors hover:bg-transparent hover:text-ink"
              >
                View bag <ArrowRight size={13} aria-hidden="true" />
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
