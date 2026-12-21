"use client";

import Image from "next/image";
import { useState } from "react";
import { TeeIllustration } from "@/components/home/TeeIllustration";
import { getProductImageAlt } from "@/lib/products";
import type { Product, ProductColor } from "@/types";

interface TeeGalleryProps {
  product: Product;
  /** null = no photo exists for the selected colour; the drawn tee is shown. */
  imageIndex: number | null;
  color: ProductColor;
  onSelectImage: (index: number | null) => void;
}

/**
 * Image gallery with a hover lens on desktop and tap-to-zoom on touch.
 * When a colour has no photograph, the drawn SVG tee is rendered live in the
 * selected colour instead — never a wrong-coloured photo.
 */
export function TeeGallery({ product, imageIndex, color, onSelectImage }: TeeGalleryProps) {
  const [zoomed, setZoomed] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 42 });
  const image = imageIndex != null ? product.images[imageIndex] : undefined;

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!zoomed || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    setOrigin({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  };

  const toggleZoom = () => setZoomed((current) => !current);

  return (
    <div>
      <div
        className="group/gallery relative aspect-[4/5] overflow-hidden border border-ink/10 bg-[#e8e4db]"
        onPointerMove={onPointerMove}
        onPointerLeave={() => setZoomed(false)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setZoomed(false);
          if (event.key === "Enter" || event.key === " ") {
            if (image) {
              event.preventDefault();
              toggleZoom();
            }
          }
        }}
        tabIndex={0}
        role="group"
        aria-label={image ? `Photograph of ${getProductImageAlt(product, image)}. Press Enter to zoom.` : `Drawn preview of the tee in ${color.name}.`}
      >
        {image ? (
          <button
            type="button"
            onClick={toggleZoom}
            className="absolute inset-0 h-full w-full cursor-zoom-in"
            aria-label={zoomed ? "Zoom out" : "Zoom in"}
            aria-pressed={zoomed}
          >
            <Image
              src={image}
              alt={getProductImageAlt(product, image)}
              fill
              sizes="(max-width: 1024px) 100vw, 58vw"
              className={`object-contain p-6 transition-transform duration-300 ${
                zoomed ? "scale-[1.9] cursor-zoom-out" : "group-hover/gallery:scale-[1.03]"
              }`}
              style={zoomed ? { transformOrigin: `${origin.x}% ${origin.y}%` } : undefined}
              priority
            />
          </button>
        ) : (
          <div className="absolute inset-0 grid place-items-center p-8">
            <TeeIllustration fill={color.hex} className="h-full max-h-[70%] w-auto" />
            <p className="absolute bottom-5 left-0 right-0 text-center text-[10px] uppercase tracking-[0.14em] text-muted">
              Drawn preview · {color.name} — photo coming soon
            </p>
          </div>
        )}

        {zoomed && image && (
          <span className="pointer-events-none absolute bottom-4 right-4 border border-ink/20 bg-chalk/90 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em]">
            Move to pan · tap to exit
          </span>
        )}
      </div>

      {product.images.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Product images">
          {product.images.map((thumb, index) => (
            <button
              key={thumb}
              type="button"
              onClick={() => {
                setZoomed(false);
                onSelectImage(index);
              }}
              aria-label={`Show product image ${index + 1}`}
              aria-pressed={imageIndex === index}
              className={`relative h-20 w-16 overflow-hidden border bg-chalk ${imageIndex === index ? "border-ink outline outline-1 outline-offset-2 outline-[#ff5a36]" : "border-ink/20"}`}
            >
              <Image src={thumb} alt="" fill sizes="64px" className="object-contain p-1.5" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
