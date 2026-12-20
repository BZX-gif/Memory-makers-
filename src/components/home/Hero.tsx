"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { featuredProducts } from "@/data/products";
import { lookImageFor } from "@/data/looks";
import { getProductImageAlt, getSizeOptions } from "@/lib/products";
import { BUNDLE_DISCOUNT, BUNDLE_QUANTITY, ORIGINAL_UNIT_PRICE, UNIT_PRICE } from "@/lib/pricing";
import { productDisplayTitle } from "@/lib/seo";
import { cn, formatINR } from "@/lib/utils";
import type { Product } from "@/types";
import type { StagePiece } from "./Stage3D";

/**
 * The look studio: a pure-WebGL stage where AI styling previews rotate
 * through a front spotlight like a private fashion show. The floating glass
 * panel gathers the selection with sizes, the subtotal and the real bundle
 * rule before anything reaches the bag.
 *
 * Honesty rules: stage images are AI-generated previews (labelled as such);
 * the panel, galleries, bag and WhatsApp messages keep the real garment
 * photographs. Every money figure comes from the shared pricing module.
 */

function StageSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-16 w-16 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full border border-gold/40" />
          <span className="h-8 w-8 rounded-full border border-gold/70 bg-gold/20" />
        </span>
        <p className="text-[9px] uppercase tracking-[0.28em] text-gold-light/80">Setting the stage…</p>
      </div>
    </div>
  );
}

const Stage3D = dynamic(() => import("./Stage3D"), {
  ssr: false,
  loading: () => <StageSkeleton />,
});

const stagePieces = featuredProducts.filter((product) => product.category !== "Photo Frames");

function defaultSizeFor(product: Product) {
  const options = getSizeOptions(product);
  return options[Math.min(1, options.length - 1)] ?? options[0] ?? "";
}

function initialSelection() {
  return Object.fromEntries(stagePieces.slice(0, 2).map((piece) => [piece.id, defaultSizeFor(piece)]));
}

const FACT_PILLS = [
  `${formatINR(UNIT_PRICE)} per tee`,
  "Free shipping",
  `${BUNDLE_QUANTITY}+ tees = ${formatINR(BUNDLE_DISCOUNT)} off`,
];

