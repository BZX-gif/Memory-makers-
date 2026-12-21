import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata, priceLine } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/shipping",
  title: "Shipping & Returns",
  description:
    "How Memory Makers ships: free shipping on every order, dispatch in [YOUR DAYS] working days, and returns or exchanges within [YOUR RETURN WINDOW].",
});

export default function ShippingPage() {
  return (
    <>
      <JsonLd data={[breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Shipping & Returns", path: "/shipping" }])]} />
      <div className="frame py-14 sm:py-20">
        <header className="max-w-4xl border-b border-ink/20 pb-10">
          <p className="eyebrow text-muted">Good to know / After you order</p>
          <h1 className="section-title mt-6">
            Shipping
            <br />
            <span className="font-serif font-normal normal-case italic tracking-normal">&amp; returns.</span>
          </h1>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            {[
              ["01", "Free shipping, every order", `${priceLine()} No minimum spend, no code needed — the price you see is the price you pay.`],
              ["02", "Dispatched in [YOUR DAYS]", `Orders leave the studio within [YOUR DAYS] working days of payment. You'll get a tracking link by email the moment the tees ship. [YOUR SHIPPING TIME]`],
              ["03", "Returns & exchanges within [YOUR RETURN WINDOW]", `Changed your mind or the fit is off? Start a return from your order email within [YOUR RETURN WINDOW] of delivery. [YOUR RETURN POLICY]`],
              ["04", "Order on WhatsApp", "Your order request opens in WhatsApp with your details and bag pre-written — review it and press Send, and the team confirms availability and payment with you. Prefer card? Every checkout also offers Pay online on Shopify's or Stripe's encrypted page; this site never sees your card details."],
            ].map(([number, title, copy]) => (
              <section key={number} className="grid gap-3 border-b border-ink/15 pb-8 sm:grid-cols-[50px_1fr]">
                <span className="eyebrow text-muted">{number}</span>
                <div>
                  <h2 className="text-xl font-semibold uppercase tracking-[-0.03em]">{title}</h2>
                  <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{copy}</p>
                </div>
              </section>
            ))}
          </div>

          <aside className="h-fit border border-ink/15 bg-chalk p-6 sm:p-8 lg:col-span-4 lg:col-start-9">
            <h2 className="text-lg font-semibold uppercase tracking-[-0.03em]">The short version</h2>
            <ul className="mt-5 space-y-4 text-sm leading-6 text-muted">
              <li className="border-b border-ink/10 pb-4"><b className="text-ink">Shipping:</b> free on every order.</li>
              <li className="border-b border-ink/10 pb-4"><b className="text-ink">Dispatch:</b> within [YOUR DAYS] working days.</li>
              <li className="border-b border-ink/10 pb-4"><b className="text-ink">Returns:</b> within [YOUR RETURN WINDOW], condition unworn with tags.</li>
              <li><b className="text-ink">Questions?</b> <Link href="/contact/" className="underline underline-offset-4">Contact the studio</Link> — we answer every message.</li>
            </ul>
            <p className="mt-6 border-l-2 border-[#ff5a36] pl-4 text-[11px] leading-relaxed text-muted">
              Everything in <span className="font-semibold text-ink">[SQUARE BRACKETS]</span> is placeholder copy the
              studio will confirm before launch — see the launch checklist in the README.
            </p>
          </aside>
        </div>
      </div>
    </>
  );
}
