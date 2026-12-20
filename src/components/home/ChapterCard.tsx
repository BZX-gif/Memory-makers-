"use client";

import Image from "next/image";
import dynamic from "next/dynamic";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { TeeIllustration } from "./TeeIllustration";
import { getSizeOptions } from "@/lib/products";
import { formatINR, getDisplayTitle } from "@/lib/utils";
import type { Product } from "@/types";

const ChapterGarment3D = dynamic(() => import("./ChapterGarment3D"), { ssr: false, loading: () => null });

type Chapter = { number: string; title: string; description: string; fill: string; bg: string; category: Product["category"] };

export function ChapterCard({ chapter, product }: { chapter: Chapter; product: Product }) {
  const [hovered, setHovered] = useState(false);
  const [open, setOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [size, setSize] = useState(getSizeOptions(product)[0] ?? "M");
  const [color, setColor] = useState(product.availableColors[0]);
  const [imageIndex, setImageIndex] = useState(0);
  const [added, setAdded] = useState(false);
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  const dragged = useRef(false);
  const drag = useRef({ active: false, x: 0, y: 0 });
  const rotation = useRef({ x: 0, y: 0 });
  const modalCloseRef = useRef<HTMLButtonElement>(null);
  const guideCloseRef = useRef<HTMLButtonElement>(null);
  const { addItem, openDrawer } = useCart();
  const sizes = getSizeOptions(product);
  const transitionId = `chapter-${chapter.number.replaceAll(" ", "-")}`;

  useEffect(() => { setPortal(document.body); }, []);

  useEffect(() => {
    if (!open && !guideOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    (guideOpen ? guideCloseRef : modalCloseRef).current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); setGuideOpen(false); return; }
      if (event.key !== "Tab") return;
      const dialog = guideOpen ? document.querySelector<HTMLElement>(".size-guide-drawer") : document.querySelector<HTMLElement>(".chapter-modal");
      const focusable = dialog?.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])');
      if (!focusable?.length) return;
      const first = focusable[0]; const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKeyDown); };
  }, [open, guideOpen]);

  useEffect(() => { setColor(product.availableColors[0]); setSize(getSizeOptions(product)[0] ?? "M"); setImageIndex(0); }, [product]);

  const dragStart = (event: ReactPointerEvent<HTMLElement>) => {
    event.preventDefault();
    drag.current = { active: true, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const dragMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!drag.current.active) return;
    const dx = event.clientX - drag.current.x; const dy = event.clientY - drag.current.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) dragged.current = true;
    rotation.current.y += dx * .012; rotation.current.x = Math.max(-.8, Math.min(.8, rotation.current.x + dy * .012));
    drag.current.x = event.clientX; drag.current.y = event.clientY;
  };
  const dragEnd = () => { drag.current.active = false; window.setTimeout(() => { dragged.current = false; }, 120); };
  const choose = () => { if (dragged.current) { dragged.current = false; return; } setOpen(true); };
  const addToBag = () => {
    if (!color) return;
    const success = addItem(product, size, color);
    setAdded(success);
    if (success) { openDrawer(); setOpen(false); }
  };

  return <>
    <motion.button type="button" layoutId={transitionId} className="chapter-card" data-mm-sound="tap" style={{ backgroundColor: chapter.bg, color: "#14110F" }} onClick={choose} onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)} aria-label={`${chapter.title}: ${chapter.description}. Open ${getDisplayTitle(product.name)}`}>
      <span className="chapter-number">{chapter.number}</span>
      <span className="chapter-visual" aria-hidden="true" onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}>
        <TeeIllustration fill={chapter.fill} className="chapter-tee chapter-tee-fallback" />
        {hovered && <ChapterGarment3D color={color?.hex ?? chapter.fill} rotation={rotation} dragging={drag} className="chapter-tee-3d" />}
      </span>
      <span className="chapter-copy"><span className="chapter-title">{chapter.title}</span><span className="chapter-description">{chapter.description}</span><span className="chapter-price-placeholder">[YOUR PRICE]</span><span className="chapter-open-hint">VIEW A PIECE ↗</span></span>
    </motion.button>

    {portal && createPortal(<>
    <AnimatePresence>
      {open && <motion.div className="chapter-modal-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
        <motion.section className="chapter-modal" layoutId={transitionId} role="dialog" aria-modal="true" aria-labelledby="chapter-product-title" initial={{ opacity: .7 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 190, damping: 24 }}>
          <button ref={modalCloseRef} className="chapter-modal-close" type="button" aria-label="Close product details" onClick={() => setOpen(false)}>×</button>
          <div className="chapter-product-image" onPointerDown={dragStart} onPointerMove={dragMove} onPointerUp={dragEnd} onPointerCancel={dragEnd}><Image src={product.images[imageIndex] ?? product.images[0]} alt={getDisplayTitle(product.name)} fill sizes="(max-width: 760px) 100vw, 50vw" priority className="object-contain" /><ChapterGarment3D color={color?.hex ?? chapter.fill} rotation={rotation} dragging={drag} className="chapter-product-tee-3d" />
            {product.images.length > 1 && <div className="chapter-gallery-thumbs">{product.images.map((image, index) => <button type="button" key={image} onClick={() => setImageIndex(index)} aria-label={`Show product image ${index + 1}`} aria-pressed={imageIndex === index}><Image src={image} alt="" fill sizes="56px" className="object-contain" /></button>)}</div>}
          </div>
          <div className="chapter-product-info"><p className="chapter-number">{chapter.number} · {product.category}</p><h2 id="chapter-product-title">{getDisplayTitle(product.name)}</h2><p className="chapter-product-price">{product.price == null ? "Price to be confirmed" : formatINR(product.price)}</p><p className="chapter-product-description">{product.description}</p>
            <div className="chapter-option-heading"><span>Size</span><button type="button" onClick={() => setGuideOpen(true)}>Size guide +</button></div>
            <div className="chapter-size-options" role="group" aria-label="Choose a size">{sizes.map((option) => <button type="button" key={option} onClick={() => setSize(option)} aria-pressed={size === option}>{option}</button>)}</div>
            {product.availableSizes.length === 0 && <p className="chapter-size-note">Size is a request; we will confirm fit with you.</p>}
            <div className="chapter-option-heading"><span>Color · {color?.name}</span></div>
            <div className="chapter-color-options" role="group" aria-label="Choose a pictured color">{product.availableColors.map((option) => <button type="button" key={option.name} style={{ backgroundColor: option.hex }} aria-label={option.name} aria-pressed={color?.name === option.name} onClick={() => { setColor(option); setImageIndex(Math.max(0, product.images.indexOf(option.image ?? ""))); }} />)}</div>
            <button className="chapter-add-button" data-mm-sound="success" type="button" onClick={addToBag}>{added ? "Added · open bag" : "Add to bag"}</button>
            <p className="chapter-tag-explainer"><b>Your Memory Tag</b><br />A stitched label made to keep the dates, places and people that travel with this piece.</p>
          </div>
        </motion.section>
      </motion.div>}
    </AnimatePresence>
    <AnimatePresence>{guideOpen && <motion.div className="size-guide-backdrop" role="presentation" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setGuideOpen(false); }}><motion.aside className="size-guide-drawer" role="dialog" aria-modal="true" aria-labelledby="size-guide-heading" initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}><button ref={guideCloseRef} className="chapter-modal-close" type="button" onClick={() => setGuideOpen(false)} aria-label="Close size guide">×</button><p className="chapter-number">A QUICK GUIDE</p><h2 id="size-guide-heading">Find your fit</h2><p>These size labels are requests only. The team confirms garment measurements and availability with you before your order is accepted.</p><Link href="/size-guide" onClick={() => setGuideOpen(false)}>Read the full size guide ↗</Link></motion.aside></motion.div>}</AnimatePresence>
    </>, portal)}
  </>;
}
