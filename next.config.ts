import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    // Catalogue photography changes only when the owner edits it.
    minimumCacheTTL: 60 * 60 * 24 * 30,
  },
  poweredByHeader: false,
  trailingSlash: true,
  allowedDevOrigins: ["*.e2b.app"],
  experimental: {
    // Ship only the icons/motion code each page actually imports.
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
  async redirects() {
    return [
      // Old storefront routes → the tee shop.
      { source: "/shop", destination: "/tees/", permanent: true },
      { source: "/shop/:path*", destination: "/tees/", permanent: true },
      { source: "/product/:slug", destination: "/tees/:slug/", permanent: true },
      { source: "/collections", destination: "/tees/", permanent: true },
      { source: "/collections/:path*", destination: "/tees/", permanent: true },
      { source: "/frames", destination: "/tees/", permanent: true },
      // Removed flows: Memory Wall, tag accounts and newsletter
      // confirmations no longer exist. /checkout/ and /order/[reference]
      // are live again — the WhatsApp buy flow.
      { source: "/memory-tag/:path*", destination: "/", permanent: true },
      { source: "/newsletter/:path*", destination: "/", permanent: true },
      { source: "/memory-home", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
