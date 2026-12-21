"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useCart } from "@/context/CartContext";

/**
 * Stripe's return page after a successful hosted payment. It clears the
 * browser bag and points the customer at their receipt email. Shopify's
 * hosted checkout handles its own confirmation and never routes here.
 */
export function CompleteClient() {
  const { clearCart, hydrated } = useCart();

  useEffect(() => {
    if (hydrated) clearCart();
    // Clear once on arrival; cart contents are already paid for.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  return (
    <div className="frame flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-full border border-ink bg-ink text-chalk">
        <Check size={24} strokeWidth={1.6} aria-hidden="true" />
      </span>
      <p className="eyebrow mt-8 text-muted">Payment complete</p>
      <h1 className="mt-5 max-w-3xl text-[clamp(3rem,8vw,7rem)] font-black uppercase leading-[0.86] tracking-tightest">
        Thank you —
        <br />
        <span className="font-serif font-normal normal-case italic tracking-normal">it&rsquo;s yours now.</span>
      </h1>
      <p className="mt-7 max-w-md text-sm leading-7 text-muted">
        Your receipt is on its way to your email. We&rsquo;ll write again when the tees leave the studio — keep that memory close.
      </p>
      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/tees/" className="button-vermilion">
          Keep browsing <ArrowRight size={15} aria-hidden="true" />
        </Link>
        <Link href="/" className="button-light">
          Back home
        </Link>
      </div>
    </div>
  );
}
