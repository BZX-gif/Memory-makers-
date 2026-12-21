"use client";

import Link from "next/link";
import { useId, useState } from "react";

const SIGNUP_URL = process.env.NEXT_PUBLIC_EMAIL_SIGNUP_URL ?? "";

/**
 * Footer / homepage email capture.
 * Posts to whatever email provider the client uses (Mailchimp, Klaviyo, …)
 * via NEXT_PUBLIC_EMAIL_SIGNUP_URL. Without that URL it shows an honest
 * setup notice instead of pretending to subscribe anyone.
 */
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
    setBusy(true);
    setNotice("");
    setIsError(false);

    if (!SIGNUP_URL) {
      setIsError(true);
      setNotice("Sign-up connects once [YOUR EMAIL PROVIDER] is added — see the setup notes.");
      setBusy(false);
      return;
    }

    try {
      await fetch(SIGNUP_URL, {
        method: "POST",
        mode: "no-cors",
        body: data,
      });
      setEmail("");
      form.reset();
      setNotice("You're on the list — check your inbox to confirm.");
    } catch {
      setIsError(true);
      setNotice("We couldn't start that sign-up. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className={`newsletter-signup${compact ? " newsletter-signup-compact" : ""}`} aria-labelledby={`${id}-heading`}>
      <div className="newsletter-copy">
        <p className="newsletter-kicker">NOTES FROM THE STUDIO</p>
        <h2 id={`${id}-heading`}>A little more to remember.</h2>
        <p>Occasional stories and new-drop notes. One confirmation email, unsubscribe any time.</p>
      </div>
      <form className="newsletter-form" onSubmit={submit}>
        <div className="newsletter-email-row">
          <label className="sr-only" htmlFor={`${id}-email`}>Email address</label>
          <input
            id={`${id}-email`}
            type="email"
            autoComplete="email"
            maxLength={254}
            required
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
            placeholder="Your email address"
          />
          <button type="submit" disabled={busy}>{busy ? "Sending…" : "Sign me up"}</button>
        </div>
        <label className="newsletter-consent">
          <input type="checkbox" name="consent" required />
          <span>
            Yes, send me occasional email updates from Memory Makers. I can unsubscribe any time. See the{" "}
            <Link href="/privacy/">privacy note</Link>.
          </span>
        </label>
        <label className="newsletter-honeypot" aria-hidden="true">
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        {notice && (
          <p className={`newsletter-notice${isError ? " is-error" : ""}`} role={isError ? "alert" : "status"} aria-live="polite">
            {notice}
          </p>
        )}
      </form>
    </section>
  );
}