export function Hero() {
  const reduceMotion = useReducedMotion();
  const { addItem, openDrawer } = useCart();
  const [selection, setSelection] = useState<Record<string, string>>(initialSelection);
  const [addFeedback, setAddFeedback] = useState("");
  const [frontRequest, setFrontRequest] = useState<{ id: string; nonce: number } | null>(null);

  const stageData = useMemo<StagePiece[]>(
    () =>
      stagePieces.map((piece) => ({
        id: piece.id,
        title: productDisplayTitle(piece),
        image: lookImageFor(piece.id, piece.images[0]),
      })),
    [],
  );

  const selectedPieces = useMemo(
    () => stagePieces.filter((piece) => Boolean(selection[piece.id])),
    [selection],
  );
  const teeCount = selectedPieces.length;
  const remainingForBundle = Math.max(0, BUNDLE_QUANTITY - teeCount);
  const subtotal = teeCount * UNIT_PRICE;

  const enter = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const requestFront = (id: string) => {
    setFrontRequest((current) => ({ id, nonce: (current?.nonce ?? 0) + 1 }));
  };

  const togglePiece = (productId: string) => {
    setAddFeedback("");
    setSelection((current) => {
      const next = { ...current };
      if (next[productId]) {
        delete next[productId];
      } else {
        const piece = stagePieces.find((item) => item.id === productId);
        next[productId] = piece ? defaultSizeFor(piece) : "";
      }
      return next;
    });
  };

  const addLook = () => {
    let added = false;
    for (const piece of selectedPieces) {
      const color = piece.availableColors[0];
      if (color && addItem(piece, selection[piece.id], color, 1)) added = true;
    }
    if (added) {
      setAddFeedback("");
      openDrawer();
    } else {
      setAddFeedback("Those pieces are already at their stock limit in your bag.");
    }
  };

  return (
    <section className="relative overflow-x-clip border-b border-white/10 bg-obsidian text-ivory" aria-labelledby="hero-heading">
      {/* Champagne hairline + ambient stage glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/70 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_75%_at_50%_-5%,rgba(201,160,90,0.17),transparent_55%),radial-gradient(90%_55%_at_50%_110%,rgba(154,119,56,0.13),transparent_65%)]"
      />

      <div className="relative frame pb-14 pt-9 sm:pb-16 sm:pt-11 lg:pb-20 lg:pt-14">
        {/* Headline row */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <motion.div {...enter(0)} className="lg:col-span-7">
            <p className="eyebrow text-gold-light/90">MM / The look studio</p>
            <h1
              id="hero-heading"
              className="mt-5 text-[clamp(3.1rem,7.2vw,6.75rem)] font-black uppercase leading-[0.86] tracking-tightest text-ivory"
            >
              Try the{" "}
              <span className="bg-gradient-to-r from-[#f2ddaf] via-[#e0c287] to-[#b38a4a] bg-clip-text font-serif italic tracking-[-0.045em] text-transparent">
                look.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-[#a9a094] sm:text-base">
              The collection, in motion. Watch the looks circle the stage, tap the models you love,
              and send the whole set in one WhatsApp request — {formatINR(UNIT_PRICE)} a tee, free
              shipping, confirmed by a person.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/shop" className="button-gold group">
                Shop all pieces{" "}
                <ArrowRight size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/frames" className="text-link text-ivory/85">
                Explore memory frames <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </motion.div>

          <motion.div {...enter(0.1)} className="flex flex-wrap gap-2 lg:col-span-4 lg:col-start-9 lg:justify-end">
            {FACT_PILLS.map((fact) => (
              <span
                key={fact}
                className="rounded-full border border-gold/30 bg-white/[0.05] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#d9cfbc] backdrop-blur-sm"
              >
                {fact}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Pure-3D stage + floating glass panel */}
        <div className="mt-11 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-8 xl:col-span-9">
            <div className="relative h-[440px] overflow-hidden rounded-[2rem] border border-white/10 bg-[linear-gradient(180deg,#111116_0%,#0a0a0d_100%)] shadow-[0_60px_120px_-50px_rgba(0,0,0,0.95)] sm:h-[520px] lg:h-[600px]">
              <Stage3D
                pieces={stageData}
                selectedIds={Object.keys(selection)}
                requestedFrontId={frontRequest?.id ?? null}
                frontNonce={frontRequest?.nonce ?? 0}
                onSelect={togglePiece}
                reduceMotion={Boolean(reduceMotion)}
              />
              {/* Stage chrome */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 rounded-[2rem] shadow-[inset_0_0_130px_rgba(0,0,0,0.6)]"
              />
              <span className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/10 bg-black/45 px-3 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.2em] text-gold-light backdrop-blur-sm">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
                The look stage
              </span>
              <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full border border-white/10 bg-black/45 px-3 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#a39a8b] backdrop-blur-sm">
                01 — 0{stagePieces.length}
              </span>
            </div>

            {/* Quick-select chips: real garment thumbnails, accessible controls */}
            <div className="mt-3 flex gap-2 overflow-x-auto px-0.5 pb-1 no-scrollbar">
              {stagePieces.map((piece, index) => {
                const selected = Boolean(selection[piece.id]);
                const title = productDisplayTitle(piece);
                return (
                  <button
                    key={piece.id}
                    type="button"
                    onClick={() => {
                      togglePiece(piece.id);
                      requestFront(piece.id);
                    }}
                    aria-pressed={selected}
                    className={cn(
                      "flex min-w-[152px] flex-1 items-center gap-2.5 rounded-2xl border p-2 pr-3 text-left transition-all duration-300",
                      selected
                        ? "border-gold/60 bg-gold/10 shadow-[0_0_30px_-14px_rgba(201,160,90,0.9)]"
                        : "border-white/10 bg-white/[0.04] hover:border-white/30 hover:bg-white/[0.08]",
                    )}
                  >
                    <span className="relative block h-11 w-9 shrink-0 overflow-hidden rounded-lg bg-white/10">
                      {/* Real garment photograph on the chip — never the AI preview. */}
                      <Image
                        src={piece.images[0]}
                        alt=""
                        fill
                        sizes="36px"
                        className="object-cover"
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate text-[10px] font-semibold uppercase tracking-[0.03em]",
                          selected ? "text-gold-light" : "text-ivory/90",
                        )}
                      >
                        {title}
                      </span>
                      <span className="mt-0.5 block text-[9.5px] tabular-nums text-[#8b8377]">
                        {formatINR(UNIT_PRICE)}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-all",
                        selected ? "border-gold bg-gold text-[#17140d]" : "border-white/20",
                      )}
                    >
                      {selected ? (
                        <Check size={11} strokeWidth={3} aria-hidden="true" />
                      ) : (
                        <span className="text-[8px] font-semibold text-[#8b8377]" aria-hidden="true">
                          0{index + 1}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="mt-2 text-center text-[9px] uppercase tracking-[0.16em] text-[#8b8377] lg:text-left">
              Select on stage or below · AI styling previews, real garment photos in each gallery
            </p>
          </div>

          {/* Floating "your look" glass panel */}
          <motion.div {...enter(0.32)} className="lg:col-span-4 lg:self-start xl:col-span-3">
            <aside
              aria-label="Your look"
              className="flex flex-col rounded-3xl border border-white/10 bg-black/55 p-5 shadow-[0_50px_110px_-45px_rgba(0,0,0,0.95)] backdrop-blur-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-gold-light">Your look</p>
                  <p className="mt-1.5 text-[11px] tabular-nums text-warm" aria-live="polite">
                    {teeCount} {teeCount === 1 ? "piece" : "pieces"} selected
                  </p>
                </div>
                {teeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelection({})}
                    className="text-[10px] uppercase tracking-[0.12em] text-warm underline-offset-4 transition-colors hover:text-gold-light hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mt-4 flex-1">
                {teeCount === 0 ? (
                  <div className="rounded-2xl border border-dashed border-white/15 px-4 py-7 text-center">
                    <Plus size={18} strokeWidth={1.5} className="mx-auto text-warm" aria-hidden="true" />
                    <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-warm">
                      Your look is empty
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-[#8b8377]">
                      Tap a model on the stage to start building.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {selectedPieces.map((piece) => {
                      const title = productDisplayTitle(piece);
                      return (
                        <li key={piece.id} className="flex gap-3 rounded-2xl bg-white/[0.05] p-2.5 ring-1 ring-white/10">
                          <span className="relative block h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-white/10">
                            {/* Real garment photograph — never the AI preview. */}
                            <Image
                              src={piece.images[0]}
                              alt=""
                              aria-hidden="true"
                              fill
                              sizes="56px"
                              className="object-contain"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-[11px] font-semibold uppercase leading-tight text-ivory">{title}</p>
                              <button
                                type="button"
                                onClick={() => togglePiece(piece.id)}
                                aria-label={`Remove ${title} from your look`}
                                className="-mr-1 -mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-warm transition-colors hover:bg-gold hover:text-obsidian"
                              >
                                <X size={13} strokeWidth={1.8} />
                              </button>
                            </div>
                            <p className="mt-1 text-[11px] tabular-nums text-warm">{formatINR(UNIT_PRICE)}</p>
                            <div className="mt-1.5 flex flex-wrap gap-1">
                              {getSizeOptions(piece).map((size) => {
                                const active = selection[piece.id] === size;
                                return (
                                  <button
                                    key={size}
                                    type="button"
                                    onClick={() => setSelection((current) => ({ ...current, [piece.id]: size }))}
                                    aria-pressed={active}
                                    aria-label={`Size ${size} for ${title}`}
                                    className={cn(
                                      "h-5 min-w-[22px] rounded-full border px-1.5 text-[9px] font-semibold transition-colors",
                                      active
                                        ? "border-gold bg-gold text-[#17140d]"
                                        : "border-white/15 text-warm hover:border-gold/60 hover:text-ivory",
                                    )}
                                  >
                                    {size}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {teeCount > 0 && (
                <p
                  className={cn(
                    "mt-4 flex items-center gap-2 rounded-full px-3.5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em]",
                    remainingForBundle === 0
                      ? "bg-gradient-to-r from-gold-light to-[#c2954f] text-[#17140d]"
                      : "border border-gold/25 bg-white/[0.05] text-warm",
                  )}
                >
                  <Sparkles size={12} strokeWidth={1.8} aria-hidden="true" />
                  {remainingForBundle === 0
                    ? `Bundle unlocked · ${formatINR(BUNDLE_DISCOUNT)} off`
                    : `Add ${remainingForBundle} more ${remainingForBundle === 1 ? "tee" : "tees"} for ${formatINR(BUNDLE_DISCOUNT)} off`}
                </p>
              )}

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-white/10 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#8b8377]">Subtotal · Free shipping</p>
                  {teeCount > 0 && (
                    <p className="mt-0.5 text-[11px] tabular-nums text-[#6f685d] line-through">
                      {formatINR(teeCount * ORIGINAL_UNIT_PRICE)}
                    </p>
                  )}
                </div>
                <p className="text-xl font-semibold tabular-nums text-ivory">{formatINR(subtotal)}</p>
              </div>

              <button
                type="button"
                onClick={addLook}
                disabled={teeCount === 0}
                className="button-gold group mt-4 w-full"
              >
                <ShoppingBag size={15} strokeWidth={1.6} aria-hidden="true" />
                Get the full look
                <ArrowRight size={15} strokeWidth={1.6} className="transition-transform group-hover:translate-x-1" />
              </button>

              {addFeedback && (
                <p role="status" className="mt-2.5 text-center text-[10px] font-medium leading-relaxed text-[#e08a76]">
                  {addFeedback}
                </p>
              )}

              <p className="mt-3 text-center text-[10px] leading-relaxed text-[#8b8377]">
                Stage models are AI previews — actual garment photos, sizes and details live in each
                gallery. Sizes are requests, confirmed on WhatsApp.
              </p>
            </aside>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
