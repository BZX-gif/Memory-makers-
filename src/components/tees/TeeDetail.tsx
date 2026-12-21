"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ChevronDown, RotateCcw, ShieldCheck, Truck, ShoppingBag, Check } from "lucide-react";
import { TeeGallery } from "./TeeGallery";
import { SizeGuideDrawer } from "./SizeGuideDrawer";
import { StickyBuyBar } from "@/components/product/StickyBuyBar";
import { QuantityControl } from "@/components/ui/QuantityControl";
import { TeeIllustration } from "@/components/home/TeeIllustration";
import { useCart } from "@/context/CartContext";
import {
  getAvailabilityLabel,
  getMaxQuantity,
  getSizeOptions,
  getSoldOutSizes,
  getStockScarcity,
  isFullySoldOut,
} from "@/lib/products";
import { formatINR, getDisplayTitle } from "@/lib/utils";
import type { Product } from "@/types";

interface TeeDetailProps {
  product: Product;
}

/** Product page body: gallery, live-colour purchase panel and detail drawers. */
export function TeeDetail({ product }: TeeDetailProps) {
  const { items, addItem, openDrawer } = useCart();
  const router = useRouter();
  const title = getDisplayTitle(product.name);

  const [color, setColor] = useState(product.availableColors[0]);
  const [imageIndex, setImageIndex] = useState<number | null>(
    product.availableColors[0]?.image ? Math.max(0, product.images.indexOf(product.availableColors[0].image)) : null,
  );
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const soldOut = isFullySoldOut(product);
  const sizes = getSizeOptions(product);
  const soldOutSizes = new Set(getSoldOutSizes(product));
  const scarcity = getStockScarcity(product);

  const inBag = items.filter((item) => item.productId === product.id).reduce((total, item) => total + item.quantity, 0);
  const maxQuantity = Math.max(1, getMaxQuantity(product) - inBag);

  const selectColor = (next: (typeof color)) => {
    setColor(next);
    setImageIndex(next.image ? Math.max(0, product.images.indexOf(next.image)) : null);
    setError("");
  };

  /** Shared guards for Add to bag and Buy now. Returns false with an inline error. */
  const validateSelection = () => {
    if (soldOut) {
      setError("This piece is currently sold out.");
      return false;
    }
    if (!size || !sizes.includes(size)) {
      setError("Choose a size before continuing.");
      document.getElementById("size-selector")?.scrollIntoView({ block: "center", behavior: "smooth" });
      return false;
    }
    if (soldOutSizes.has(size)) {
      setError(`Size ${size} is sold out for this tee.`);
      return false;
    }
    return true;
  };

  const handleAdd = () => {
    if (!validateSelection()) return;
    if (!addItem(product, size, color, quantity)) {
      setError(
        inBag >= getMaxQuantity(product)
          ? "Your bag already holds every available piece of this design."
          : "This selection could not be added. Please review the available options.",
      );
      return;
    }
    setError("");
    setAdded(true);
    openDrawer();
    window.setTimeout(() => setAdded(false), 2500);
  };

  /** Previous-store behaviour: Buy now sends this selection straight to the WhatsApp checkout. */
  const handleBuyNow = () => {
    if (!validateSelection()) return;
    if (!addItem(product, size, color, quantity)) {
      setError("This selection could not be added. Please review the available options.");
      return;
    }
    setError("");
    router.push("/checkout/");
  };

  const accordionRows: Array<{ title: string; body: string }> = [
    {
      title: "Fabric and fit",
      body: `${product.details.join(" ")} [YOUR FABRIC]`,
    },
    {
      title: "Shipping and returns",
      body: `Orders ship in [YOUR SHIPPING TIME]. Easy returns and exchanges within [YOUR RETURN WINDOW] — the full policy lives on our Shipping & Returns page. Free shipping on every order.`,
    },
    {
      title: "Care",
      body: "Wash cold with like colours, inside out. Do not iron directly on the print. Tumble dry low. [YOUR CARE]",
    },
  ];

  return (
    <>
      <section className="frame grid gap-10 pb-16 lg:grid-cols-12 lg:gap-12 lg:pb-24" aria-label={title}>
        <div className="lg:col-span-7">
          <TeeGallery product={product} imageIndex={imageIndex} color={color} onSelectImage={setImageIndex} />
        </div>

        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-36">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="eyebrow text-muted">{product.category}</p>
              <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-muted">
                <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-muted" : "bg-ink"}`} />
                {getAvailabilityLabel(product)}
              </p>
            </div>

            <h1 className="mt-5 text-[clamp(2.3rem,4vw,4.5rem)] font-semibold uppercase leading-[0.88] tracking-[-0.06em]">
              {title}
            </h1>

            <p className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="text-2xl font-bold tabular-nums tracking-[-0.03em] sm:text-3xl">
                {product.price != null ? formatINR(product.price) : "Price to confirm"}
              </span>
              {product.compareAtPrice != null && product.compareAtPrice > (product.price ?? 0) && (
                <>
                  <span className="text-base text-muted line-through sm:text-lg">{formatINR(product.compareAtPrice)}</span>
                  <span className="border border-ink/25 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.12em]">
                    {Math.round((1 - (product.price ?? 0) / product.compareAtPrice) * 100)}% off
                  </span>
                </>
              )}
            </p>

            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="inline-flex items-center gap-1.5"><Truck size={13} strokeWidth={1.5} aria-hidden="true" /> Free shipping</span>
              <span aria-hidden="true">/</span>
              <span>Order on WhatsApp</span>
            </p>

            {scarcity && (
              <p
                className={`mt-4 inline-flex border px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] ${
                  scarcity.tone === "out" ? "border-ink bg-ink text-chalk" : "border-ink/30 bg-chalk text-ink"
                }`}
              >
                {scarcity.label}
              </p>
            )}

            <p className="mt-5 max-w-lg text-sm leading-7 text-muted">{product.description}</p>

            {/* Colour: swatches recolour the drawn tee live and swap the photo. */}
            <fieldset className="mt-8 border-0 p-0">
              <legend className="eyebrow">
                Colour <span className="font-normal normal-case tracking-normal text-muted">— {color.name}</span>
              </legend>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div className="flex flex-wrap gap-3">
                  {product.availableColors.map((option) => (
                    <button
                      key={option.name}
                      type="button"
                      onClick={() => selectColor(option)}
                      aria-pressed={color.name === option.name}
                      aria-label={`Colour ${option.name}`}
                      className={`flex h-11 items-center gap-2 border px-3 text-[10px] uppercase tracking-[0.08em] transition-colors ${
                        color.name === option.name ? "border-ink" : "border-ink/20 hover:border-ink/60"
                      }`}
                    >
                      <span className="h-4 w-4 rounded-full border border-ink/20" style={{ backgroundColor: option.hex }} />
                      {option.name}
                      {color.name === option.name && <Check size={12} strokeWidth={2.4} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
                {/* Live drawn-tee preview that recolours with the swatch. */}
                <span
                  className="ml-auto hidden h-24 w-24 shrink-0 items-center justify-center border border-ink/15 bg-chalk p-2 sm:flex"
                  aria-hidden="true"
                  title={`Drawn tee in ${color.name}`}
                >
                  <TeeIllustration fill={color.hex} className="h-full w-auto" />
                </span>
              </div>
            </fieldset>

            {/* Sizes: sold-out sizes are disabled. */}
            <div className="mt-8" id="size-selector">
              <div className="flex items-center justify-between gap-4">
                <span className="eyebrow">
                  Select size <span className="text-muted">/ Required</span>
                </span>
                <button
                  type="button"
                  onClick={() => setGuideOpen(true)}
                  className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#6B2D1E] underline underline-offset-4"
                >
                  Size guide +
                </button>
              </div>
              <div className="mt-4 grid grid-cols-5 gap-2" role="group" aria-label="Choose a size">
                {sizes.map((option) => {
                  const unavailable = soldOutSizes.has(option) || soldOut;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSize(option);
                        setError("");
                      }}
                      aria-pressed={size === option}
                      disabled={unavailable}
                      className={`h-12 border text-xs font-medium transition-colors ${
                        size === option ? "border-ink bg-ink text-chalk" : "border-ink/25 hover:border-ink"
                      } ${unavailable ? "cursor-not-allowed text-muted line-through opacity-55 hover:border-ink/25" : ""}`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between gap-4">
              <span className="eyebrow">Quantity</span>
              <QuantityControl quantity={quantity} max={maxQuantity} onChange={setQuantity} label="product quantity" />
            </div>

            {error && (
              <p className="mt-4 text-xs font-medium text-[#9d291f]" role="alert">
                {error}
              </p>
            )}

            {soldOut && (
              <p className="mt-5 border border-ink/20 p-4 text-xs leading-relaxed text-muted">
                This piece is sold out. Add to bag is disabled until the studio restocks it.
              </p>
            )}

            <div id="purchase-cta" className="mt-7 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAdd}
                disabled={soldOut}
                className="button-vermilion w-full disabled:cursor-not-allowed"
              >
                {added ? (
                  <>
                    <Check size={15} strokeWidth={2} aria-hidden="true" /> Added — open bag
                  </>
                ) : (
                  <>
                    <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" /> Add to bag
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={soldOut}
                className="button-light w-full disabled:cursor-not-allowed"
              >
                Buy on WhatsApp <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Trust row under the product buttons. */}
            <ul className="mt-6 grid gap-2.5 border-t border-ink/15 pt-5 sm:grid-cols-3">
              {[
                [ShieldCheck, "Secure payment"],
                [RotateCcw, "Easy returns"],
                [Truck, "Ships in [YOUR DAYS]"],
              ].map(([Icon, label]) => {
                const Glyph = Icon as typeof ShieldCheck;
                return (
                  <li key={label as string} className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                    <Glyph size={14} strokeWidth={1.6} className="shrink-0" aria-hidden="true" /> {label as string}
                  </li>
                );
              })}
            </ul>

            {/* Details accordions. */}
            <div className="mt-8 border-t border-ink/20">
              {accordionRows.map((row, index) => (
                <details key={row.title} className="group border-b border-ink/20 py-5" open={index === 0}>
                  <summary className="flex cursor-pointer list-none items-center justify-between text-[11px] font-semibold uppercase tracking-[0.1em]">
                    {row.title}
                    <span className="text-lg font-light transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="mt-4 text-xs leading-6 text-muted">{row.body}</p>
                </details>
              ))}
            </div>

            <p className="mt-6 border-l-2 border-[#ff5a36] pl-4 text-[11px] leading-relaxed text-muted">
              <b className="text-ink">Your Memory Tag.</b> Every tee ships with a Memory Tag label sewn into the seam.{" "}
              <span className="text-[#7D2918]">[YOUR TAG DETAILS]</span>
            </p>
          </div>
        </div>
      </section>

      <StickyBuyBar product={product} size={size} soldOut={soldOut} onAdd={handleAdd} onChooseSize={() => {
        document.getElementById("size-selector")?.scrollIntoView({ block: "center", behavior: "smooth" });
        window.setTimeout(() => document.querySelector<HTMLButtonElement>("#size-selector button")?.focus({ preventScroll: true }), 380);
      }} />

      <SizeGuideDrawer open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
}
