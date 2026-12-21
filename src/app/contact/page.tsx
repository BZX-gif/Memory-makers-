import type { Metadata } from "next";
import { ArrowUpRight, Instagram, MessageCircle } from "lucide-react";
import { JsonLd } from "@/components/seo/JsonLd";
import { ContactForm } from "@/components/contact/ContactForm";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { hasConfiguredWhatsApp, storeConfig } from "@/config/store";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/contact",
  title: "Contact — Questions, Orders & Collabs",
  description:
    "Message the Memory Makers studio directly: the contact form emails the team, or reach us on Instagram and WhatsApp. No accounts, no chatbots.",
});

export default function ContactPage() {
  const whatsappUrl = hasConfiguredWhatsApp()
    ? buildWhatsAppUrl(`Hello ${storeConfig.brandName}, I have a question about the collection.`)
    : null;

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([{ name: "Home", path: "/" }, { name: "Contact", path: "/contact" }]),
          {
            "@type": "ContactPage",
            "@id": "/contact/#contact",
            name: `Contact ${storeConfig.brandName}`,
            description: metadata.description as string,
          },
        ]}
      />

      <div className="frame grid gap-12 py-14 sm:py-20 lg:grid-cols-12">
        <header className="lg:col-span-5">
          <div className="lg:sticky lg:top-36">
            <p className="eyebrow text-muted">Say hello / We answer everything</p>
            <h1 className="mt-6 text-[clamp(3rem,6.5vw,6.5rem)] font-black uppercase leading-[0.82] tracking-tightest">
              Talk to
              <br />
              <span className="font-serif font-normal normal-case italic tracking-normal">the studio.</span>
            </h1>
            <p className="mt-7 max-w-sm text-sm leading-7 text-muted">
              Sizing help, order questions, wholesale, collabs — one form, one inbox, a real person reading it. We
              reply to the email you leave below.
            </p>

            <div className="mt-9 space-y-4 border-t border-ink/20 pt-7">
              <a
                href={storeConfig.social.instagram}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-3 text-sm transition-opacity hover:opacity-60"
              >
                <Instagram size={17} strokeWidth={1.5} aria-hidden="true" /> Instagram{" "}
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
              {whatsappUrl ? (
                <a href={whatsappUrl} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-sm transition-opacity hover:opacity-60">
                  <MessageCircle size={17} strokeWidth={1.5} aria-hidden="true" /> WhatsApp{" "}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              ) : (
                <p className="flex items-start gap-3 text-sm text-muted">
                  <MessageCircle size={17} strokeWidth={1.5} className="mt-0.5 shrink-0" aria-hidden="true" /> WhatsApp
                  number awaiting owner setup
                </p>
              )}
              <p className="text-sm text-muted">{storeConfig.contact.location}</p>
            </div>
          </div>
        </header>

        <div className="lg:col-span-6 lg:col-start-7">
          <ContactForm />
          <p className="mt-5 text-[11px] leading-relaxed text-muted">
            Your message is emailed to the studio and never stored on this site. Prefer not to use the form? Instagram
            and WhatsApp reach the same team.
          </p>
        </div>
      </div>
    </>
  );
}
