"use client";

import { useEffect, useRef } from "react";

const SHUTTER = (
  <svg viewBox="0 0 32 32" aria-hidden="true">
    <path d="M8 5.5h16a2.5 2.5 0 0 1 2.5 2.5v16a2.5 2.5 0 0 1-2.5 2.5H8A2.5 2.5 0 0 1 5.5 24V8A2.5 2.5 0 0 1 8 5.5Z" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <circle cx="16" cy="16" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.7" />
    <path d="m16 9.5 3.1 5.2M21.6 19.3l-6.1-.2M12.3 21.6l1.8-5.8M9.8 13l5.7 1.7M19.9 10.6l-1.7 5.8" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

/**
 * Desktop custom cursor, site-wide (every route, mounted once in the layout).
 *
 * - Desktop pointers only: touch/coarse devices keep the native cursor.
 * - Honours prefers-reduced-motion: the custom cursor never activates and
 *   the native cursor stays untouched.
 * - The native cursor is hidden via `html[data-cursor-enabled]` ONLY while
 *   this component is live, and the dot follows the pointer everywhere —
 *   header, footer, dialogs — not just inside one page wrapper.
 */
export function SiteCursor() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const element = cursorRef.current;
    if (reduceMotion || touch || !element) return;

    const onMove = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const photo = Boolean(target?.closest('[data-cursor-photo], .memory-polaroid'));
      const link = Boolean(target?.closest("a, button, [role='button'], summary"));
      element.dataset.active = "true";
      element.dataset.mode = photo ? "photo" : link ? "link" : "normal";
      element.style.left = `${event.clientX}px`;
      element.style.top = `${event.clientY}px`;
    };

    // Hide only when the pointer leaves the whole document — never when it
    // merely crosses into the header, footer or a portal.
    const onLeave = () => {
      element.dataset.active = "false";
    };

    document.documentElement.dataset.cursorEnabled = "true";
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      delete document.documentElement.dataset.cursorEnabled;
      element.dataset.active = "false";
    };
  }, []);

  return (
    <div ref={cursorRef} className="memory-cursor" data-mode="normal" aria-hidden="true">
      <span className="cursor-dot" />
      <span className="cursor-ring" />
      {SHUTTER}
    </div>
  );
}
