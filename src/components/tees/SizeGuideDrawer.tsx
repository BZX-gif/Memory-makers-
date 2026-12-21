"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

const SIZE_ROWS = ["S", "M", "L", "XL", "XXL"];

/**
 * Slide-in size guide with the measurement table.
 * The table ships with the client's [YOUR SIZE CHART] placeholder until the
 * verified garment measurements are supplied.
 */
export function SizeGuideDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key !== "Tab") return;
      const drawer = document.querySelector<HTMLElement>(".size-guide-drawer");
      if (!drawer) return;
      const focusable = drawer.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="size-guide-backdrop"
          role="presentation"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.aside
            className="size-guide-drawer"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            initial={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            animate={reduceMotion ? { opacity: 1 } : { x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { x: "100%" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="size-guide-close"
              aria-label="Close size guide"
            >
              ×
            </button>
            <p className="chapter-number">A QUICK GUIDE</p>
            <h2 id="size-guide-title">Find your fit</h2>
            <p>
              Measure a tee you already love, laid flat, and match it against the table. When in doubt, size up — every
              style is cut for an easy everyday fit.
            </p>

            <table className="size-guide-table">
              <caption className="sr-only">Garment measurements by size</caption>
              <thead>
                <tr>
                  <th scope="col">Size</th>
                  <th scope="col">Chest</th>
                  <th scope="col">Length</th>
                  <th scope="col">Sleeve</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_ROWS.map((size) => (
                  <tr key={size}>
                    <th scope="row">{size}</th>
                    <td>—</td>
                    <td>—</td>
                    <td>—</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="size-guide-note">[YOUR SIZE CHART] — verified chest, length and sleeve measurements go here.</p>

            <p className="mt-5">
              Need a hand? The{" "}
              <a href="/size-guide/" className="underline underline-offset-4">
                full size guide
              </a>{" "}
              shows exactly how to measure yourself.
            </p>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
