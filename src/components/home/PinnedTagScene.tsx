"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const Tag3DScene = dynamic(() => import("./Tag3DScene"), { ssr: false, loading: () => <div className="tag-scene-loading" aria-hidden="true" /> });

export function PinnedTagScene() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef({ current: 0 });
  const [sceneReady, setSceneReady] = useState(false);
  const [sceneActive, setSceneActive] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const mobile = window.matchMedia("(max-width: 760px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let disposed = false;
    let trigger: { kill: () => void } | undefined;
    let observer: IntersectionObserver | undefined;

    if (!mobile && !reduced) {
      observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) setSceneReady(true);
        setSceneActive(entry.isIntersecting);
      }, { rootMargin: "400px 0px" });
      observer.observe(section);
    }

    if (reduced) {
      setActiveBeat(3);
      return () => observer?.disconnect();
    }

    const setup = async () => {
      const [gsapModule, triggerModule] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (disposed) return;
      const gsap = gsapModule.gsap;
      const ScrollTrigger = triggerModule.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      let lastBeat = -1;
      trigger = ScrollTrigger.create({
        trigger: section,
        start: mobile ? "top top" : "top top",
        end: mobile ? "+=220%" : "+=260%",
        pin: !mobile,
        pinSpacing: true,
        scrub: mobile ? 0.25 : 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const progress = self.progress;
          progressRef.current.current = progress;
          section.style.setProperty("--journey-progress", `${progress}`);
          const phone = section.querySelector<HTMLElement>(".journey-phone");
          if (phone) { const reveal = Math.max(0, Math.min(1, (progress - .72) / .22)); phone.style.opacity = `${reveal}`; phone.style.transform = `translateY(${(1 - reveal) * 28}px) scale(${.94 + reveal * .06})`; }
          const fallbackTee = section.querySelector<HTMLElement>(".journey-2d-fallback");
          if (fallbackTee && mobile) fallbackTee.style.transform = `translateY(${-progress * 70}px) scale(${1 + progress * .22})`;
          const beat = Math.min(2, Math.floor(progress * 3));
          if (beat !== lastBeat) { lastBeat = beat; setActiveBeat(beat); }
        },
      });
      ScrollTrigger.refresh();
    };
    void setup();
    return () => { disposed = true; trigger?.kill(); observer?.disconnect(); };
  }, []);

  const beats = ["Every piece has a label.", "Every label has a story.", "Every story gets passed on."];
  return <section ref={sectionRef} className={`tag-journey${sceneReady ? " scene-ready" : ""}`} aria-label="A Memory Tag story, up close">
    <div className="tag-journey-sticky">
      <div className="journey-kicker">THE MEMORY TAG · UP CLOSE</div>
      <div className="journey-beats" aria-live="polite">{beats.map((beat, index) => <p key={beat} className={index === activeBeat ? "is-active" : ""}>{beat}</p>)}</div>
      <div className="journey-stage">
        {sceneReady && sceneActive && <Tag3DScene progress={progressRef} />}
        <div className="journey-2d-fallback" aria-hidden="true"><svg viewBox="0 0 400 400"><path d="M130 40 60 80 20 160 80 185 100 150 100 360 300 360 300 150 320 185 380 160 340 80 270 40Q200 95 130 40Z" fill="#FF5A36" stroke="#14110F" strokeWidth="4" strokeLinejoin="round"/><path d="M244 168h40v54h-40z" fill="#F3EBDD" stroke="#14110F" strokeWidth="2"/></svg></div>
        <div className="journey-phone" aria-hidden="true"><span>NO. 0001</span><b>the green jacket</b><i>1998 · Dad wore it to my first day.</i></div>
      </div>
      <span className="journey-progress" aria-hidden="true" />
      <span className="journey-cue" aria-hidden="true">SCROLL TO FOLLOW THE THREAD ↓</span>
    </div>
  </section>;
}
