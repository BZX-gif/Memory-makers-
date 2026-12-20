"use client";

import Link from "next/link";
import { useId, useState } from "react";

export function NewsletterSignup({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true); setNotice(""); setIsError(false);
    try {
      const response = await fetch("/api/newsletter/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, consent: data.get("consent") === "on", website: data.get("website") ?? "" }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "We couldn’t start that sign-up.");
      setEmail(""); form.reset();
      setNotice("Check your inbox. You’ll only be added after you confirm the link.");
    } catch (error) {
      setIsError(true);
      setNotice(error instanceof Error ? error.message : "We couldn’t start that sign-up. Please try again.");
    } finally { setBusy(false); }
  };

  return <section className={`newsletter-signup${compact ? " newsletter-signup-compact" : ""}`} aria-labelledby={`${id}-heading`}>
    <div className="newsletter-copy">
      <p className="newsletter-kicker">NOTES FROM THE STUDIO</p>
      <h2 id={`${id}-heading`}>A little more to remember.</h2>
      <p>Occasional stories and new-drop notes. We’ll only subscribe you after you confirm by email.</p>
    </div>
    <form className="newsletter-form" onSubmit={submit}>
      <div className="newsletter-email-row"><label className="sr-only" htmlFor={`${id}-email`}>Email address</label><input id={`${id}-email`} type="email" autoComplete="email" maxLength={254} required value={email} onChange={(event)=>setEmail(event.currentTarget.value)} placeholder="Your email address"/><button type="submit" disabled={busy}>{busy?"Sending…":"Sign me up"}</button></div>
      <label className="newsletter-consent"><input type="checkbox" name="consent" required/><span>Yes, send me occasional email updates. I can unsubscribe any time. See the <Link href="/privacy">privacy note</Link>.</span></label>
      <label className="newsletter-honeypot" aria-hidden="true">Leave this field empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      {notice && <p className={`newsletter-notice${isError?" is-error":""}`} role={isError?"alert":"status"} aria-live="polite">{notice}</p>}
    </form>
  </section>;
}
