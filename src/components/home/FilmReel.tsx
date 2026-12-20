"use client";

import Image from "next/image";
import Link from "next/link";
import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";

export interface FilmSlide {
  src: string;
  label: string;
}

export function FilmReel({ slides }: { slides: FilmSlide[] }) {
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motionPreference.matches) setPlaying(false);
    const syncMotion = (event: MediaQueryListEvent) => setPlaying(!event.matches);
    motionPreference.addEventListener("change", syncMotion);
    return () => motionPreference.removeEventListener("change", syncMotion);
  }, []);

  return (
    <div className="mm-film mm-film-canvas" data-paused={!playing} role="region" aria-label={`A moving campaign film featuring ${slides.map((slide) => slide.label).join(", ")}`}>
      <div className="mm-film-frame" aria-hidden="true">
        {slides.map((slide, index) => (
          <Image
            key={`${slide.src}-${index}`}
            src={slide.src}
            alt=""
            fill
            priority={index === 0}
            loading="eager"
            sizes="(max-width: 800px) 100vw, 48vw"
            className={`mm-film-still mm-film-still-${index + 1}`}
          />
        ))}
      </div>
      <span className="mm-image-index">MM FILM / VOL. 001 <i>THE IMAGINATION STUDIES</i></span>
      <span className="mm-film-caption">CONCRETE / LIGHT / IMAGINATION</span>
      <span className="mm-film-progress" aria-hidden="true"><i /><i /><i /></span>
      <Link className="mm-image-link" href="/shop">DISCOVER THE PIECES <span aria-hidden="true">↗</span></Link>
      <button
        className="mm-film-control"
        type="button"
        onClick={() => setPlaying((current) => !current)}
        aria-label={playing ? "Pause campaign film" : "Play campaign film"}
        aria-pressed={playing}
      >
        {playing ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
        <span>{playing ? "PAUSE" : "PLAY"}</span>
      </button>
    </div>
  );
}
