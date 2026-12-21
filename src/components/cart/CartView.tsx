"use client";

import { ArrowLeft, ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { OrderBreakdown } from "@/components/cart/OrderBreakdown";
import { ShippingProgress } from "@/components/cart/ShippingProgress";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { useCart } from "@/context/CartContext";
import { useCheckout } from "@/context/useCheckout";
import { getDisplayTitle } from "@/lib/seo";
import { calculateLineTotal } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";

export function CartView() {
  const { items, totals, hydrated, note, setNote, removeItem, updateQuantity, clearCart } = useCart();
  const { beginCheckout, checkingOut, error: checkoutError, dismissError } = useCheckout();
  const { itemCount } = totals;

  if (!hydrated) {
    return (
      <div className="frame py-16" role="status" aria-label="Loading your shopping bag">
        <div className="h-8 w-44 animate-pulse bg-stone/70" />
        <div className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="h-64 animate-pulse bg-stone/50 lg:col-span-8" />
          <div className="h-64 animate-pulse bg-stone/50 lg:col-span-4" />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="frame flex min-h-[70vh] flex-col items-center justify-center py-16 text-center">
        <ShoppingBag size={35} strokeWidth={1.1} aria-hidden="true" />
        <p className="eyebrow mt-8 text-muted">Your bag / 00 pieces</p>
        <h1 className="mt-5 text-[clamp(3.5rem,9vw,8rem)] font-black uppercase leading-[0.84] tracking-tightest">
          nothing here yet.
          <br />
          <span className="font-serif font-normal normal-case italic tracking-normal">what will you remember?</span>
        </h1>
        <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
          Start with a graphic, a phrase or a piece of art. Your selected sizes and colours stay saved on this device.
        </p>
        <Link href="/tees/" className="button-vermilion mt-8">
          Shop the tees <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="frame py-10 sm:py-16">
      <header className="flex flex-col justify-between gap-5 border-b border-ink/20 pb-7 sm:flex-row sm:items-end sm:pb-8">
        <div>
          <p className="eyebrow text-muted">Your selection / {String(itemCount).padStart(2, "0")} {itemCount === 1 ? "piece" : "pieces"}</p>
          <h1 className="mt-4 text-[clamp(3.2rem,8vw,8rem)] font-black uppercase leading-[0.84] tracking-tightest">
            Your <span className="font-serif font-normal normal-case italic tracking-normal">bag.</span>
          </h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="self-start text-[10px] uppercase tracking-[0.12em] text-muted underline underline-offset-4 transition-colors hover:text-ink sm:self-auto"
        >
          Clear bag
        </button>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-10">
        <section className="lg:col-span-8" aria-label="Items in your bag">
          <ShippingProgress totals={totals} className="max-w-md" />
          <ul className="mt-6 border-t border-ink/15">
            {items.map((item) => (
              <li key={item.key} className="grid grid-cols-[92px_1fr] gap-4 border-b border-ink/15 py-6 sm:grid-cols-[140px_1fr] sm:gap-6 sm:py-7">
                <Link href={`/tees/${item.slug}/`} className="relative aspect-[3/4] self-start overflow-hidden bg-stone">
                  <Image src={item.image} alt={getDisplayTitle(item.name)} fill sizes="(max-width: 640px) 92px, 140px" className="object-contain" />
                </Link>
                <div className="flex min-w-0 flex-col justify-between gap-4">
                  <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:gap-3">
                    <div className="min-w-0">
                      <Link href={`/tees/${item.slug}/`} className="text-[13px] font-semibold uppercase leading-snug tracking-[-0.02em] hover:underline sm:text-lg">
                        {getDisplayTitle(item.name)}
                      </Link>
                      <dl className="mt-2.5 space-y-1.5 text-[10px] uppercase tracking-[0.08em] text-muted sm:text-[11px]">
                        <div className="flex gap-2"><dt>Size:</dt><dd className="text-ink">{item.size}</dd></div>
                        <div className="flex items-center gap-2">
                          <dt>Colour:</dt>
                          <dd className="flex items-center gap-1.5 text-ink">
                            <span className="h-2.5 w-2.5 rounded-full border border-ink/20" style={{ backgroundColor: item.color.hex }} />
                            {item.color.name}
                          </dd>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <dt>Unit price:</dt>
                          <dd className="tabular-nums text-ink">
                            {formatINR(item.price)} {item.compareAtPrice > item.price && <span className="ml-1 text-muted line-through">{formatINR(item.compareAtPrice)}</span>}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <p className="shrink-0 text-sm font-semibold tabular-nums sm:text-base">{formatINR(calculateLineTotal(item))}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <QuantityControl
                      compact
                      quantity={item.quantity}
                      max={item.maxQuantity}
                      onChange={(quantity) => updateQuantity(item.key, quantity)}
                      label={`quantity for ${getDisplayTitle(item.name)}, size ${item.size}`}
                    />
                    <button
                      type="button"
                      onClick={() => removeItem(item.key)}
                      className="inline-flex min-h-9 items-center gap-2 text-[9px] uppercase tracking-[0.1em] text-muted transition-colors hover:text-ink"
                      aria-label={`Remove ${getDisplayTitle(item.name)}, size ${item.size}, ${item.color.name}`}
                    >
                      <Trash2 size={14} strokeWidth={1.4} aria-hidden="true" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <Link href="/tees/" className="text-link mt-8">
            <ArrowLeft size={14} /> Continue shopping
          </Link>
        </section>

        <aside className="h-fit border border-ink/10 bg-chalk p-5 sm:p-8 lg:sticky lg:top-36 lg:col-span-4" aria-labelledby="summary-heading">
          <h2 id="summary-heading" className="text-xl font-semibold uppercase tracking-[-0.035em]">Order summary</h2>
          <OrderBreakdown totals={totals} className="mt-6" />

          <label className="mt-6 block" htmlFor="cart-page-note">
            <span className="field-label">Note for the store</span>
            <textarea
              id="cart-page-note"
              value={note}
              onChange={(event) => setNote(event.currentTarget.value)}
              rows={3}
              maxLength={500}
              placeholder="Gift wrap, delivery notes, a memory to include…"
              className="text-field resize-none"
            />
          </label>

          {checkoutError && (
            <p className="mt-4 border border-ink/20 bg-paper px-3 py-2.5 text-[11px] leading-relaxed text-ink" role="alert">
              {checkoutError}
            </p>
          )}

          <Link href="/checkout/" className="button-vermilion mt-6 flex w-full items-center justify-center gap-2">
            Checkout on WhatsApp <ArrowRight size={15} />
          </Link>
          <button
            type="button"
            onClick={() => void beginCheckout()}
            disabled={checkingOut}
            className="mt-3 w-full text-center text-[10px] uppercase tracking-[0.1em] text-muted underline underline-offset-4 transition-colors hover:text-ink disabled:cursor-wait disabled:opacity-60"
          >
            {checkingOut ? "Opening secure checkout…" : "Pay online instead (card / UPI)"}
          </button>
          <p className="mt-5 text-[10px] leading-5 text-muted">
            Your order request opens in WhatsApp with your details and bag pre-written — review it and press Send. No payment happens on this site.
          </p>
        </aside>
      </div>
    </div>
  );
}
