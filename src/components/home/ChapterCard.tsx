"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { TeeIllustration } from "./TeeIllustration";
import { getSizeOptions, getSoldOutSizes, isFullySoldOut } from "@/lib/products";
import { formatINR, getDisplayTitle } from "@/lib/utils";
import type { Product } from "@/types";

type Chapter = { number: string; title: string; description: string; fill: string; bg: string; rotate: string; category: Product["category"]; image?: string };

/**
 * Shop card on the homepage: the approved chapter-card shell (dashed stitched
 * border, floating visual, float animation) now presenting a real tee with its
 * studio photograph — name, price, Quick add pill and a link through to
 * /tees/[slug]. The drawn SVG tee remains as a fallback when no image is set.
 */
export function ChapterCard({ chapter, product }: { chapter: Chapter; product: Product }) {
  const { addItem, openDrawer } = useCart();
  const [added, setAdded] = useState(false);

  const soldOut = isFullySoldOut(product);
  const title = getDisplayTitle(product.name);
  const color = product.availableColors[0];
  const teeFill = color?.hex ?? chapter.fill;
  const description = product.description.length > 96 ? `${product.description.slice(0, 93).trimEnd()}…` : product.description;

  const quickAdd = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (soldOut || !color) return;
    const size = getSizeOptions(product).find((option) => !getSoldOutSizes(product).includes(option));
    if (!size) return;
    const success = addItem(product, size, color);
    if (success) {
      setAdded(true);
      openDrawer();
      window.setTimeout(() => setAdded(false), 2500);
    }
  };

  return (
    <motion.article
      className="chapter-card"
      style={{ backgroundColor: chapter.bg, color: "#14110F" }}
      initial={false}
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
    >
      <span className="chapter-number">{chapter.number}</span>
      <Link
        href={`/tees/${product.slug}/`}
        className="chapter-visual"
        aria-label={`${title} — view product page`}
        data-cursor-photo
        tabIndex={-1}
      >
        {chapter.image ? (
          <Image
            src={chapter.image}
            alt={`${title} — studio photograph of the featured tee`}
            width={800}
            height={1000}
            sizes="(max-width: 620px) 78vw, (max-width: 1100px) 40vw, 340px"
            className="chapter-photo"
          />
        ) : (
          <TeeIllustration fill={teeFill} className="chapter-tee chapter-tee-fallback" />
        )}
      </Link>
      <span className="chapter-copy">
        <Link href={`/tees/${product.slug}/`} className="chapter-title-link">
          <span className="chapter-title">{title}</span>
        </Link>
        <span className="chapter-description">{description}</span>
        <span className="chapter-price">
          {product.price != null ? formatINR(product.price) : "Price to confirm"}
          {product.compareAtPrice != null && product.compareAtPrice > (product.price ?? 0) && (
            <s className="chapter-compare-at">{formatINR(product.compareAtPrice)}</s>
          )}
        </span>
        <span className="chapter-actions">
          <button
            type="button"
            className="chapter-quick-add"
            data-mm-sound="success"
            onClick={quickAdd}
            disabled={soldOut}
            aria-label={soldOut ? `${title} is sold out` : `Quick add ${title} to bag`}
          >
            {soldOut ? "Sold out" : added ? "Added ✓" : "Quick add"}
          </button>
          <Link href={`/tees/${product.slug}/`} className="chapter-open-hint">
            VIEW A PIECE ↗
          </Link>
        </span>
      </span>
    </motion.article>
  );
}
