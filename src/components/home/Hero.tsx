"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { featuredProducts, products } from "@/data/products";
import { UNIT_PRICE } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";

/** The campaign hero uses styling imagery; catalog pages remain the product source of truth. */
export function Hero() {
  const reduceMotion = useReducedMotion();
  const campaignProduct = featuredProducts.find((product) => product.category !== "Photo Frames");
  const garmentCount = products.filter((product) => product.category !== "Photo Frames").length;

  const enter = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 22 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section className="campaign-hero relative isolate overflow-hidden bg-obsidian text-ivory" aria-labelledby="hero-heading">
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <Image
          src="/images/campaign-kakashi-editorial.jpg"
          alt=""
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
            {campaignProduct && (
              <Link href={`/product/${campaignProduct.slug}`} className="campaign-product-link text-link text-ivory lg:text-ink">
                Meet the {campaignProduct.category === "Graphic Tees" ? "Kakashi tee" : "featured piece"} <ArrowUpRight size={14} strokeWidth={1.5} />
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
      <a href="#featured-heading" className="campaign-scroll-hint absolute bottom-7 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 text-ivory/70 transition-colors hover:text-ivory lg:flex">
        <span className="eyebrow text-[8px]">Discover the collection</span><ArrowDown size={12} strokeWidth={1.3} />
      </a>
    </section>
  );
}
