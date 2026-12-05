import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { FrameSpotlight } from "@/components/home/FrameSpotlight";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/frames",
  title: "Personalised Memory Frames",
  description: "Keep a special moment close with a personalised couple photo frame. Choose from three sizes, starting at ₹399, and share your details on WhatsApp.",
  image: "/images/products/real/personalised-couple-frame.png",
  imageAlt: "Example personalised couple photo frame",
  imageWidth: 1032,
  imageHeight: 1280,
});

export default function FramesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Memory Frames", path: "/frames" }])} />
      <FrameSpotlight standalone />
      <section className="frame py-20 sm:py-28" aria-labelledby="frame-order-heading">
        <div className="flex flex-col justify-between gap-6 border-b border-ink/20 pb-8 sm:flex-row sm:items-end">
          <div><p className="eyebrow mb-4 text-muted">Made for your moment</p><h2 id="frame-order-heading" className="section-title">Make it <span className="font-serif font-normal normal-case italic tracking-normal">yours.</span></h2></div>
          <p className="max-w-sm text-sm leading-7 text-muted">A thoughtful keepsake starts with a moment that means something to you.</p>
        </div>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {[
            ["01", "Choose your size", "Select the frame size that suits your space and add it to your bag or choose Buy Now."],
            ["02", "Share your story", "Send your order request on WhatsApp, then share your photo, names and date with the team."],
            ["03", "Confirm the details", "The team will confirm your personalisation and delivery details with you before accepting the order."],
          ].map(([number, title, copy]) => <li key={number} className="border-t border-ink/20 pt-5"><p className="font-serif text-3xl italic text-[#a47b62]">{number}</p><h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.08em]">{title}</h3><p className="mt-3 max-w-sm text-sm leading-7 text-muted">{copy}</p></li>)}
        </ol>
        <Link href="/product/personalised-couple-photo-frame" className="button-dark mt-10">Choose your frame <ArrowRight size={15} aria-hidden="true" /></Link>
      </section>
    </>
  );
}
