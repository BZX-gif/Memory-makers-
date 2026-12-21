import type { Metadata } from "next";
import Link from "next/link";
import { featuredProducts } from "@/data/products";
import { productDisplayTitle } from "@/lib/seo";

export const metadata: Metadata = {
  title: "this memory is missing",
  description: "This page or product may have moved. The tees are a good place to start again.",
  robots: { index: false, follow: true },
};

/**
 * A lost polaroid: the frame that fell out of the album. Same brand palette
 * (ink, cream, vermilion, Caveat caption) as the homepage polaroids.
 */
export default function NotFound() {
  return (
    <div className="memory-home flex min-h-[78vh] flex-col items-center justify-center px-5 py-20 text-center">
      <figure className="memory-polaroid polaroid-lost" style={{ position: "relative", top: "auto", left: "auto", right: "auto", width: "min(340px, 86vw)", animation: "none" }}>
        <div className="polaroid-image polaroid-missing" style={{ background: "#8A7CFF" }} aria-hidden="true">
          <span>404</span>
          <svg viewBox="0 0 120 90" className="polaroid-tear" aria-hidden="true">
            <path d="M10 78 L34 40 L52 62 L74 26 L110 78 Z" fill="none" stroke="#14110F" strokeWidth="3" strokeLinejoin="round" opacity=".55" />
            <circle cx="92" cy="22" r="9" fill="none" stroke="#14110F" strokeWidth="3" opacity=".55" />
          </svg>
        </div>
        <figcaption>this memory is missing</figcaption>
      </figure>

      <h1 className="mt-12 max-w-[16ch] text-[clamp(2.6rem,7vw,5.5rem)] font-black uppercase leading-[0.86] tracking-tightest" style={{ color: "#F3EBDD" }}>
        Not here.
        <br />
        <span className="font-serif font-normal normal-case italic tracking-normal" style={{ color: "#FF5A36" }}>
          Still somewhere.
        </span>
      </h1>
      <p className="mt-6 max-w-md text-sm leading-7" style={{ color: "#B8AE9E" }}>
        This page slipped out of the album. The tees, the stories and the size guide are all exactly where you left them.
      </p>

      <div className="mt-9 flex flex-wrap justify-center gap-3">
        <Link href="/tees/" className="pill-button vermilion-button">
          Shop the tees
        </Link>
        <Link href="/" className="pill-button" style={{ border: "1px solid #F3EBDD", color: "#F3EBDD" }}>
          Back home
        </Link>
        <Link href="/faq/" className="pill-button" style={{ border: "1px solid #F3EBDD66", color: "#F3EBDD" }}>
          FAQ
        </Link>
      </div>

      <p className="mt-12 text-[10px] uppercase tracking-[0.16em]" style={{ color: "#B8AE9E" }}>
        Popular right now
      </p>
      <ul className="mt-4 flex flex-wrap justify-center gap-x-7 gap-y-2">
        {featuredProducts.slice(0, 4).map((product) => (
          <li key={product.id}>
            <Link
              href={`/tees/${product.slug}/`}
              className="text-sm underline-offset-4 transition-colors hover:underline"
              style={{ color: "#F3EBDD" }}
            >
              {productDisplayTitle(product)}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
