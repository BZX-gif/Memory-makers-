import type { Metadata, Viewport } from "next";
import "@fontsource-variable/archivo/standard.css";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./globals.css";
import "./cinematic.css";
import "./memory-home.css";
import { CartProvider } from "@/context/CartContext";
import { Header } from "@/components/layout/Header";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { AddToCartNotice } from "@/components/cart/AddToCartNotice";
import { Footer } from "@/components/layout/Footer";
import { BackToTop } from "@/components/ui/BackToTop";
import { ScrollSignal } from "@/components/layout/ScrollSignal";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import { SiteCursor } from "@/components/ui/SiteCursor";
import { JsonLd } from "@/components/seo/JsonLd";
import { Analytics } from "@/components/analytics/Analytics";
import { CookieConsent } from "@/components/analytics/CookieConsent";
import { organizationSchema, pageMetadata, webSiteSchema } from "@/lib/seo";
import { siteUrl, storeConfig } from "@/config/store";

export const metadata: Metadata = {
  ...pageMetadata({
    path: "/",
    description: "Memory Makers creates clothing made to hold a lifetime of stories. Every piece has a stitched Memory Tag to keep the moments, people and places that matter.",
    keywords: [
      "Memory Makers",
      "personalised photo frames India",
      "anime graphic t-shirts India",
      "graphic tees online India",
      "anime streetwear India",
      "graphic polo shirts",
      "stand collar t-shirts",
      "MM Wearable",
    ],
  }),
  title: {
    default: "Memory Makers — Made to be remembered",
    template: `%s — ${storeConfig.brandName}`,
  },
  metadataBase: new URL(siteUrl),
  applicationName: storeConfig.brandName,
  authors: [{ name: storeConfig.brandName }],
  creator: storeConfig.brandName,
  publisher: storeConfig.brandName,
  formatDetection: { telephone: false, address: false, email: false },
  category: "shopping",
  other: {
    "og:locale:alternate": "en_US",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#14110F" },
    { media: "(prefers-color-scheme: dark)", color: "#14110F" }
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" data-scroll-behavior="smooth">
      <body>
        <ScrollSignal />
        <CartProvider>
          <a
            href="#main-content"
            className="fixed left-4 top-3 z-[100] -translate-y-20 bg-ink px-4 py-3 text-xs font-semibold text-chalk transition-transform focus:translate-y-0"
          >
            Skip to content
          </a>
          <GrainOverlay />
          <SiteCursor />
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
          <CartDrawer />
          <AddToCartNotice />
          <BackToTop />
          <CookieConsent />
          <Analytics />
          <JsonLd data={[organizationSchema(), webSiteSchema()]} />
        </CartProvider>
      </body>
    </html>
  );
}
