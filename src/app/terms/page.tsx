import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms of Service",
  description:
    "The terms for using the Memory Makers website and placing an order on WhatsApp or through its optional hosted checkout. Template copy for [YOUR COMPANY NAME].",
});

const sections: Array<{ title: string; body: string[] }> = [
  {
    title: "Who we are",
    body: [
      "This website is operated by [YOUR COMPANY NAME] (“Memory Makers”, “we”, “us”), [YOUR REGISTERED ADDRESS]. Contact us through the contact page or at [YOUR EMAIL].",
      "These terms are a template for review by the studio's legal adviser before launch; bracketed placeholders must be replaced with verified details.",
    ],
  },
  {
    title: "Using this website",
    body: [
      "You may browse and shop without creating an account. You agree not to misuse the site — no automated scraping, no attempts to interfere with its operation, and no use of its content in a way that infringes our rights.",
      "The design, text, photographs and the Memory Tag identity belong to Memory Makers or its licensors and may not be reproduced without permission.",
    ],
  },
  {
    title: "Products and pricing",
    body: [
      "Every tee is offered at the price shown on its product page, with the compare-at price shown struck through. Prices are in Indian Rupees and include free shipping unless stated otherwise on the checkout page.",
      "Stock counts shown as scarcity labels are maintained by hand; a piece may sell out between your visit and checkout. If that happens, we will let you know when you send your order request.",
      "Product photographs are of the actual garments. Colour rendering varies between screens; the drawn previews are indicative only.",
    ],
  },
  {
    title: "Orders and payment",
    body: [
      "A contract of sale is formed when we confirm your order in WhatsApp (availability, price and delivery) and send your order confirmation. If you choose the optional online checkout, a contract is formed when Shopify or Stripe confirms your payment. We never collect card details on this website.",
      "We reserve the right to cancel and refund an order where a product is unavailable, where pricing was clearly erroneous, or where fraud is suspected.",
    ],
  },
  {
    title: "Shipping, returns and exchanges",
    body: [
      "Orders ship within [YOUR SHIPPING TIME] to the address you enter at checkout. Delivery estimates are guidance, not guarantees.",
      "Returns and exchanges are accepted within [YOUR RETURN WINDOW] under [YOUR RETURN POLICY]. Items must be unworn, unwashed and with the Memory Tag attached. Return shipping is [YOUR RETURN SHIPPING POLICY].",
    ],
  },
  {
    title: "Limitation and governing law",
    body: [
      "To the extent permitted by law, our liability for any claim connected with a purchase is limited to the amount you paid for that purchase. Nothing in these terms limits rights you have under applicable consumer law.",
      "These terms are governed by the laws of India, and the courts of [YOUR JURISDICTION] have exclusive jurisdiction over disputes.",
    ],
  },
  {
    title: "Changes",
    body: [
      "We may update these terms; the version published on this page at the time of your order applies to that order. Last updated: [YOUR DATE].",
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Terms", path: "/terms" }]),
          {
            "@type": "TermsOfService",
            "@id": "/terms/#terms",
            name: "Memory Makers Terms of Service",
            description: metadata.description as string,
          },
        ]}
      />
      <div className="frame grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-36">
            <p className="eyebrow text-muted">Template / Replace placeholders</p>
            <h1 className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] font-black uppercase leading-[0.82] tracking-tightest">
              Terms of
              <br />
              <span className="font-serif font-normal normal-case italic tracking-normal">service.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
              The plain rules for browsing, buying and returning. Every [SQUARE BRACKET] is placeholder copy for
              [YOUR COMPANY NAME] to complete.
            </p>
            <Link href="/privacy/" className="text-link mt-8">Privacy policy →</Link>
          </div>
        </header>

        <div className="prose-editorial lg:col-span-7 lg:col-start-6">
          {sections.map((section, index) => (
            <section key={section.title}>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-ink">
                {String(index + 1).padStart(2, "0")} — {section.title}
              </h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
