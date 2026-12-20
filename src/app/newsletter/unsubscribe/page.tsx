import type { Metadata } from "next";
import { NewsletterPreference } from "@/components/newsletter/NewsletterPreference";

export const metadata: Metadata = { title: "Email preferences", referrer: "no-referrer", robots: { index: false, follow: false } };
export default function NewsletterUnsubscribePage() { return <NewsletterPreference preference="unsubscribe" />; }
