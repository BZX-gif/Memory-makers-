import { ArrowRight, ArrowUpRight, Heart, MessageCircle } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { FRAME_PRODUCT_ID, FRAME_SIZE_PRICES } from "@/data/frame-pricing";
import { products } from "@/data/products";
import { formatINR } from "@/lib/utils";

/** A dedicated presentation for the personalised frame, separate from apparel. */
export function FrameSpotlight({ standalone = false }: { standalone?: boolean }) {
  const product = products.find((item) => item.id === FRAME_PRODUCT_ID);
  if (!product) return null;
  const Heading = standalone ? "h1" : "h2";

  return (
    <section id="frames" className="overflow-hidden bg-[#e9ded1] text-[#281e1a]" aria-labelledby="frame-spotlight-heading">
      <div className="frame py-16 sm:py-24 lg:py-28">
        <div className="mb-9 flex items-center justify-between gap-4 border-b border-[#5b4133]/20 pb-5">
          <p className="eyebrow text-[#72594b]">A little more personal / Memory frames</p>
          <Heart size={18} strokeWidth={1.4} className="text-[#875d49]" aria-hidden="true" />
        </div>
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-16">
          <Reveal className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl bg-[#d7c6b7] p-3 shadow-[0_44px_88px_-40px_rgba(40,30,26,0.45)] sm:p-5">
              <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#d6c4b5]">
                <Image src={product.images[0]} alt="Example personalised couple photo frame with names and date" fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain" priority={standalone} />
              </div>
              <div className="flex items-center justify-between gap-3 pt-4 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#72594b]">
                <span>Made personal, by you</span><span>Example design / 01</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-6" delay={0.08}>
            <p className="eyebrow text-[#875d49]">Your story, in a frame</p>
            <Heading id="frame-spotlight-heading" className="mt-5 text-[clamp(3.5rem,6.2vw,7rem)] font-semibold uppercase leading-[0.87] tracking-[-0.06em]">
              A moment<br /><span className="font-serif font-normal normal-case italic tracking-normal">worth keeping.</span>
            </Heading>
            <p className="mt-7 max-w-lg text-sm leading-7 text-[#6f584a] sm:text-base sm:leading-8">
              Your favourite photograph, your names, your date. Turn a special moment into a personalised frame that feels unmistakably yours.
            </p>
            <div className="mt-9 border-y border-[#5b4133]/25 py-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <p className="eyebrow text-[#72594b]">Choose your size</p>
                <p className="text-[10px] uppercase tracking-[0.12em] text-[#72594b]">Inches / INR</p>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:gap-4">
                {Object.entries(FRAME_SIZE_PRICES).map(([size, price]) => (
                  <div key={size} className="border-l border-[#5b4133]/25 pl-3 sm:pl-4">
                    <p className="text-[10px] font-medium uppercase leading-relaxed tracking-[0.06em] text-[#72594b] sm:text-xs">{size}</p>
                    <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{formatINR(price)}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link href={`/product/${product.slug}`} className="button-dark group">
                Personalise your frame <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              {!standalone && <Link href="/frames" className="text-link">Discover the frame <ArrowUpRight size={14} aria-hidden="true" /></Link>}
            </div>
            <p className="mt-5 flex max-w-md items-start gap-2 text-xs leading-6 text-[#72594b]"><MessageCircle size={15} className="mt-1 shrink-0" aria-hidden="true" /> Choose a size, then share your photo, names and date with us on WhatsApp. The pictured frame is an example.</p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
