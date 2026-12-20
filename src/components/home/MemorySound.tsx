"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const STORAGE_KEY = "memory-makers:sound-enabled:v1";
type EffectName = "tap" | "success" | "memory";

function playEffect(context: AudioContext, name: EffectName) {
  const now = context.currentTime;
  const notes = name === "success" ? [523.25, 659.25] : name === "memory" ? [392, 523.25, 783.99] : [440];
  const spacing = name === "tap" ? 0 : 0.075;
  notes.forEach((frequency, index) => {
    const start = now + spacing * index;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = name === "tap" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(name === "tap" ? 0.035 : 0.026, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + (name === "tap" ? 0.065 : 0.16));
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + (name === "tap" ? 0.07 : 0.17));
    oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
  });
}

export function MemorySound() {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const contextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY) === "true";
      enabledRef.current = saved;
      setEnabled(saved);
    } catch {
      // Sound stays opt-in for this visit when local storage is unavailable.
    }

    const onClick = (event: MouseEvent) => {
      if (!enabledRef.current) return;
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-mm-sound]") : null;
      const name = target?.dataset.mmSound;
      if (name !== "tap" && name !== "success" && name !== "memory") return;
      try {
        const ContextConstructor = window.AudioContext;
        if (!ContextConstructor) return;
        const context = contextRef.current ?? new ContextConstructor();
        contextRef.current = context;
        void context.resume().then(() => playEffect(context, name));
      } catch {
        // Audio is a progressive enhancement; UI actions never depend on it.
      }
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      const context = contextRef.current;
      if (context && context.state !== "closed") void context.close();
      contextRef.current = null;
    };
  }, []);

  const toggle = () => {
    const next = !enabledRef.current;
    enabledRef.current = next;
    setEnabled(next);
    try { window.localStorage.setItem(STORAGE_KEY, String(next)); } catch { /* Setting remains active for this page view. */ }
  };

  return <button className="memory-sound-toggle" type="button" onClick={toggle} aria-pressed={enabled} aria-label={`Sound ${enabled ? "on" : "off"}`} title={`Sound ${enabled ? "on" : "off"}`}>
    {enabled ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
    <span>Sound {enabled ? "on" : "off"}</span>
  </button>;
}
