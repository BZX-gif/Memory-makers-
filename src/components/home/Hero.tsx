"use client";

import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Plus, ShoppingBag, Sparkles, X } from "lucide-react";
import Image from "next/image";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { featuredProducts, products } from "@/data/products";
import { lookImageFor } from "@/data/looks";
import { getSizeOptions } from "@/lib/products";
import { BUNDLE_DISCOUNT, BUNDLE_QUANTITY, ORIGINAL_UNIT_PRICE, UNIT_PRICE } from "@/lib/pricing";
import { productDisplayTitle } from "@/lib/seo";
import { cn, formatINR } from "@/lib/utils";
import type { Product } from "@/types";
import type { StagePiece } from "./Stage3D";

/**
 * The homepage campaign and look builder. The editorial image is an AI
 * styling visualization, not product photography; the supplied catalogue
 * photographs remain the source of truth everywhere a product is selected
 * or purchased. The showroom is a 3D carousel of image panels, not a 3D
 * garment model.
 */
function StageSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="flex flex-col items-center gap-4">
        <span className="relative flex h-14 w-14 items-center justify-center">
          <span className="absolute inset-0 animate-ping rounded-full border border-gold/40" />
          <span className="h-7 w-7 rounded-full border border-gold/70 bg-gold/20" />
        </span>
        <p className="eyebrow text-gold-light/80">Preparing the look room</p>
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
  const heroPiece = stagePieces[0];
  const garmentCount = products.filter((product) => product.category !== "Photo Frames").length;

  const enter = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] as const },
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
    <>
      <section className="campaign-hero relative isolate overflow-hidden bg-obsidian text-ivory" aria-labelledby="hero-heading">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <Image
            src="/images/campaign-kakashi-editorial.jpg"
            alt="AI styling visualization of a model wearing the yellow Kakashi graphic tee"
            fill
            priority
            sizes="100vw"
            className="campaign-hero-image object-cover"
          />
          <div className="campaign-hero-shade absolute inset-0" />
        </div>

        <div className="frame campaign-hero-inner relative z-10 grid grid-cols-1 items-end pb-12 pt-40 sm:pb-14 sm:pt-48 lg:grid-cols-[48%_52%] lg:items-center lg:pb-16 lg:pt-10">
          <motion.div {...enter(0)} className="max-w-[640px]">
            <p className="eyebrow mb-6 text-gold-light lg:text-[#8c7650]">MEMORY MAKERS / THE WEARABLE COLLECTION</p>
            <h1 id="hero-heading" className="campaign-title max-w-[9ch] text-[clamp(4rem,10vw,9.2rem)] font-semibold uppercase leading-[0.78] tracking-[-0.085em] text-ivory lg:text-ink">
              Wear your<br />
              <span className="font-serif font-normal normal-case italic tracking-[-0.055em] text-[#e0c590] lg:text-[#947749]">story.</span>
            </h1>
            <p className="mt-7 max-w-[38ch] text-[14px] leading-7 text-ivory/80 sm:text-base sm:leading-8 lg:text-ink/70">
              Not just clothing. Memories, identity and moments made timeless.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link href="/shop" className="button-gold group min-h-12 !rounded-none !border-[#bfa16b] !bg-[#d2bb8e] !text-[#181611] !shadow-none hover:!bg-[#e2d0aa]">
                Explore the collection <ArrowRight size={15} strokeWidth={1.5} className="transition-transform group-hover:translate-x-1" />
              </Link>
              {heroPiece && (
                <Link href={`/product/${heroPiece.slug}`} className="campaign-product-link text-link text-ivory lg:text-ink">
                  Meet the Kakashi tee <ArrowUpRight size={14} strokeWidth={1.5} />
                </Link>
              )}
            </div>

            <div className="mt-12 grid max-w-[530px] grid-cols-3 border-t border-ivory/25 pt-5 text-ivory/85 lg:border-ink/20 lg:text-ink">
              <div>
                <p className="font-serif text-2xl italic sm:text-3xl">{String(garmentCount).padStart(2, "0")}</p>
                <p className="eyebrow mt-1 text-[8px] text-ivory/60 lg:text-muted">Wearable designs</p>
              </div>
              <div className="border-l border-ivory/25 pl-4 lg:border-ink/20 sm:pl-6">
                <p className="font-serif text-2xl italic sm:text-3xl">{formatINR(UNIT_PRICE)}</p>
                <p className="eyebrow mt-1 text-[8px] text-ivory/60 lg:text-muted">Every tee</p>
              </div>
              <div className="border-l border-ivory/25 pl-4 lg:border-ink/20 sm:pl-6">
                <p className="font-serif text-2xl italic sm:text-3xl">01—01</p>
                <p className="eyebrow mt-1 text-[8px] text-ivory/60 lg:text-muted">Order on WhatsApp</p>
              </div>
            </div>
          </motion.div>
          <div aria-hidden="true" className="hidden lg:block" />
        </div>

        <div className="campaign-image-caption absolute right-5 top-5 z-10 flex max-w-[230px] items-start gap-3 text-right sm:right-8 lg:bottom-8 lg:right-10 lg:top-auto">
          <span className="ml-auto mt-1 h-px w-8 shrink-0 bg-ivory/60" />
          <p className="eyebrow text-[8px] leading-relaxed text-ivory/75">AI styling preview<br />Product gallery shows the original photo</p>
        </div>
        <a href="#look-room" className="campaign-scroll-hint absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-ivory/70 transition-colors hover:text-ivory lg:flex">
          <span className="eyebrow text-[8px]">Enter the look room</span><ArrowDown size={12} strokeWidth={1.3} />
        </a>
      </section>

      <section id="look-room" className="look-room relative overflow-hidden bg-obsidian text-ivory" aria-labelledby="look-room-heading">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/45 to-transparent" />
        <div className="frame py-16 sm:py-20 lg:py-24">
          <div className="grid gap-7 border-b border-ivory/20 pb-8 lg:grid-cols-12 lg:items-end lg:gap-8">
            <motion.div {...enter(0)} className="lg:col-span-7">
              <p className="eyebrow text-gold-light/85">01 / The look room</p>
              <h2 id="look-room-heading" className="mt-5 max-w-[12ch] text-[clamp(2.8rem,6vw,6.5rem)] font-semibold uppercase leading-[0.84] tracking-[-0.07em]">
                Choose your<br /><span className="font-serif font-normal normal-case italic tracking-normal text-gold-light">story.</span>
              </h2>
            </motion.div>
            <p className="max-w-[48ch] text-[13px] leading-7 text-ivory/65 lg:col-span-4 lg:col-start-9">
              A rotating 3D look carousel brings our AI styling previews into view. Select a look and size request, then add the photographed piece to your bag.
            </p>
          </div>

          <div className="mt-9 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="min-w-0 lg:col-span-8">
              <div className="look-stage relative h-[390px] overflow-hidden border border-ivory/10 bg-[#111116] sm:h-[500px] lg:h-[570px]">
                <Stage3D
                  pieces={stageData}
                  selectedIds={Object.keys(selection)}
                  requestedFrontId={frontRequest?.id ?? null}
                  frontNonce={frontRequest?.nonce ?? 0}
                  onSelect={togglePiece}
                  reduceMotion={Boolean(reduceMotion)}
                />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_110px_rgba(0,0,0,0.52)]" />
                <span className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 border border-white/15 bg-black/40 px-3 py-2 text-[8px] font-semibold uppercase tracking-[0.2em] text-gold-light backdrop-blur-sm">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" /> 3D look carousel
                </span>
                <span className="pointer-events-none absolute right-4 top-4 z-10 border border-white/15 bg-black/40 px-3 py-2 text-[8px] font-semibold uppercase tracking-[0.18em] text-ivory/65 backdrop-blur-sm">
                  {String(stagePieces.length).padStart(2, "0")} featured looks
                </span>
              </div>

              <div className="mt-3 flex gap-2 overflow-x-auto border-b border-ivory/15 pb-3 no-scrollbar">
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
                        "flex min-w-[150px] flex-1 items-center gap-3 border p-2.5 pr-3 text-left transition-colors duration-300 sm:min-w-[170px]",
                        selected ? "border-gold/70 bg-gold/10" : "border-white/10 bg-white/[0.025] hover:border-white/35",
                      )}
                    >
                      <span className="relative block h-12 w-10 shrink-0 overflow-hidden bg-white/10">
                        <Image src={piece.images[0]} alt="" fill sizes="40px" className="object-cover" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate text-[9px] font-semibold uppercase tracking-[0.05em]", selected ? "text-gold-light" : "text-ivory/85")}>
                          {title}
                        </span>
                        <span className="mt-1 block text-[10px] tabular-nums text-ivory/50">{formatINR(UNIT_PRICE)}</span>
                      </span>
                      <span className={cn("flex h-5 w-5 shrink-0 items-center justify-center border transition-colors", selected ? "border-gold bg-gold text-obsidian" : "border-white/25 text-ivory/45")}>
                        {selected ? <Check size={11} strokeWidth={3} aria-hidden="true" /> : <span className="text-[8px]" aria-hidden="true">0{index + 1}</span>}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 max-w-3xl text-[9px] uppercase leading-relaxed tracking-[0.13em] text-ivory/45">
                Styling visuals are AI-generated. The carousel rotates image panels; it is not a 3D garment viewer. Product galleries show the original supplied photographs.
              </p>
            </div>

            <motion.aside {...enter(0.14)} aria-label="Your look" className="flex flex-col border-t border-gold/35 pt-5 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <div className="flex items-start justify-between gap-3 border-b border-ivory/15 pb-4">
                <div>
                  <p className="eyebrow text-gold-light">Build your look</p>
                  <p className="mt-1.5 text-[10px] tabular-nums text-ivory/55" aria-live="polite">
                    {teeCount} {teeCount === 1 ? "piece" : "pieces"} selected
                  </p>
                </div>
                {teeCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelection({})}
                    className="text-[9px] uppercase tracking-[0.14em] text-ivory/55 underline-offset-4 transition-colors hover:text-gold-light hover:underline"
                  >
                    Clear selection
                  </button>
                )}
              </div>

              <div className="mt-3 flex-1">
                {teeCount === 0 ? (
                  <div className="border border-dashed border-white/20 px-4 py-8 text-center">
                    <Plus size={17} strokeWidth={1.4} className="mx-auto text-ivory/50" aria-hidden="true" />
                    <p className="eyebrow mt-3 text-ivory/60">Your look is empty</p>
                    <p className="mt-2 text-[11px] leading-relaxed text-ivory/45">Select one of the featured pieces to begin.</p>
                  </div>
                ) : (
                  <ul className="divide-y divide-ivory/10">
                    {selectedPieces.map((piece) => {
                      const title = productDisplayTitle(piece);
                      return (
                        <li key={piece.id} className="flex gap-3 py-3">
                          <span className="relative block h-[70px] w-[54px] shrink-0 overflow-hidden bg-white/10">
                            <Image src={piece.images[0]} alt="" aria-hidden="true" fill sizes="54px" className="object-contain" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate text-[10px] font-semibold uppercase leading-tight text-ivory">{title}</p>
                              <button
                                type="button"
                                onClick={() => togglePiece(piece.id)}
                                aria-label={`Remove ${title} from your look`}
                                className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center text-ivory/50 transition-colors hover:text-gold-light"
                              >
                                <X size={13} strokeWidth={1.8} />
                              </button>
                            </div>
                            <p className="mt-1 text-[10px] tabular-nums text-ivory/55">{formatINR(UNIT_PRICE)}</p>
                            <div className="mt-2 flex flex-wrap gap-1">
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
                                      "h-6 min-w-[26px] border px-1.5 text-[8px] font-semibold transition-colors",
                                      active ? "border-gold bg-gold text-obsidian" : "border-white/20 text-ivory/55 hover:border-gold/60 hover:text-ivory",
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
                <p className={cn("mt-4 flex items-center gap-2 border px-3 py-2.5 text-[9px] font-semibold uppercase tracking-[0.09em]", remainingForBundle === 0 ? "border-gold bg-gold text-obsidian" : "border-gold/30 text-ivory/65")}>
                  <Sparkles size={12} strokeWidth={1.8} aria-hidden="true" />
                  {remainingForBundle === 0
                    ? `Bundle unlocked · ${formatINR(BUNDLE_DISCOUNT)} off`
                    : `Add ${remainingForBundle} more ${remainingForBundle === 1 ? "tee" : "tees"} for ${formatINR(BUNDLE_DISCOUNT)} off`}
                </p>
              )}

              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-ivory/15 pt-4">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.13em] text-ivory/50">Subtotal · free shipping</p>
                  {teeCount > 0 && <p className="mt-1 text-[10px] tabular-nums text-ivory/35 line-through">{formatINR(teeCount * ORIGINAL_UNIT_PRICE)}</p>}
                </div>
                <p className="text-xl font-semibold tabular-nums text-ivory">{formatINR(subtotal)}</p>
              </div>

              <button type="button" onClick={addLook} disabled={teeCount === 0} className="button-gold group mt-4 w-full !rounded-none !border-[#c9a05a] !bg-[#c9a05a] !text-[#17140d] !shadow-none hover:!bg-gold-light disabled:!opacity-40">
                <ShoppingBag size={14} strokeWidth={1.6} aria-hidden="true" /> Add selection to bag <ArrowRight size={14} strokeWidth={1.6} className="transition-transform group-hover:translate-x-1" />
              </button>
              {addFeedback && <p role="status" className="mt-2.5 text-center text-[10px] font-medium leading-relaxed text-[#e08a76]">{addFeedback}</p>}
              <p className="mt-3 text-[9px] leading-relaxed text-ivory/40">
                Sizes are requests, not confirmed stock. Your selected pieces and sizes are added using their original catalogue details.
              </p>
            </motion.aside>
          </div>
        </div>
      </section>
    </>
  );
}
