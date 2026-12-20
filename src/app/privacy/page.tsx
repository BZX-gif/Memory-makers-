import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy — What This Site Stores",
  description:
    "A plain-language account of what Memory Makers stores in your browser and, when configured, in the Memory Wall, Memory Tag and double-opt-in newsletter services.",
});

const sections: Array<{ title: string; body: string[] }> = [
  {
    title: "The short version",
    body: [
      "Shopping does not require an account or online payment. Your bag and checkout draft stay in your browser unless you choose to send an order request through WhatsApp. Optional server features are separate: Memory Wall submissions, email-link Memory Tag ownership/story tools, and the newsletter form store only the information needed for those features when the owner has configured them.",
      "An order request leaves your device only when you choose to press Send inside WhatsApp. At that point your message — pieces, sizes, colours, your name, mobile number, address and PIN code — is delivered to the business WhatsApp number like any other chat you send.",
    ],
  },
  {
    title: "What your browser stores",
    body: [
      "The site uses local storage (not tracking cookies) for your shopping bag, a single Buy Now selection, and browser-local order handoff drafts. If you opt in, a separate preference remembers whether the homepage interface sounds are enabled.",
      "Shopping entries and the sound preference are not readable by the store. Clearing browser storage, or using a private window, removes them; order messages leave the device only when you choose to send them in WhatsApp.",
    ],
  },
  {
    title: "Optional Memory Tag and Wall data",
    body: [
      "When the owner connects Supabase, Memory Tag email-link sign-in stores your verified email and an optional profile name. Claiming/transfer records associate your owner profile with a garment tag. A tag story stores the text and optional date you submit. Timelines are private by default; if the current owner makes one public, its story text and dates can be read by visitors. One-time claim and transfer secrets are stored as hashes, not plaintext.",
      "A Memory Wall submission stores the caption, year and uploaded photo so it can be reviewed. Submissions remain pending until an owner reviews them; approved images are served from a private storage bucket through short-lived signed links. The service-role key is used only by server routes. If Supabase is not configured, these features cannot save live data.",
    ],
  },
  {
    title: "Newsletter email preferences",
    body: [
      "If the owner configures the service and you tick the consent box, your email address and consent version are stored as pending. You are not subscribed until you use the one-time confirmation link, which expires after 48 hours. Confirmation and unsubscribe tokens are stored as hashes. The confirmation message also includes a link to cancel the pending request or unsubscribe later.",
      "Newsletter email is sent through Resend only when its server credentials and verified sender are configured. The site does not include a campaign scheduler. Pending, confirmed and unsubscribed records remain in the database until the service owner removes them; expired pending links cannot confirm, and unsubscribed records are retained to honor your opt-out. Ask the store to remove an address completely if needed.",
    ],
  },
  {
    title: "What we do not collect for shopping",
    body: [
      "No payment card details — the website takes no online payment. No analytics, pixels, heatmaps or advertising identifiers. Tag owner access uses an email sign-in link, not a password. The optional services above do store the email/story/photo data you choose to provide.",
      "Server logs kept by the hosting provider (such as IP address, user agent and requested page) are ordinary website logs and are not used by this storefront for marketing.",
    ],
  },
  {
    title: "WhatsApp and third parties",
    body: [
      "Order requests use WhatsApp's official click-to-chat links (wa.me). When you open one, WhatsApp/Meta handle that conversation under their own privacy policy — the same as any chat you start yourself. The business number receives your message and uses it only to confirm or decline your order request.",
      "Product images are served from this site. The editorial homepage requests Fraunces, Space Grotesk and Caveat from Google Fonts; the rest of the storefront fonts are bundled locally. When enabled, Supabase processes Memory Wall/tag data and Resend sends newsletter confirmation messages under their own service terms. Instagram and WhatsApp links open those services under their own privacy policies.",
    ],
  },
  {
    title: "Your choices",
    body: [
      "Browse and shop without a customer account. Clear your bag and drafts from the bag controls or your browser storage. Use the unsubscribe link included with the newsletter confirmation to stop future updates. Tag owners can sign out; for correction or deletion of server-side tag stories, Wall submissions or account records, contact the store team because self-serve deletion is not available yet.",
      "Questions or privacy requests can be sent to the store contact listed on the Contact page.",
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
            "@type": "WebPage",
            "@id": "/privacy/#page",
            name: "Privacy — MEMORY MAKERS",
            description: metadata.description as string,
            specialty: "https://schema.org/PrivacyPolicy",
          },
        ]}
      />
      <div className="frame grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <header className="lg:col-span-4">
          <div className="lg:sticky lg:top-36">
            <p className="eyebrow text-muted">Plain language / Last updated December 2026</p>
            <h1 className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] font-black uppercase leading-[0.82] tracking-tightest">
              Your data,<br /><span className="font-serif font-normal normal-case italic tracking-normal">plainly told.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
              A privacy page should be readable in two minutes. This one describes exactly what the code
              does — nothing more, nothing invented.
            </p>
            <Link href="/contact" className="text-link mt-7 self-start">Ask a privacy question</Link>
          </div>
        </header>

        <div className="prose-editorial lg:col-span-7 lg:col-start-6">
          {sections.map((section) => (
            <section key={section.title} aria-label={section.title}>
              <h2>{section.title}</h2>
              {section.body.map((paragraph) => <p key={paragraph.slice(0, 32)}>{paragraph}</p>)}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
