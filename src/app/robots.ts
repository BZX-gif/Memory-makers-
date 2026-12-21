import type { MetadataRoute } from "next";
import { siteUrl } from "@/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Personal surfaces: the bag, the WhatsApp checkout form and the
        // order handoff hold customer-entered data and must never appear
        // in search results.
        disallow: ["/cart", "/checkout/", "/order/", "/api/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
