"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, MessageCircle, ShieldCheck, ShoppingBag, Truck } from "lucide-react";
import { useState } from "react";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { formatINR, getDisplayTitle } from "@/lib/utils";
import { getAvailabilityLabel, getMaxQuantity, getSizeOptions, getStockScarcity, isProductSoldOut } from "@/lib/products";
import { BUNDLE_DISCOUNT, BUNDLE_QUANTITY, ORIGINAL_UNIT_PRICE, SHIPPING_LABEL, UNIT_PRICE } from "@/lib/pricing";
import { useCart } from "@/context/CartContext";
import type { Product, ProductColor } from "@/types";
import { FRAME_PRODUCT_ID, FRAME_SIZE_PRICES } from "@/data/frame-pricing";

interface ProductPurchaseProps {
  product: Product;
  color: ProductColor;
  onColorChange: (color: ProductColor) => void;
  size: string;
  onSizeChange: (size: string) => void;
  error: string;
  onAdd: (quantity: number) => void;
  onBuyNow: (quantity: number) => void;
}

export function ProductPurchase({
  product,
  color,
  onColorChange,
  size,
  onSizeChange,
  error,
  onAdd,
  onBuyNow,
}: ProductPurchaseProps) {
  const { items } = useCart();
  const [quantity, setQuantity] = useState(1);
  const sizeOptions = getSizeOptions(product);
  const sizesUnconfirmed = product.availableSizes.length === 0;
  const soldOut = isProductSoldOut(product);
  const scarcity = getStockScarcity(product);
  const inBag = items
    .filter((item) => item.productId === product.id)
    .reduce((total, item) => total + item.quantity, 0);
  const maxQuantity = Math.max(1, Math.min(getMaxQuantity(product), getMaxQuantity(product) - inBag));

  return (
    <div className="lg:sticky lg:top-36">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="eyebrow text-muted">{product.category}</p>
        <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-muted">
          <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-muted" : "bg-ink"}`} />
          {getAvailabilityLabel(product)}
        </p>
      </div>
      <h1 className="mt-5 text-[clamp(2.3rem,4vw,4.5rem)] font-semibold uppercase leading-[0.88] tracking-[-0.06em]">
        {getDisplayTitle(product.name)}
      </h1>

      <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <span className="text-2xl font-bold tabular-nums tracking-[-0.03em] sm:text-3xl">{product.id === FRAME_PRODUCT_ID ? `${size ? "" : "From "}${formatINR(FRAME_SIZE_PRICES[size] ?? product.price ?? 0)}` : formatINR(UNIT_PRICE)}</span>
        {product.id !== FRAME_PRODUCT_ID && <><span className="text-base text-muted line-through sm:text-lg">{formatINR(ORIGINAL_UNIT_PRICE)}</span>
        <span className="border border-ink/25 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]">50% off</span></>}
      </p>
      <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
        <span className="inline-flex items-center gap-1.5"><Truck size={13} strokeWidth={1.5} aria-hidden="true" /> Shipping {SHIPPING_LABEL}</span>
        {product.id !== FRAME_PRODUCT_ID && <><span aria-hidden="true">/</span>
        <span>{BUNDLE_QUANTITY} tees = ₹{BUNDLE_DISCOUNT} off</span></>}
      </p>

      {scarcity && (
        <p className={`mt-4 inline-flex border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${scarcity.tone === "out" ? "border-ink bg-ink text-chalk" : "border-ink/30 bg-chalk text-ink"}`}>
          {scarcity.label}
        </p>
      )}

      {product.name.startsWith("Sample ") && (
        <p className="mt-4 text-[10px] uppercase tracking-[0.1em] text-muted">
          Descriptive name — the studio&rsquo;s official product name is still to be confirmed
        </p>
      )}
      <p className="mt-5 max-w-lg text-sm leading-7 text-muted">{product.description}</p>

      <div className="mt-9 border-t border-ink/20 pt-7">
        <div>
          <fieldset disabled={soldOut} className="border-0 p-0" id="size-selector">
            <legend className="eyebrow w-full">
              <span className="flex items-center justify-between gap-4">
                <span>Select size <span className="text-muted">/ Required</span></span>
                {size && <span className="text-[10px] font-normal normal-case tracking-normal text-muted">Selected: {size}</span>}
              </span>
            </legend>
            <div className={`mt-4 grid gap-2 ${product.id === FRAME_PRODUCT_ID ? "grid-cols-1" : "grid-cols-5"}`}>
              {sizeOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => onSizeChange(option)}
                  aria-pressed={size === option}
                  className={`h-12 border text-xs font-medium transition-colors ${size === option ? "border-ink bg-ink text-chalk" : "border-ink/25 hover:border-ink"}`}
                >
                  {option}{product.id === FRAME_PRODUCT_ID && ` · ${formatINR(FRAME_SIZE_PRICES[option])}`}
                </button>
              ))}
            </div>
          </fieldset>

          {sizesUnconfirmed && <p className="mt-3 text-[10px] leading-relaxed text-muted">Size labels are requests — the team confirms fit and measurements on WhatsApp.</p>}

          <fieldset disabled={soldOut} className="mt-7 border-0 p-0">
            <legend className="eyebrow">Colour <span className="font-normal normal-case tracking-normal text-muted">— {color.name}</span></legend>
            <div className="mt-4 flex flex-wrap gap-3">
              {product.availableColors.map((option) => (
                <button
                  key={option.name}
                  type="button"
                  onClick={() => onColorChange(option)}
                  className={`flex h-11 items-center gap-2 border px-3 text-[10px] uppercase tracking-[0.08em] transition-colors ${color.name === option.name ? "border-ink" : "border-ink/20 hover:border-ink/60"}`}
                  aria-pressed={color.name === option.name}
                >
                  <span className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: option.hex }} />
                  {option.name}
                  {color.name === option.name && <CheckIcon />}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="mt-7 flex items-center justify-between gap-4">
            <span className="eyebrow">Quantity</span>
            <QuantityControl quantity={quantity} max={maxQuantity} onChange={setQuantity} label="product quantity" />
          </div>
        </div>

        <AnimatePresence initial={false}>
          {error && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="mt-4 overflow-hidden text-xs font-medium text-[#9d291f]" role="alert">
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        {soldOut && (
          <p className="mt-6 border border-ink/20 p-4 text-xs leading-relaxed text-muted">This piece is sold out. Add to bag and Buy Now are disabled.</p>
        )}

        <div id="purchase-cta" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <button type="button" onClick={() => onAdd(quantity)} disabled={soldOut} className="button-dark w-full">
            <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" /> Add to bag
          </button>
          <button type="button" onClick={() => onBuyNow(quantity)} disabled={soldOut} className="button-light w-full">
            Buy now <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>

        <ul className="mt-6 space-y-2 border-t border-ink/15 pt-5">
          {[
            [ShieldCheck, "No payment on this site — you pay only after the team confirms"],
            [BadgeCheck, "Real photograph above; availability is confirmed by the team"],
            [MessageCircle, "Buy Now keeps your saved bag untouched"],
          ].map(([Icon, label]) => {
            const Glyph = Icon as typeof ShieldCheck;
            return (
              <li key={label as string} className="flex items-start gap-2 text-[10px] leading-relaxed text-muted">
                <Glyph size={13} strokeWidth={1.6} className="mt-0.5 shrink-0" aria-hidden="true" /> {label as string}
              </li>
            );
          })}
        </ul>

        <div className="mt-8 border-t border-ink/20">
          <details className="group border-b border-ink/20 py-5" open>
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em]">Product details <span className="text-lg font-light group-open:rotate-45">+</span></summary>
            <ul className="mt-4 space-y-2 text-xs leading-relaxed text-muted">
              {product.details.map((detail) => <li key={detail}>— {detail}</li>)}
            </ul>
          </details>
          <details className="group border-b border-ink/20 py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em]">Ordering & delivery <span className="text-lg font-light group-open:rotate-45">+</span></summary>
            <p className="mt-4 text-xs leading-6 text-muted">{product.id === FRAME_PRODUCT_ID ? "Shipping is free. After sending your request, share your photograph, names and date on WhatsApp. The team confirms your personalisation and delivery details before accepting your order." : "₹600 per tee with free shipping. Four or more tees receive ₹600 off once. No payment is taken here — send your request on WhatsApp and the team confirms delivery details with you."}</p>
          </details>
        </div>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
