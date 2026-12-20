"use client";

import { useEffect, useState } from "react";

type Preference = "confirm" | "unsubscribe";

export function NewsletterPreference({ preference }: { preference: Preference }) {
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const url = new URL(window.location.href);
    const storageKey = `mm-newsletter-${preference}-token`;
    let value = url.searchParams.get("token") ?? "";
    try { value ||= window.sessionStorage.getItem(storageKey) ?? ""; } catch { /* Use the link token directly if storage is unavailable. */ }
    if (/^[a-f0-9]{64}$/i.test(value)) { setToken(value); try { window.sessionStorage.setItem(storageKey, value); } catch { /* The token remains in component state for this visit. */ } }
    else setMessage("This link is missing or malformed. Return to the site and try again.");
    url.searchParams.delete("token");
    window.history.replaceState({}, "", url.toString());
  }, [preference]);

  const submit = async () => {
    if (!token) return;
    setBusy(true); setMessage("");
    try {
      const route = preference === "confirm" ? "confirm" : "unsubscribe";
      const response = await fetch(`/api/newsletter/${route}/`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "This link couldn’t be completed.");
      setComplete(true); setMessage(result.message ?? "Your email preference has been updated.");
      try { window.sessionStorage.removeItem(`mm-newsletter-${preference}-token`); } catch { /* A disabled store must not block the success state. */ }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We couldn’t complete that request. Please try again.");
    } finally { setBusy(false); }
  };

  const confirming = preference === "confirm";
  return <div className="newsletter-preference-page">
    <a className="tag-portal-wordmark" href="/">memory<span>/</span>makers</a>
    <section className="newsletter-preference-card" aria-labelledby="newsletter-preference-heading">
      <p className="newsletter-kicker">A NOTE FROM THE STUDIO</p>
      <h1 id="newsletter-preference-heading">{complete ? (confirming ? "You’re on the list." : "You’re all set.") : (confirming ? "One last little yes." : "Take a quieter inbox.")}</h1>
      <p>{complete ? message : confirming ? "Confirm your address to receive occasional Memory Makers stories and drop notes. Until you choose, you are not subscribed." : "Confirm below to stop future Memory Makers email updates. Your preference will take effect right away."}</p>
      {!complete && token && <button type="button" disabled={busy} onClick={submit}>{busy?(confirming?"Confirming…":"Updating…"):(confirming?"Confirm email updates":"Unsubscribe me")}</button>}
      {message && !complete && <p className="newsletter-preference-message" role="alert">{message}</p>}
      {complete && <a href="/" className="newsletter-back-link">Back to Memory Makers</a>}
    </section>
  </div>;
}
