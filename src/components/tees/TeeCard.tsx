"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { getSizeOptions, getSoldOutSizes, isFullySoldOut } from "@/lib/products";
import { formatINR, getDisplayTitle } from "@/lib/utils";
import { getProductImageAlt } from "@/lib/products";
import type { Product } from "@/types";

/** Grid card for /tees: photograph, name, price and a Quick add pill. */
export function TeeCard({ product }: { product: Product }) {
  const { addItem, openDrawer } = useCart();
  const [added, setAdded] = useState(false);
  const [hovered, setHovered] = useState(false);

  const title = getDisplayTitle(product.name);
  const soldOut = isFullySoldOut(product);
  const image = product.images[0];
  const color = product.availableColors[0];

  const quickAdd = () => {
    if (soldOut || !color) return;
    const size = getSizeOptions(product).find((option) => !getSoldOutSizes(product).includes(option));
    if (!size) return;
    if (addItem(product, size, color)) {
      setAdded(true);
      openDrawer();
      window.setTimeout(() => setAdded(false), 2500);
    }
  };

  return (
    <article
      className="tee-card group"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <Link href={`/tees/${product.slug}/`} className="block" aria-label={`${title} — view details`}>
        <span className="relative block aspect-[3/4] overflow-hidden border border-ink/10 bg-chalk">
          {image ? (
            <Image
              src={image}
              alt={getProductImageAlt(product, image)}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className={`object-contain p-5 transition-transform duration-500 ${hovered ? "scale-[1.04]" : ""}`}
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[10px] uppercase tracking-[0.14em] text-muted">Photo coming soon</span>
          )}
          {soldOut && (
            <span className="absolute left-3 top-3 border border-ink bg-ink px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-chalk">
              Sold out
            </span>
          )}
        </span>
      </Link>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link href={`/tees/${product.slug}/`} className="block">
            <h3 className="truncate text-[13px] font-semibold uppercase tracking-[-0.01em] hover:underline sm:text-sm">{title}</h3>
          </Link>
          <p className="mt-1.5 flex items-baseline gap-2 text-sm font-semibold tabular-nums">
            {product.price != null ? formatINR(product.price) : "Price to confirm"}
            {product.compareAtPrice != null && product.compareAtPrice > (product.price ?? 0) && (
              <span className="text-[12px] font-normal text-muted line-through">{formatINR(product.compareAtPrice)}</span>
            )}
          </p>
          <div className="mt-2 flex items-center gap-1.5" aria-label={`${product.availableColors.length} colour option${product.availableColors.length === 1 ? "" : "s"}`}>
            {product.availableColors.slice(0, 4).map((option) => (
              <span
                key={option.name}
                title={option.name}
                className="h-3 w-3 rounded-full border border-ink/25"
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </div>
        </div>
        <button
          type="button"
          onClick={quickAdd}
          disabled={soldOut}
          className="shrink-0 rounded-full border border-ink px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-ink hover:text-chalk disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-ink"
          aria-label={soldOut ? `${title} is sold out` : `Quick add ${title} to bag`}
        >
          {soldOut ? "Sold out" : added ? "Added ✓" : "Quick add"}
        </button>
      </div>
    </article>
  );
}
