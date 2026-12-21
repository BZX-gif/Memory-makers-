import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { products } from "@/data/products";
import { siteUrl, storeConfig } from "@/config/store";
import { breadcrumbSchema, organizationSchema, pageMetadata, priceLine } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About — The Story Behind Memory Makers",
  description:
    "Memory Makers makes tees meant to be kept, worn and passed on. Read the studio story, what we stand behind, and how the Memory Tag became our signature.",
});

const photographCount = products.reduce((count, product) => count + product.images.length, 0);

const promises = [
  "Real photographs of the actual garments, shown unchanged.",
  `Clear prices: ${priceLine()}`,
  "Order on WhatsApp — you review the message and press Send; no payment details on this site.",
  "Manual stock counts we cap your order to — never an invented warehouse feed.",
  "A Memory Tag label stitched into every tee.",
];

const refusals = [
  "No accounts, no sign-in — your bag lives in your browser.",
  "No fake reviews, ratings or 'verified buyer' badges.",
  "No countdown timers or invented deadlines.",
  "No material, fit or measurement claims until the owner verifies them.",
  "No heavy 3D gimmicks — the tee is the star.",
];

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "About", path: "/about" }]),
          organizationSchema(),
          {
            "@type": "AboutPage",
            "@id": "/about/#about",
            name: `About ${storeConfig.brandName}`,
            description: metadata.description as string,
            mainEntity: { "@id": `${siteUrl}/#organization` },
          },
        ]}
      />

      <header className="frame pb-12 pt-12 sm:pb-16 sm:pt-20">
        <p className="eyebrow text-muted">The studio / Jaipur · India</p>
        <h1 className="mt-6 max-w-[14ch] text-[clamp(3.2rem,8.5vw,9rem)] font-black uppercase leading-[0.82] tracking-tightest">
          The stories
          <br />
          <span className="font-serif font-normal normal-case italic tracking-normal">we keep.</span>
        </h1>
        <div className="mt-10 grid gap-8 border-t border-ink/20 pt-9 lg:grid-cols-12">
          <p className="text-lg leading-relaxed text-ink sm:text-xl lg:col-span-5">
            Memory Makers makes clothing for the moments you refuse to forget — character graphics, quiet colours and a
            stitched Memory Tag that marks every piece as yours.
          </p>
          <div className="space-y-5 text-sm leading-7 text-muted lg:col-span-5 lg:col-start-8">
            <p>
              The collection began with photographs, not mockups: every design on this site is a studio photograph of the
              actual garment. {products.length} designs, {photographCount} photographs, and three silhouettes — crew
              necks, fold-down polos and upright stand collars.
            </p>
            <p>
              We sell the way we would want to be sold to: clear prices and a checkout that takes seconds. {priceLine()}{" "}
              Your order goes out through WhatsApp — you read it and press Send — your bag stays in your browser,
              and every tee ships with the Memory Tag that gives the brand its name.
            </p>
          </div>
        </div>
      </header>

      <section className="border-y border-ink/15 bg-chalk">
        <dl className="frame grid grid-cols-2 gap-8 py-12 sm:py-14 lg:grid-cols-4">
          {[
            [String(products.length), "designs in the catalogue"],
            [String(photographCount), "supplied photographs, unchanged"],
            ["3", "collar silhouettes"],
            ["₹600", "per tee · free shipping"],
          ].map(([value, label]) => (
            <div key={label} className="border-l border-ink/20 pl-5">
              <dt className="sr-only">{label}</dt>
              <dd>
                <span className="block text-[clamp(2.4rem,5vw,4.4rem)] font-black leading-none tracking-tightest tabular-nums">{value}</span>
                <span className="mt-3 block text-[10px] uppercase leading-relaxed tracking-[0.14em] text-muted">{label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="frame grid gap-12 py-16 sm:py-24 lg:grid-cols-12" aria-labelledby="about-story-heading">
        <div className="relative aspect-square overflow-hidden bg-white lg:col-span-5">
          <Image
            src={storeConfig.brandImage}
            alt="Supplied MM Wearable logo: a black MM monogram above the word Wearable"
            fill
            sizes="(max-width: 1024px) 100vw, 42vw"
            className="object-contain"
          />
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <p className="eyebrow text-muted">What we stand behind</p>
          <h2 id="about-story-heading" className="mt-6 text-[clamp(2.2rem,4.4vw,4.4rem)] font-semibold uppercase leading-[0.9] tracking-[-0.05em]">
            Small label.
            <br />
            <span className="font-serif font-normal normal-case italic tracking-normal">Serious rules.</span>
          </h2>
          <div className="mt-9 grid gap-10 sm:grid-cols-2">
            <div>
              <h3 className="eyebrow mb-4 text-ink">What we promise</h3>
              <ul className="space-y-3">
                {promises.map((item) => (
                  <li key={item} className="flex gap-3 text-[12px] leading-relaxed text-muted">
                    <Check size={14} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="eyebrow mb-4 text-ink">What we won&rsquo;t do</h3>
              <ul className="space-y-3">
                {refusals.map((item) => (
                  <li key={item} className="flex gap-3 text-[12px] leading-relaxed text-muted">
                    <X size={14} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden="true" /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/tees/" className="button-vermilion">See the tees <ArrowRight size={15} aria-hidden="true" /></Link>
            <Link href="/contact/" className="button-light">Talk to us</Link>
          </div>
        </div>
      </section>

      <section className="border-t border-ink/15 bg-chalk py-16 sm:py-24" aria-labelledby="about-tag-heading">
        <div className="frame grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow text-muted">The signature</p>
            <h2 id="about-tag-heading" className="mt-5 text-[clamp(2.2rem,4.4vw,4rem)] font-semibold uppercase leading-[0.92] tracking-[-0.05em]">
              Every tee ships with a Memory Tag.
            </h2>
            <p className="mt-6 max-w-md text-sm leading-7 text-muted">
              A small stitched label — the brand's promise that the piece is made to be kept, worn hard and, one day,
              passed on. <span className="font-semibold text-[#7D2918]">[YOUR TAG DETAILS]</span>
            </p>
          </div>
          <div className="lg:col-span-6 lg:col-start-7">
            <div className="border border-ink/15 bg-paper p-8">
              <p className="font-serif text-2xl italic leading-snug">
                &ldquo;Wear your memories. Everything else is just laundry.&rdquo;
              </p>
              <p className="mt-6 text-[10px] uppercase tracking-[0.14em] text-muted">The Memory Makers rule</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
