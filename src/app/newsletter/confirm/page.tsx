import type { Metadata } from "next";
import { NewsletterPreference } from "@/components/newsletter/NewsletterPreference";

export const metadata: Metadata = { title: "Confirm email updates", referrer: "no-referrer", robots: { index: false, follow: false } };
export default function NewsletterConfirmPage() { return <NewsletterPreference preference="confirm" />; }
