"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export const CONSENT_STORAGE_KEY = "memory-makers:cookie-consent:v1";
export const CONSENT_EVENT = "mm-cookie-consent";

/**
 * Brand-styled cookie banner. Nothing loads until the visitor accepts;
 * declining stores the choice and blocks analytics for good.
 */
export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const choice = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!choice) setVisible(true);
    } catch {
      // Storage disabled: stay quiet rather than nagging every visit.
    }
  }, []);

  const decide = (choice: "accepted" | "declined") => {
    try {
      window.localStorage.setItem(CONSENT_STORAGE_KEY, choice);
    } catch {
      // The in-page decision still applies for this visit.
    }
    window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: choice }));
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[90] border-t border-[#F3EBDD33] bg-[#14110F]/97 px-5 py-4 backdrop-blur-sm sm:px-8"
      role="region"
      aria-label="Cookie consent"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[12px] leading-relaxed" style={{ color: "#F3EBDD" }}>
          We use optional cookies for analytics (GA4, Meta Pixel) to understand what people love. Your bag always
          stays on this device. <Link href="/privacy/" className="underline underline-offset-4" style={{ color: "#D9F24A" }}>Privacy note</Link>
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={() => decide("declined")}
            className="min-h-11 px-4 text-[11px] font-semibold uppercase tracking-[0.12em] underline underline-offset-4"
            style={{ color: "#B8AE9E" }}
          >
            Decline
          </button>
          <button
            type="button"
            onClick={() => decide("accepted")}
            className="min-h-11 rounded-full px-7 text-[11px] font-semibold uppercase tracking-[0.12em]"
            style={{ backgroundColor: "#FF5A36", color: "#14110F" }}
          >
            Accept cookies
          </button>
        </div>
      </div>
    </div>
  );
}
