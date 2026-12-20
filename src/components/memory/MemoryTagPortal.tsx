"use client";

import { useCallback, useEffect, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";

type TagPayload = { tag: { tagId: string; garmentReference: string | null; isClaimed: boolean; isOwner: boolean; publicTimeline: boolean }; stories: Array<{ id: string; caption: string; happened_on: string | null; created_at: string }> };

export function MemoryTagPortal({ tagId }: { tagId: string }) {
  const [client, setClient] = useState<SupabaseClient | null>(null);
  const [configured, setConfigured] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [tag, setTag] = useState<TagPayload | null>(null);
  const [loadError, setLoadError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [claimCode, setClaimCode] = useState("");
  const [caption, setCaption] = useState("");
  const [happenedOn, setHappenedOn] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [inviteUrl, setInviteUrl] = useState("");
  const [transferToken, setTransferToken] = useState("");

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    setClient(supabase);
    setConfigured(Boolean(supabase));
    if (!supabase) return;
    void supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => setSession(nextSession));
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get("transfer") ?? "";
    if (/^[a-f0-9]{64}$/i.test(token)) setTransferToken(token);
  }, []);

  const loadTag = useCallback(async () => {
    setLoadError("");
    try {
      const response = await fetch(`/api/memory-tags/${encodeURIComponent(tagId)}`, { headers: session ? { Authorization: `Bearer ${session.access_token}` } : {}, cache: "no-store" });
      const result = await response.json();
      if (!response.ok) { setTag(null); setLoadError(result.error ?? "This Memory Tag couldn’t be loaded."); return; }
      setTag(result as TagPayload);
    } catch {
      setTag(null);
      setLoadError("We couldn’t connect to this Memory Tag. Please try again.");
    }
  }, [tagId, session]);

  useEffect(() => { void loadTag(); }, [loadTag]);

  useEffect(() => {
    if (!session || !transferToken || !window.location.search.includes("transfer=")) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("transfer");
    window.history.replaceState({}, "", url.toString());
  }, [session, transferToken]);

  const request = async (action: string, payload: Record<string, unknown>) => {
    if (!session) { setMessage("Sign in with your email first."); return null; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch(`/api/memory-tags/${encodeURIComponent(tagId)}`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` }, body: JSON.stringify({ action, ...payload }) });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? "That request couldn’t be completed."); return null; }
      setMessage(result.message ?? "Saved.");
      await loadTag();
      return result as Record<string, unknown>;
    } catch {
      setMessage("We couldn’t connect just now. Please try again.");
      return null;
    } finally { setBusy(false); }
  };

  const signIn = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!client || !email.trim()) return;
    setBusy(true); setMessage("");
    const { error } = await client.auth.signInWithOtp({ email: email.trim(), options: { emailRedirectTo: window.location.href } });
    setBusy(false);
    if (error) setMessage("We couldn’t send a sign-in link. Check Supabase Auth settings and try again.");
    else setEmailSent(true);
  };

  const claim = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await request("claim", { claimCode: claimCode.trim() });
    if (result) { setClaimCode(""); await loadTag(); }
  };

  const addStory = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await request("story", { caption, happenedOn: happenedOn || null });
    if (result) { setCaption(""); setHappenedOn(""); }
  };

  const createTransfer = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = await request("transfer-create", { recipientEmail });
    if (result && typeof result.inviteUrl === "string") setInviteUrl(result.inviteUrl);
  };

  const acceptTransfer = async () => {
    const result = await request("transfer-accept", { token: transferToken });
    if (result) { setTransferToken(""); await loadTag(); }
  };

  const toggleVisibility = () => { if (tag) void request("visibility", { publicTimeline: !tag.tag.publicTimeline }); };

  const copyInvite = async () => {
    try { await navigator.clipboard.writeText(inviteUrl); setMessage("Private transfer link copied. Send it directly to the recipient."); }
    catch { setMessage("Copy the link from the field and send it directly to the recipient."); }
  };

  return <section className="memory-tag-portal" aria-labelledby="memory-tag-title">
    <a className="tag-portal-wordmark" href="/">memory<span>/</span>makers</a>
    <div className="tag-portal-card">
      <p className="tag-portal-kicker">THE STORY INSIDE</p>
      <h1 id="memory-tag-title">Memory Tag</h1>
      <p className="tag-portal-id">{tagId}</p>
      {tag?.tag.garmentReference && <p className="tag-portal-reference">{tag.tag.garmentReference}</p>}
      {loadError && !transferToken && <p className="tag-portal-message" role="status">{loadError}</p>}
      {!configured && <p className="tag-portal-message" role="status">Owner accounts need Supabase URL and anon key configured. See the setup guide.</p>}

      {!session && configured && <section className="tag-login-panel" aria-labelledby="tag-login-heading">
        <h2 id="tag-login-heading">Keep your story yours.</h2>
        <p>Sign in with a private email link to claim a tag, add a story, or continue a handover.</p>
        {emailSent ? <p className="tag-portal-message" role="status">Check your inbox for a sign-in link. The link should bring you back here.</p> : <form onSubmit={signIn} className="tag-portal-form"><label htmlFor="tag-owner-email">Your email</label><input id="tag-owner-email" type="email" autoComplete="email" required value={email} onChange={(event)=>setEmail(event.currentTarget.value)} placeholder="you@example.com"/><button type="submit" disabled={busy}>{busy?"Sending…":"Email me a sign-in link"}</button></form>}
      </section>}

      {session && <div className="tag-account-bar"><span>Signed in as <b>{session.user.email}</b></span><button type="button" onClick={()=>{void client?.auth.signOut();setTag(null);setMessage("");}}>Sign out</button></div>}
      {session && transferToken && <section className="tag-transfer-accept" aria-labelledby="transfer-heading"><h2 id="transfer-heading">A story is being passed on</h2><p>This private invite only works when signed in as the email it was sent to.</p><button type="button" onClick={acceptTransfer} disabled={busy}>{busy?"Checking invite…":"Accept Memory Tag"}</button></section>}

      {tag?.tag.isClaimed && tag.tag.isOwner && <section className="tag-owner-tools" aria-labelledby="tag-owner-heading">
        <h2 id="tag-owner-heading">Your tag, your chapter.</h2>
        <p>Every story stays with the garment when you pass it on.</p>
        <button className="tag-visibility-toggle" type="button" onClick={toggleVisibility} aria-pressed={tag.tag.publicTimeline} disabled={busy}>{tag.tag.publicTimeline?"Public timeline · tap to make private":"Private timeline · tap to make public"}</button>
        <form className="tag-portal-form" onSubmit={addStory}><label htmlFor="tag-story-caption">Add a memory</label><textarea id="tag-story-caption" maxLength={500} required value={caption} onChange={(event)=>setCaption(event.currentTarget.value)} placeholder="A moment, person or place to remember…"/><label htmlFor="tag-story-date">When did it happen? <span>Optional</span></label><input id="tag-story-date" type="date" value={happenedOn} onChange={(event)=>setHappenedOn(event.currentTarget.value)}/><button type="submit" disabled={busy}>{busy?"Saving…":"Add to this tag"}</button></form>
        <form className="tag-portal-form tag-transfer-form" onSubmit={createTransfer}><label htmlFor="tag-transfer-email">Pass this Memory Tag on</label><p>The recipient signs in with this exact email. The private invite expires in seven days.</p><input id="tag-transfer-email" type="email" autoComplete="email" required value={recipientEmail} onChange={(event)=>setRecipientEmail(event.currentTarget.value)} placeholder="recipient@example.com"/><button type="submit" disabled={busy}>{busy?"Preparing…":"Create a transfer link"}</button>{inviteUrl&&<div className="tag-invite-output"><label htmlFor="tag-invite-link">Private invitation link</label><input id="tag-invite-link" readOnly value={inviteUrl}/><button type="button" onClick={copyInvite}>Copy invite</button></div>}</form>
      </section>}

      {tag && !tag.tag.isClaimed && session && <form className="tag-portal-form tag-claim-form" onSubmit={claim}><h2>Claim this Memory Tag</h2><p>Enter the one-time code supplied with the original garment. Only its current owner can claim it.</p><label htmlFor="tag-claim-code">One-time claim code</label><input id="tag-claim-code" autoComplete="one-time-code" maxLength={48} minLength={48} pattern="[A-Fa-f0-9]{48}" required value={claimCode} onChange={(event)=>setClaimCode(event.currentTarget.value)} placeholder="48-character code"/><button type="submit" disabled={busy}>{busy?"Claiming…":"Claim this tag"}</button></form>}

      {tag?.tag.isClaimed && <section className="tag-timeline" aria-labelledby="tag-timeline-heading"><h2 id="tag-timeline-heading">A story, kept.</h2>{tag.stories.length?tag.stories.map((story)=><article key={story.id}><p>{story.caption}</p>{story.happened_on&&<time dateTime={story.happened_on}>{new Date(`${story.happened_on}T00:00:00`).toLocaleDateString("en-IN",{year:"numeric",month:"long",day:"numeric"})}</time>}</article>):<p className="tag-empty-story">{tag.tag.isOwner?"No memories added yet. Your first one starts here.":"This tag’s story is just beginning."}</p>}</section>}
      {message && <p className="tag-portal-message" role="status">{message}</p>}
      <p className="tag-portal-footnote">A real tag must be registered before it can be claimed. Claim codes are one-time and never shown on a public timeline.</p>
    </div>
  </section>;
}
