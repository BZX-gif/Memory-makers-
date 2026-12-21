import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircle, Ruler } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { hasConfiguredWhatsApp, storeConfig } from "@/config/store";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/size-guide",
  title: "Size Guide — How to Measure the Right Fit",
  description:
    "Measure chest, length and sleeve in three steps with a tape measure, then match the numbers to S–XXL. Verified garment measurements land in [YOUR SIZE CHART].",
});

const sizeChart = [
  { size: "S", chest: "—", length: "—", sleeve: "—" },
  { size: "M", chest: "—", length: "—", sleeve: "—" },
  { size: "L", chest: "—", length: "—", sleeve: "—" },
  { size: "XL", chest: "—", length: "—", sleeve: "—" },
  { size: "XXL", chest: "—", length: "—", sleeve: "—" },
];

const steps = [
  {
    title: "Chest — the number that matters most",
    copy: "Lay a tee you already own flat, smooth out the wrinkles, and measure straight across the chest about 2 cm below the armpit seams. Double it. That is the chest circumference to quote.",
    diagram: "chest",
  },
  {
    title: "Length — where the hem should fall",
    copy: "On the same flat tee, measure from the highest point of the shoulder (next to the collar) straight down to the bottom hem. Note whether you prefer the hem at hip or below.",
    diagram: "length",
  },
  {
    title: "Sleeve & shoulder — for polos and stand collars",
    copy: "Measure from the shoulder seam at the collar edge, across the shoulder and down the sleeve to the cuff. Collared styles read sharper when this line is right.",
    diagram: "sleeve",
  },
] as const;

function TeeDiagram({ kind }: { kind: (typeof steps)[number]["diagram"] }) {
  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28 text-ink" role="img" aria-label={`Diagram: measuring the ${kind}`}>
      <path
        d="M32 12 L42 7 Q50 13 58 7 L68 12 L84 28 L72 36 L70 30 L70 88 L30 88 L30 30 L28 36 L16 28 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {kind === "chest" && (
        <g stroke="currentColor" strokeWidth="1.3">
          <line x1="30" y1="48" x2="70" y2="48" />
          <path d="M34 45 L30 48 L34 51 M66 45 L70 48 L66 51" fill="none" />
        </g>
      )}
      {kind === "length" && (
        <g stroke="currentColor" strokeWidth="1.3">
          <line x1="80" y1="12" x2="80" y2="88" />
          <path d="M77 16 L80 12 L83 16 M77 84 L80 88 L83 84" fill="none" />
        </g>
      )}
      {kind === "sleeve" && (
        <g stroke="currentColor" strokeWidth="1.3">
          <path d="M50 10 L68 12 L80 26" fill="none" />
          <path d="M65 9 L68 12 L66 16 M77 23 L80 26 L76 28" fill="none" />
        </g>
      )}
    </svg>
  );
}

export default function SizeGuidePage() {
  const whatsappUrl = hasConfiguredWhatsApp()
    ? buildWhatsAppUrl(`Hello ${storeConfig.brandName}, here are my measurements for a size request: chest __ cm, length __ cm, sleeve __ cm.`)
    : null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Size guide", path: "/size-guide" }]),
          {
            "@type": "HowTo",
            name: "How to measure yourself for a MEMORY MAKERS size request",
            description: metadata.description as string,
            step: steps.map((step, index) => ({
              "@type": "HowToStep",
              position: index + 1,
              name: step.title,
              text: step.copy,
            })),
            tool: { "@type": "HowToTool", name: "A soft measuring tape and a T-shirt you already own" },
          },
        ]}
      />

      <div className="frame grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-36">
            <p className="eyebrow flex items-center gap-2 text-muted"><Ruler size={14} strokeWidth={1.6} aria-hidden="true" /> Three measurements</p>
            <h1 className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] font-black uppercase leading-[0.82] tracking-tightest">
              Fit starts<br /><span className="font-serif font-normal normal-case italic tracking-normal">with a tape.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
              Sizes S to XXL are chosen on each product page — sold-out sizes are disabled at checkout. Measure a tee
              you already love, compare it with the table, and size up if you are between sizes.
            </p>
            <div className="mt-8 flex flex-col gap-3">
              <Link href="/tees/" className="button-vermilion self-start">Shop the tees <ArrowRight size={14} aria-hidden="true" /></Link>
              {whatsappUrl && (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="text-link self-start">
                  <MessageCircle size={14} strokeWidth={1.5} aria-hidden="true" /> Ask about fit
                </a>
              )}
              <Link href="/faq" className="text-link self-start">Size questions, answered <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          </div>
        </header>

        <div className="lg:col-span-7 lg:col-start-6">
          <ol className="border-t border-ink/20">
            {steps.map((step, index) => (
              <li key={step.title} className="index-row">
                <div className="flex items-start gap-4">
                  <span className="eyebrow pt-1 text-muted">0{index + 1}</span>
                  <TeeDiagram kind={step.diagram} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold uppercase tracking-[-0.03em] sm:text-xl">{step.title}</h2>
                  <p className="mt-3 max-w-xl text-[13px] leading-relaxed text-muted sm:text-sm sm:leading-7">{step.copy}</p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-10 border border-ink/20 bg-chalk p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-semibold uppercase tracking-[-0.03em]">Garment measurements</h2>
              <span className="border border-dashed border-ink/40 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
                [YOUR SIZE CHART]
              </span>
            </div>
            <div className="mt-5 overflow-x-auto">
              <table className="w-full border-collapse text-center text-[13px]">
                <caption className="sr-only">Garment measurements by size in centimetres</caption>
                <thead>
                  <tr>
                    {["Size", "Chest", "Length", "Sleeve"].map((heading) => (
                      <th key={heading} scope="col" className="border border-ink/20 bg-ink px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-chalk">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {sizeChart.map((row) => (
                    <tr key={row.size}>
                      <th scope="row" className="border border-ink/15 px-3 py-2.5 font-semibold">{row.size}</th>
                      <td className="border border-ink/15 px-3 py-2.5 text-muted">{row.chest}</td>
                      <td className="border border-ink/15 px-3 py-2.5 text-muted">{row.length}</td>
                      <td className="border border-ink/15 px-3 py-2.5 text-muted">{row.sleeve}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-[12px] leading-relaxed text-muted">
              Verified chest, length and sleeve measurements (cm, garment laid flat) go here before launch. Until the
              studio supplies them, use the three measuring steps above against a tee you already own.
            </p>
          </div>

          <div className="mt-8 border border-ink/20 bg-chalk p-6 sm:p-8">
            <h2 className="text-lg font-semibold uppercase tracking-[-0.03em]">How sizing works here</h2>
            <ul className="mt-4 space-y-3 text-[13px] leading-relaxed text-muted">
              <li>— Pick your size on the product page; sizes marked sold out cannot be added to the bag.</li>
              <li>— Between two sizes? Size up for a relaxed fit, or note your chest measurement in the bag note at checkout.</li>
              <li>— Collared styles (polos, stand collars) also carry a shoulder-to-cuff line; quote it if you have it.</li>
              <li>— Changed your mind? Returns and exchanges run within [YOUR RETURN WINDOW] — see Shipping &amp; Returns.</li>
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
