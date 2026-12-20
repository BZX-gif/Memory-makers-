import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hash = (value: string) => createHash("sha256").update(value).digest("hex");

export async function POST(request: Request) {
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Email preferences aren’t connected." }, { status: 503 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "That preference link isn’t valid." }, { status: 400 }); }
  const token = typeof body.token === "string" ? body.token.trim().toLowerCase() : "";
  if (!/^[a-f0-9]{64}$/.test(token)) return NextResponse.json({ error: "That preference link isn’t valid." }, { status: 400 });
  const { data, error } = await admin.from("newsletter_subscribers").update({ status: "unsubscribed", confirmation_token_hash: null, confirmation_expires_at: null, unsubscribed_at: new Date().toISOString() }).eq("unsubscribe_token_hash", hash(token)).in("status", ["pending", "confirmed"]).select("email").maybeSingle();
  if (error) return NextResponse.json({ error: "We couldn’t update that preference just yet." }, { status: 503 });
  if (!data) return NextResponse.json({ message: "No active subscription was found for that link." }, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json({ message: "You’re unsubscribed. No further newsletter updates will be sent." }, { headers: { "Cache-Control": "no-store" } });
}
