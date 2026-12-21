"use client";

import { useEffect, useRef, useState } from "react";
import type Lenis from "lenis";

export function MotionFoundation() {
  const [count, setCount] = useState<string | null>(null);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      try {
        const seen = window.sessionStorage.getItem("mm-film-intro-v1");
        if (!seen) {
          window.sessionStorage.setItem("mm-film-intro-v1", "1");
          setCount("3");
          const t1 = window.setTimeout(() => setCount("2"), 390);
          const t2 = window.setTimeout(() => setCount("1"), 780);
          const t3 = window.setTimeout(() => setCount("developing"), 1170);
          const t4 = window.setTimeout(() => setCount(null), 1570);
          return () => [t1, t2, t3, t4].forEach(window.clearTimeout);
        }
      } catch {
        // Storage can be disabled; skip the one-time intro rather than replay it.
      }
    }
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const touch = window.matchMedia("(hover: none), (pointer: coarse)").matches;
    const root = document.querySelector<HTMLElement>(".memory-home");
    if (!root) return;

    let disposed = false;
    let lenis: Lenis | undefined;
    let gsap: typeof import("gsap").gsap | undefined;
    let ticker: ((time: number) => void) | undefined;
    let triggers: Array<{ kill: () => void }> = [];
    let originalHeadline: Array<{ element: HTMLElement; content: string }> = [];
    let pointerCleanup: (() => void) | undefined;
    let magnetsCleanup: (() => void) | undefined;

    const initialize = async () => {
      if (!reduceMotion) {
        const [{ default: Lenis }, gsapModule, triggerModule] = await Promise.all([
          import("lenis"),
          import("gsap"),
          import("gsap/ScrollTrigger"),
        ]);
        if (disposed) return;
        const animation = gsapModule.gsap;
        gsap = animation;
        const ScrollTrigger = triggerModule.ScrollTrigger;
        animation.registerPlugin(ScrollTrigger);
        lenis = new Lenis({ autoRaf: false, smoothWheel: true, syncTouch: false });
        lenis.on("scroll", () => ScrollTrigger.update());
        ticker = (time) => lenis?.raf(time * 1000);
        animation.ticker.add(ticker);
        animation.ticker.lagSmoothing(0);

        const headline = root.querySelector<HTMLElement>(".memory-hero h1");
        if (headline) {
          headline.setAttribute("aria-label", "Memory Makers");
          const letters = Array.from(headline.querySelectorAll<HTMLElement>("span,b"));
          originalHeadline = letters.map((element) => ({ element, content: element.textContent ?? "" }));
          letters.forEach((element) => {
            element.setAttribute("aria-hidden", "true");
            element.innerHTML = [...(element.textContent ?? "")].map((character) => character === " " ? "<span class=\"headline-letter headline-space\">&nbsp;</span>" : `<span class=\"headline-letter\">${character}</span>`).join("");
          });
          const letterSpans = headline.querySelectorAll(".headline-letter");
          animation.fromTo(letterSpans, { yPercent: 110, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.72, stagger: 0.04, ease: "power4.out", delay: 1.5, clearProps: "transform" });
        }

        const headings = root.querySelectorAll<HTMLElement>(".film-section h2, .collections-head h2, .tag-copy h2, .closing-cta h2");
        headings.forEach((heading) => {
          const tween = animation.fromTo(heading, { y: 28, autoAlpha: 0 }, {
            y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out",
            scrollTrigger: { trigger: heading, start: "top 88%", once: true },
          });
          triggers.push(tween.scrollTrigger as unknown as { kill: () => void });
        });
      } else {
        root.classList.add("motion-reduced");
      }

      if (!touch) {
        const hero = root.querySelector<HTMLElement>(".memory-hero");
        const shirt = root.querySelector<HTMLElement>(".hero-shirt");
        const cards = Array.from(root.querySelectorAll<HTMLElement>(".memory-polaroid"));
        const onMove = (event: PointerEvent) => {
          if (!hero || !shirt) return;
          const bounds = hero.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - .5;
          const y = (event.clientY - bounds.top) / bounds.height - .5;
          if (Math.abs(x) <= .5 && Math.abs(y) <= .5) {
            shirt.style.setProperty("--tilt-x", `${x * 24}deg`);
            shirt.style.setProperty("--tilt-y", `${-y * 24}deg`);
            cards.forEach((card, index) => {
              const depth = index === 0 ? -18 : 28;
              card.style.setProperty("--parallax-x", `${x * depth}px`);
              card.style.setProperty("--parallax-y", `${y * depth}px`);
            });
          }
        };
        const resetHero = () => {
          shirt?.style.setProperty("--tilt-x", "0deg"); shirt?.style.setProperty("--tilt-y", "0deg");
          cards.forEach((card) => { card.style.setProperty("--parallax-x", "0px"); card.style.setProperty("--parallax-y", "0px"); });
        };
        window.addEventListener("pointermove", onMove, { passive: true });
        hero?.addEventListener("pointerleave", resetHero);
        pointerCleanup = () => { window.removeEventListener("pointermove", onMove); hero?.removeEventListener("pointerleave", resetHero); };

        const magnets = Array.from(root.querySelectorAll<HTMLElement>(".pill-button"));
        const handlers = magnets.map((button) => {
          const move = (event: PointerEvent) => {
            const bounds = button.getBoundingClientRect();
            const dx = event.clientX - (bounds.left + bounds.width / 2);
            const dy = event.clientY - (bounds.top + bounds.height / 2);
            const distance = Math.hypot(dx, dy);
            if (distance <= 80) button.style.translate = `${dx * 0.22}px ${dy * 0.22}px`;
            else button.style.translate = "0px 0px";
          };
          const leave = () => { button.style.translate = "0px 0px"; };
          button.addEventListener("pointermove", move);
          button.addEventListener("pointerleave", leave);
          return () => { button.removeEventListener("pointermove", move); button.removeEventListener("pointerleave", leave); };
        });

        magnetsCleanup = () => handlers.forEach((clean) => clean());
      }
    };

    void initialize();
    return () => {
      disposed = true;
      if (ticker && gsap) gsap.ticker.remove(ticker);
      lenis?.destroy();
      triggers.forEach((trigger) => trigger?.kill());
      originalHeadline.forEach(({ element, content }) => { element.textContent = content; element.removeAttribute("aria-hidden"); });
      pointerCleanup?.();
      magnetsCleanup?.();
    };
  }, []);

  return <>
    <div className="memory-grain" aria-hidden="true" />
    {count && <div className={`film-loader${count === "developing" ? " is-developing" : ""}`} role="status" aria-live="polite" aria-label={count === "developing" ? "Developing your memory" : `Memory Makers opens in ${count}`}><div className="loader-frame"><span>{count === "developing" ? "MM / 001" : count}</span><i>MEMORY MAKERS · FRAME ONE</i></div></div>}
  </>;
}
