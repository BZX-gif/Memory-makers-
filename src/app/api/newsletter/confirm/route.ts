import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function POST(request: Request) {
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Email sign-up isn’t connected." }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "That confirmation link isn’t valid." }, { status: 400 }); }
  const token = typeof body.token === "string" ? body.token.trim().toLowerCase() : "";
  if (!/^[a-f0-9]{64}$/.test(token)) return NextResponse.json({ error: "That confirmation link isn’t valid or has expired." }, { status: 400 });
  const now = new Date().toISOString();
  const { data, error } = await admin.from("newsletter_subscribers").update({ status: "confirmed", confirmation_token_hash: null, confirmation_expires_at: null, confirmed_at: now }).eq("confirmation_token_hash", hash(token)).eq("status", "pending").gt("confirmation_expires_at", now).select("email").maybeSingle();
  if (error) return NextResponse.json({ error: "We couldn’t confirm this email just yet." }, { status: 503 });
  if (!data) return NextResponse.json({ error: "That confirmation link has expired or was already used. You can sign up again from the footer." }, { status: 410 });
  return NextResponse.json({ message: "You’re confirmed. Thank you for keeping a little room for the next story." }, { headers: { "Cache-Control": "no-store" } });
}
