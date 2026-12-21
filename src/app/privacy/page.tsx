import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy — What This Site Stores",
  description:
    "A plain-language account of what Memory Makers stores in your browser, what WhatsApp, the optional hosted checkout and analytics providers process, and how to opt out.",
});

const sections: Array<{ title: string; body: string[] }> = [
  {
    title: "The short version",
    body: [
      "Shopping needs no account and no sign-in. Your bag, any note you attach and your cookie choice stay in your browser. Your order message is prepared in your browser and only sent when you press Send in WhatsApp. Payment details are entered only on the optional hosted checkout (Shopify or Stripe) — this site never sees or stores card data.",
      "The footer sign-up and contact form send your details only to the services the studio has configured (for example Mailchimp, Klaviyo or Resend). Nothing is stored by this website itself.",
    ],
  },
  {
    title: "What your browser stores",
    body: [
      "Local storage (not tracking cookies) holds your shopping bag, your bag note, and your cookie-consent choice. A session key remembers whether you have seen the film intro, and another remembers whether you turned the interface sounds on.",
      "Clearing site data, or using a private window, removes all of it. The store cannot read your bag from its servers — it lives only on your device until you check out.",
    ],
  },
  {
    title: "Payment and orders",
    body: [
      "Checkout runs on Shopify's or Stripe's hosted page. They process your payment details under their own privacy policies and send your receipt email. Order records (what you bought, where it ships) live in the store's commerce admin, not in this website's code.",
      "Stripe receives the items in your bag and any note you wrote so it can complete the payment and email your receipt. Shopify receives the same when Shopify checkout is configured.",
    ],
  },
  {
    title: "Analytics and cookies (opt-in)",
    body: [
      "Google Analytics 4 and Meta Pixel are connected only through environment variables and only activate after you accept cookies in the banner. Decline, and no analytics scripts load at all.",
      "The banner itself stores just your choice ('accepted' or 'declined') in local storage so it does not reappear on every page.",
    ],
  },
  {
    title: "Email signup",
    body: [
      "The newsletter form posts directly to the studio's email provider. Signup is double opt-in where the provider supports it, every email carries an unsubscribe link, and this site keeps no mailing list of its own.",
    ],
  },
  {
    title: "Your rights",
    body: [
      "To ask what the studio holds about you, request deletion, or correct anything, use the contact form or email [YOUR EMAIL]. Requests are handled by a human.",
      "[YOUR COMPANY NAME] is the data controller for this website. This page is a template — have it reviewed before launch.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Privacy", path: "/privacy" }]),
          {
            "@type": "PrivacyPolicy",
            "@id": "/privacy/#privacy",
            name: "Memory Makers Privacy Policy",
            description: metadata.description as string,
          },
        ]}
      />
      <div className="frame grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-36">
            <p className="eyebrow text-muted">Plain language / No legalese</p>
            <h1 className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] font-black uppercase leading-[0.82] tracking-tightest">
              Privacy,
              <br />
              <span className="font-serif font-normal normal-case italic tracking-normal">explained.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
              What this site stores, what it never stores, and where your money and message actually go.
            </p>
            <Link href="/terms/" className="text-link mt-8">Terms of service <ArrowRightGlyph /></Link>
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

function ArrowRightGlyph() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}
