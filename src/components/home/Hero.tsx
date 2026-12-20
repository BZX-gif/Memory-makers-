"use client";

import type { PointerEvent as ReactPointerEvent } from "react";
import { useMemo, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowRight, ArrowUpRight, Check, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { featuredProducts } from "@/data/products";
import { lookImageFor } from "@/data/looks";
import { getProductImageAlt, getSizeOptions } from "@/lib/products";
import { BUNDLE_DISCOUNT, BUNDLE_QUANTITY, ORIGINAL_UNIT_PRICE, UNIT_PRICE } from "@/lib/pricing";
import { productDisplayTitle } from "@/lib/seo";
import { cn, formatINR } from "@/lib/utils";
import type { Product } from "@/types";

/**
 * The look studio: an animated 3D stage of AI styling previews — models
 * wearing the pieces — that tilt and shift with the pointer, rise into place
 * on load and idle-float above a receding floor. Tapping a model builds the
 * look in the floating panel beside it.
 *
 * Honesty rules: the stage images are AI-generated previews (labelled as
 * such); galleries, the bag and WhatsApp messages keep the real garment
 * photographs. Every money figure comes from the shared pricing module.
 */

const stagePieces = featuredProducts.filter((product) => product.category !== "Photo Frames");

/** The two centre models sit closer to the viewer for real stage depth. */
const DEPTHS = [0, 46, 46, 0];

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

  /* ---- Pointer-driven 3D: springs keep every reaction soft and weighty. ---- */
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 46, damping: 15, mass: 0.55 });
  const smoothY = useSpring(pointerY, { stiffness: 46, damping: 15, mass: 0.55 });

  const stageRotateY = useTransform(smoothX, [-0.5, 0.5], [9, -9]);
  const stageRotateX = useTransform(smoothY, [-0.5, 0.5], [-5, 5]);
  const stageShiftX = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const panelShiftX = useTransform(smoothX, [-0.5, 0.5], [15, -15]);
  const panelShiftY = useTransform(smoothY, [-0.5, 0.5], [9, -9]);

  const trackPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (reduceMotion || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };
  const releasePointer = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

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
    <section className="overflow-x-clip border-b border-ink/15" aria-labelledby="hero-heading">
      <div className="frame pb-14 pt-9 sm:pb-16 sm:pt-11 lg:pb-20 lg:pt-14">
        {/* Headline row */}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-6">
          <motion.div {...enter(0)} className="lg:col-span-7">
            <p className="eyebrow text-muted">MM / The look studio</p>
            <h1
              id="hero-heading"
              className="mt-5 text-[clamp(3.1rem,7.2vw,6.75rem)] font-black uppercase leading-[0.86] tracking-tightest"
            >
              Try the <span className="font-serif font-normal italic tracking-[-0.045em]">look.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              See the pieces on, tap the models you love, and send the whole set in one WhatsApp
              request — {formatINR(UNIT_PRICE)} a tee, free shipping, confirmed by a person.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href="/shop" className="button-dark group">
                Shop all pieces{" "}
                <ArrowRight size={16} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link href="/frames" className="text-link">
                Explore memory frames <ArrowUpRight size={14} strokeWidth={1.5} />
              </Link>
            </div>
          </motion.div>

          <motion.div {...enter(0.1)} className="flex flex-wrap gap-2 lg:col-span-4 lg:col-start-9 lg:justify-end">
            {FACT_PILLS.map((fact) => (
              <span
                key={fact}
                className="rounded-full border border-ink/15 bg-chalk px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] shadow-soft"
              >
                {fact}
              </span>
            ))}
          </motion.div>
        </div>

        {/* 3D stage + floating panel — both react to the pointer together. */}
        <div
          className="mt-11 grid gap-8 lg:mt-14 lg:grid-cols-12 lg:gap-6"
          onPointerMove={trackPointer}
          onPointerLeave={releasePointer}
        >
          <div className="relative lg:col-span-8 xl:col-span-9">
            <div className="relative [perspective:1500px]">
              {/* Receding floor plane */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-[-14%] bottom-0 h-48 origin-bottom rounded-[3rem] bg-gradient-to-t from-[#e1ddd0] via-[#eae7dc] to-transparent [transform:rotateX(63deg)]"
              />

              <motion.ul
                style={{
                  rotateY: stageRotateY,
                  rotateX: stageRotateX,
                  x: stageShiftX,
                  transformStyle: "preserve-3d",
                }}
                className="relative flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-3 no-scrollbar sm:gap-4 lg:grid lg:grid-cols-4 lg:overflow-visible"
              >
                {stagePieces.map((piece, index) => {
                  const selected = Boolean(selection[piece.id]);
                  const title = productDisplayTitle(piece);
                  const lookImage = lookImageFor(piece.id, piece.images[0]);
                  return (
                    <li
                      key={piece.id}
                      style={{ transform: `translateZ(${DEPTHS[index] ?? 0}px)` }}
                      className="w-[54vw] shrink-0 snap-center sm:w-[34vw] lg:w-auto"
                    >
                      <motion.div
                        initial={reduceMotion ? false : { opacity: 0, y: 54, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.9, delay: 0.15 + index * 0.11, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {/* Idle float — each model breathes on its own beat. */}
                        <motion.div
                          animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
                          transition={{
                            duration: 5.2,
                            repeat: Infinity,
                            ease: "easeInOut",
                            delay: index * 0.65,
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => togglePiece(piece.id)}
                            aria-pressed={selected}
                            className={cn(
                              "group block w-full rounded-[1.75rem] bg-chalk p-2 text-left transition-all duration-500 ease-editorial",
                              selected
                                ? "-translate-y-2.5 shadow-lift ring-2 ring-ink"
                                : "shadow-soft hover:-translate-y-1.5 hover:shadow-lift",
                            )}
                          >
                            <span className="sr-only">
                              {selected
                                ? `Remove ${title} from your look`
                                : `Add ${title} to your look`}
                            </span>
                            <span className="relative block aspect-[2/3] overflow-hidden rounded-2xl bg-stone/40">
                              <Image
                                src={lookImage}
                                alt={`AI styling preview of a model wearing the ${title} — generated image; the actual garment photograph is in the product gallery`}
                                fill
                                priority={index < 2}
                                sizes="(max-width: 640px) 54vw, (max-width: 1024px) 34vw, 23vw"
                                className="object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                              />
                              <span
                                aria-hidden="true"
                                className="absolute left-2 top-2 rounded-full bg-ink/60 px-2.5 py-1 text-[7px] font-semibold uppercase tracking-[0.16em] text-chalk backdrop-blur-sm"
                              >
                                AI look preview
                              </span>
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border transition-all duration-300",
                                  selected
                                    ? "scale-100 border-ink bg-ink text-chalk"
                                    : "scale-90 border-ink/15 bg-chalk/90 text-transparent",
                                )}
                              >
                                <Check size={13} strokeWidth={2.6} />
                              </span>
                            </span>
                            <span className="mt-2.5 flex items-baseline justify-between gap-2 px-1.5 pb-0.5">
                              <span className="truncate text-[10px] font-semibold uppercase tracking-[0.03em]">
                                {title}
                              </span>
                              <span className="shrink-0 text-[10px] font-medium tabular-nums text-muted">
                                {formatINR(UNIT_PRICE)}
                              </span>
                            </span>
                          </button>
                          {/* Contact shadow on the stage floor */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "mx-auto mt-3 block h-3 w-[82%] rounded-[50%] blur-md transition-all duration-500",
                              selected ? "bg-ink/25" : "bg-ink/10",
                            )}
                          />
                        </motion.div>
                      </motion.div>
                    </li>
                  );
                })}
              </motion.ul>
            </div>

            <p className="relative mt-1 text-center text-[9px] uppercase tracking-[0.16em] text-muted lg:text-left">
              Tap a model to add the piece · AI styling preview, real garment photos in the gallery
            </p>
          </div>

          {/* Floating "your look" panel, counter-shifting against the stage. */}
          <motion.div
            {...enter(0.32)}
            className="lg:col-span-4 lg:self-start xl:col-span-3"
          >
            <motion.aside
              style={{ x: panelShiftX, y: panelShiftY }}
              aria-label="Your look"
              className="flex flex-col rounded-3xl border border-ink/10 bg-chalk p-5 shadow-float"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="eyebrow text-muted">Your look</p>
                  <p className="mt-1.5 text-[11px] tabular-nums text-muted" aria-live="polite">
                    {teeCount} {teeCount === 1 ? "piece" : "pieces"} selected
                  </p>
                </div>
                {teeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelection({})}
                    className="text-[10px] uppercase tracking-[0.12em] text-muted underline-offset-4 transition-colors hover:text-ink hover:underline"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="mt-4 flex-1">
                {teeCount === 0 ? (
                  <div className="rounded-2xl border border-dashed border-ink/20 px-4 py-7 text-center">
                    <Plus size={18} strokeWidth={1.5} className="mx-auto text-muted" aria-hidden="true" />
                    <p className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Your look is empty
                    </p>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-muted/80">
                      Tap a model on the stage to start building.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5">
                    {selectedPieces.map((piece) => {
                      const title = productDisplayTitle(piece);
                      return (
                        <li key={piece.id} className="flex gap-3 rounded-2xl bg-paper/70 p-2.5 ring-1 ring-ink/5">
                          <span className="relative block h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-stone/50">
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
                              <p className="truncate text-[11px] font-semibold uppercase leading-tight">{title}</p>
                              <button
                                type="button"
                                onClick={() => togglePiece(piece.id)}
                                aria-label={`Remove ${title} from your look`}
                                className="-mr-1 -mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-muted transition-colors hover:bg-ink hover:text-chalk"
                              >
                                <X size={13} strokeWidth={1.8} />
                              </button>
                            </div>
                            <p className="mt-1 text-[11px] tabular-nums text-muted">{formatINR(UNIT_PRICE)}</p>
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
                                        ? "border-ink bg-ink text-chalk"
                                        : "border-ink/20 text-muted hover:border-ink/60 hover:text-ink",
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
                      ? "bg-ink text-chalk"
                      : "border border-ink/15 bg-paper text-muted",
                  )}
                >
                  <Sparkles size={12} strokeWidth={1.8} aria-hidden="true" />
                  {remainingForBundle === 0
                    ? `Bundle unlocked · ${formatINR(BUNDLE_DISCOUNT)} off`
                    : `Add ${remainingForBundle} more ${remainingForBundle === 1 ? "tee" : "tees"} for ${formatINR(BUNDLE_DISCOUNT)} off`}
                </p>
              )}

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-ink/10 pt-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-muted">Subtotal · Free shipping</p>
                  {teeCount > 0 && (
                    <p className="mt-0.5 text-[11px] tabular-nums text-muted line-through">
                      {formatINR(teeCount * ORIGINAL_UNIT_PRICE)}
                    </p>
                  )}
                </div>
                <p className="text-xl font-semibold tabular-nums">{formatINR(subtotal)}</p>
              </div>

              <button
                type="button"
                onClick={addLook}
                disabled={teeCount === 0}
                className="button-dark group mt-4 w-full"
              >
                <ShoppingBag size={15} strokeWidth={1.6} aria-hidden="true" />
                Get the full look
                <ArrowRight size={15} strokeWidth={1.6} className="transition-transform group-hover:translate-x-1" />
              </button>

              {addFeedback && (
                <p role="status" className="mt-2.5 text-center text-[10px] font-medium leading-relaxed text-[#a03a2e]">
                  {addFeedback}
                </p>
              )}

              <p className="mt-3 text-center text-[10px] leading-relaxed text-muted">
                Stage models are AI previews — actual garment photos, sizes and details live in each
                gallery. Sizes are requests, confirmed on WhatsApp.
              </p>
            </motion.aside>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
