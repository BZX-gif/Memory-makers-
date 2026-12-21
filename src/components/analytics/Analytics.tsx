"use client";

import { useEffect } from "react";
import { CONSENT_EVENT, CONSENT_STORAGE_KEY } from "./CookieConsent";

const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID ?? "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
  }
}

function loadGoogleAnalytics(id: string) {
  if (document.getElementById(`ga4-${id}`)) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  window.gtag("js", new Date());
  window.gtag("config", id, { anonymize_ip: true, send_page_view: true });
  const script = document.createElement("script");
  script.id = `ga4-${id}`;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
}

function loadMetaPixel(id: string) {
  if (window.fbq) return;
  type Fbq = ((...args: unknown[]) => void) & { queue?: unknown[][] };
  const shim: Fbq = (...args: unknown[]) => {
    shim.queue = shim.queue ?? [];
    shim.queue.push(args);
  };
  shim.queue = [];
  window.fbq = shim as unknown as typeof window.fbq;
  shim("init", id);
  shim("track", "PageView");
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

/**
 * Env-driven analytics plug-points (GA4 + Meta Pixel).
 * Scripts load only after the visitor accepts cookies, and only when the
 * matching NEXT_PUBLIC_* id is configured.
 */
export function Analytics() {
  useEffect(() => {
    if (!GA4_ID && !META_PIXEL_ID) return;

    const apply = () => {
      let choice: string | null = null;
      try {
        choice = window.localStorage.getItem(CONSENT_STORAGE_KEY);
      } catch {
        return;
      }
      if (choice !== "accepted") return;
      if (GA4_ID) loadGoogleAnalytics(GA4_ID);
      if (META_PIXEL_ID) loadMetaPixel(META_PIXEL_ID);
    };

    apply();
    window.addEventListener(CONSENT_EVENT, apply);
    return () => window.removeEventListener(CONSENT_EVENT, apply);
  }, []);

  return null;
}
