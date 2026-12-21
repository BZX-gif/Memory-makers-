"use client";

import { useState } from "react";
import { Loader2, Send } from "lucide-react";
import { hasContactErrors, validateContact } from "@/lib/validation";

/** Simple contact form that emails the studio through /api/contact. */
export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<ReturnType<typeof validateContact>>({});
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = validateContact({ name, email, message });
    setErrors(nextErrors);
    if (hasContactErrors(nextErrors)) {
      setNotice("Please fix the highlighted fields.");
      setIsError(true);
      return;
    }

    setBusy(true);
    setNotice("");
    setIsError(false);
    try {
      const response = await fetch("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          message,
          website: new FormData(form).get("website") ?? "",
        }),
      });
      const result = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "The message could not be sent.");
      setName("");
      setEmail("");
      setMessage("");
      form.reset();
      setNotice("Thank you — your message is on its way. We'll reply by email soon.");
    } catch (error) {
      setIsError(true);
      setNotice(error instanceof Error ? error.message : "The message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="border border-ink/15 bg-chalk p-6 sm:p-8" aria-labelledby="contact-form-heading">
      <h2 id="contact-form-heading" className="text-xl font-semibold uppercase tracking-[-0.03em]">
        Send a message
      </h2>
      <p className="mt-2 text-[12px] leading-relaxed text-muted">
        The studio reads every message. For order questions, include the tee name and your size.
      </p>

      <div className="mt-6 grid gap-5">
        <label className="block">
          <span className="field-label">Name</span>
          <input
            type="text"
            name="name"
            value={name}
            onChange={(event) => setName(event.currentTarget.value)}
            autoComplete="name"
            maxLength={120}
            required
            aria-invalid={Boolean(errors.name)}
            className="text-field"
            placeholder="Your name"
          />
          {errors.name && <span className="mt-1.5 block text-[11px] text-[#9d291f]">{errors.name}</span>}
        </label>

        <label className="block">
          <span className="field-label">Email</span>
          <input
            type="email"
            name="email"
            value={email}
            onChange={(event) => setEmail(event.currentTarget.value)}
            autoComplete="email"
            maxLength={254}
            required
            aria-invalid={Boolean(errors.email)}
            className="text-field"
            placeholder="you@example.com"
          />
          {errors.email && <span className="mt-1.5 block text-[11px] text-[#9d291f]">{errors.email}</span>}
        </label>

        <label className="block">
          <span className="field-label">Message</span>
          <textarea
            name="message"
            value={message}
            onChange={(event) => setMessage(event.currentTarget.value)}
            rows={6}
            maxLength={4000}
            required
            aria-invalid={Boolean(errors.message)}
            className="text-field resize-y"
            placeholder="What can we help with?"
          />
          {errors.message && <span className="mt-1.5 block text-[11px] text-[#9d291f]">{errors.message}</span>}
        </label>

        <label className="newsletter-honeypot" aria-hidden="true">
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>

        {notice && (
          <p className={`border px-4 py-3 text-[12px] leading-relaxed ${isError ? "border-ink/25 bg-paper text-ink" : "border-ink/25 bg-chalk text-ink"}`} role={isError ? "alert" : "status"} aria-live="polite">
            {notice}
          </p>
        )}

        <button type="submit" disabled={busy} className="button-vermilion justify-self-start disabled:cursor-wait disabled:opacity-60">
          {busy ? (
            <>
              <Loader2 size={15} className="animate-spin" aria-hidden="true" /> Sending…
            </>
          ) : (
            <>
              <Send size={15} strokeWidth={1.6} aria-hidden="true" /> Send message
            </>
          )}
        </button>
      </div>
    </form>
  );
}
