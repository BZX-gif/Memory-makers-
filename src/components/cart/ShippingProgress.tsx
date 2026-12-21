"use client";

import { Truck } from "lucide-react";
import { formatINR, freeShippingMessage } from "@/lib/utils";
import { FREE_SHIPPING_THRESHOLD } from "@/lib/pricing";
import type { OrderTotals } from "@/lib/pricing";
import { cn } from "@/lib/utils";

/**
 * Free-shipping progress toward [YOUR THRESHOLD] (FREE_SHIPPING_THRESHOLD).
 * With no threshold configured the bar shows free shipping as unlocked.
 */
export function ShippingProgress({
  totals,
  className,
  showMessage = true,
  tone = "light",
}: {
  totals: OrderTotals;
  className?: string;
  showMessage?: boolean;
  tone?: "light" | "dark";
}) {
  const percent = Math.round(totals.freeShippingProgress * 100);
  const dark = tone === "dark";

  return (
    <div className={cn("rounded-none", className)} role="status" aria-live="polite">
      <p
        className={cn(
          "flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em]",
          dark ? "text-chalk/70" : "text-muted",
        )}
      >
        <Truck size={13} strokeWidth={1.6} aria-hidden="true" />
        {showMessage ? freeShippingMessage(totals) : `Free shipping ${percent}%`}
        {FREE_SHIPPING_THRESHOLD === null && <span className="sr-only"> — on every order</span>}
      </p>
      <div
        className={cn("mt-2 h-1.5 w-full overflow-hidden rounded-full", dark ? "bg-chalk/20" : "bg-stone/70")}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-ink transition-[width] duration-500 ease-out"
          style={{ width: `${Math.max(4, percent)}%` }}
        />
      </div>
      {FREE_SHIPPING_THRESHOLD !== null && (
        <p className={cn("mt-1.5 text-[9px] uppercase tracking-[0.1em]", dark ? "text-chalk/50" : "text-muted")}>
          Free shipping over {formatINR(FREE_SHIPPING_THRESHOLD)}
        </p>
      )}
    </div>
  );
}
