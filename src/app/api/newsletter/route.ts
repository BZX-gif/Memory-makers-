import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");
const safeEmail = (value: unknown) => typeof value === "string" ? value.trim().toLowerCase() : "";
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const htmlEscape = (value: string) => value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]!);
const genericResponse = () => NextResponse.json({ message: "If that address can be added, a confirmation email is on its way. Please check your inbox." }, { status: 202, headers: { "Cache-Control": "no-store" } });

export async function POST(request: NextRequest) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.NEWSLETTER_FROM_EMAIL;
  const admin = getSupabaseAdminClient();
  if (!admin || !apiKey || !from) return NextResponse.json({ error: "Email sign-up isn’t connected just yet." }, { status: 503 });

  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Check the email address and try again." }, { status: 400 }); }
  // A quiet honeypot response keeps bots from learning whether real addresses exist.
  if (typeof body.website === "string" && body.website.trim()) return genericResponse();
  const email = safeEmail(body.email);
  if (body.consent !== true || email.length > 254 || !emailPattern.test(email)) return NextResponse.json({ error: "Enter a valid email and tick the consent box." }, { status: 400 });

  const confirmationToken = randomBytes(32).toString("hex");
  const unsubscribeToken = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString();
  const { data: outcome, error: dbError } = await admin.rpc("request_newsletter_confirmation", {
    p_email: email,
    p_confirmation_token_hash: hash(confirmationToken),
    p_confirmation_expires_at: expiresAt,
    p_unsubscribe_token_hash: hash(unsubscribeToken),
    p_consent_version: "newsletter-v1",
  });
  if (dbError || typeof outcome !== "string") return NextResponse.json({ error: "We couldn’t start that sign-up. Please try again later." }, { status: 503 });
  if (outcome !== "pending") return genericResponse();

  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin).replace(/\/$/, "");
  const confirmUrl = `${base}/newsletter/confirm/?token=${confirmationToken}`;
  const unsubscribeUrl = `${base}/newsletter/unsubscribe/?token=${unsubscribeToken}`;
  const confirmLink = htmlEscape(confirmUrl);
  const unsubscribeLink = htmlEscape(unsubscribeUrl);
  let sent = false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: [email],
        subject: "Confirm your Memory Makers updates",
        text: `Please confirm your Memory Makers email updates by opening this link (valid for 48 hours): ${confirmUrl}\n\nIf you did not request this, ignore this message. To remove this pending request instead, use: ${unsubscribeUrl}`,
        html: `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#14110F"><h1>Keep a little room for the next story.</h1><p>Click below to confirm occasional Memory Makers drop and studio updates. You will not be added until you confirm. This link is valid for 48 hours.</p><p><a href="${confirmLink}" style="display:inline-block;padding:14px 22px;background:#FF5A36;color:#14110F;text-decoration:none;border-radius:24px;font-weight:bold">Confirm email updates</a></p><p>If you did not request this, you can ignore the email. To remove this pending request, <a href="${unsubscribeLink}">cancel it here</a>.</p></div>`,
      }),
      signal: AbortSignal.timeout(10000),
    });
    sent = response.ok;
  } catch { sent = false; }
  if (!sent) return NextResponse.json({ error: "We couldn’t send the confirmation email. Please try again in a minute." }, { status: 503 });
  return genericResponse();
}
