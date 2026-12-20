"use client";

import { motion, useScroll } from "framer-motion";

/** Shared, low-cost motion cue: a single scaleX transform tied to document scroll. */
export function ScrollSignal() {
  const { scrollYProgress } = useScroll();

  return (
    <>
      <motion.div className="site-progress" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <div className="site-coordinate" aria-hidden="true">
        <span>MM / 001</span><i>STORIES IN MOTION</i>
      </div>
    </>
  );
}
