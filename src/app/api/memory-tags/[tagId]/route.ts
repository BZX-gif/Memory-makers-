import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import type { User } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";
import { hashMemoryTagSecret, isMemoryTagClaimCode, isValidMemoryStoryDate, normalizeMemoryTagId } from "@/lib/memory-tags";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const cleanText = (value: unknown, max: number) => typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max) : "";
const digest = hashMemoryTagSecret;
type RouteContext = { params: Promise<{ tagId: string }> };

async function routeTagId(context: RouteContext) {
  const { tagId } = await context.params;
  return normalizeMemoryTagId(tagId);
}

async function authenticatedUser(request: NextRequest, admin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>) {
  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const { data, error } = await admin.auth.getUser(match[1]);
  return error ? null : data.user;
}

async function ensureOwner(admin: NonNullable<ReturnType<typeof getSupabaseAdminClient>>, user: User) {
  if (!user.email) return { owner: null, error: "Verify an email address before managing a Memory Tag." };
  const displayName = cleanText(user.user_metadata?.full_name, 80) || null;
  const { data, error } = await admin.from("owners").upsert({ auth_user_id: user.id, email: user.email.toLowerCase(), display_name: displayName }, { onConflict: "auth_user_id" }).select("id,auth_user_id,email,display_name").single();
  return error ? { owner: null, error: "Your owner profile couldn’t be prepared. Please try again." } : { owner: data, error: null };
}

export async function GET(request: NextRequest, context: RouteContext) {
  const tagId = await routeTagId(context);
  if (!tagId) return NextResponse.json({ error: "That Memory Tag ID is invalid." }, { status: 400 });
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Memory Tag accounts aren’t connected yet." }, { status: 503 });
  const { data: tag, error } = await admin.from("tags").select("tag_id,garment_reference,current_owner_id,claimed_at,public_timeline").eq("tag_id", tagId).maybeSingle();
  if (error) return NextResponse.json({ error: "Memory Tags are taking a little rest." }, { status: 503 });
  if (!tag) return NextResponse.json({ error: "We couldn’t find that Memory Tag." }, { status: 404 });
  const user = await authenticatedUser(request, admin);
  let isOwner = false;
  if (user && tag.current_owner_id) {
    const { data: owner } = await admin.from("owners").select("id").eq("auth_user_id", user.id).maybeSingle();
    isOwner = owner?.id === tag.current_owner_id;
  }
  if (tag.current_owner_id && !tag.public_timeline && !isOwner) {
    return NextResponse.json({ error: user ? "This is a private Memory Tag." : "Sign in with the current owner’s email to see this private Memory Tag." }, { status: user ? 403 : 401 });
  }
  const { data: stories, error: storiesError } = tag.current_owner_id && (tag.public_timeline || isOwner)
    ? await admin.from("stories").select("id,caption,happened_on,created_at").eq("tag_id", tagId).order("created_at", { ascending: true }).limit(100)
    : { data: [], error: null };
  if (storiesError) return NextResponse.json({ error: "The story timeline couldn’t be loaded." }, { status: 503 });
  return NextResponse.json({ tag: { tagId: tag.tag_id, garmentReference: tag.garment_reference, isClaimed: Boolean(tag.current_owner_id), isOwner, publicTimeline: tag.public_timeline }, stories: stories ?? [] }, { headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
}

export async function POST(request: NextRequest, context: RouteContext) {
  const tagId = await routeTagId(context);
  if (!tagId) return NextResponse.json({ error: "That Memory Tag ID is invalid." }, { status: 400 });
  const admin = getSupabaseAdminClient();
  if (!admin) return NextResponse.json({ error: "Memory Tag accounts aren’t connected yet." }, { status: 503 });
  const user = await authenticatedUser(request, admin);
  if (!user) return NextResponse.json({ error: "Please sign in again to continue." }, { status: 401 });
  let body: Record<string, unknown>;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "That request didn’t come through." }, { status: 400 }); }
  const action = body.action;

  if (action === "claim") {
    const code = typeof body.claimCode === "string" ? body.claimCode.trim().toLowerCase() : "";
    if (!isMemoryTagClaimCode(code)) return NextResponse.json({ error: "Enter the 48-character claim code printed with your tag." }, { status: 400 });
    const { data: tag } = await admin.from("tags").select("tag_id,current_owner_id").eq("tag_id", tagId).maybeSingle();
    if (!tag) return NextResponse.json({ error: "We couldn’t find that Memory Tag." }, { status: 404 });
    if (tag.current_owner_id) return NextResponse.json({ error: "This Memory Tag has already been claimed." }, { status: 409 });
    const { owner, error } = await ensureOwner(admin, user);
    if (!owner) return NextResponse.json({ error }, { status: 400 });
    const { data: claimed, error: claimError } = await admin.from("tags").update({ current_owner_id: owner.id, claimed_at: new Date().toISOString(), claim_code_hash: null }).eq("tag_id", tagId).is("current_owner_id", null).eq("claim_code_hash", digest(code)).select("tag_id").maybeSingle();
    if (claimError) return NextResponse.json({ error: "We couldn’t complete that claim. Please try again." }, { status: 503 });
    if (!claimed) return NextResponse.json({ error: "That code is incorrect or this tag was just claimed." }, { status: 409 });
    return NextResponse.json({ message: "Memory Tag claimed. Its story is yours to keep." }, { status: 201 });
  }

  const { owner, error: ownerError } = await ensureOwner(admin, user);
  if (!owner) return NextResponse.json({ error: ownerError }, { status: 400 });
  const { data: tag } = await admin.from("tags").select("tag_id,current_owner_id").eq("tag_id", tagId).maybeSingle();
  if (!tag) return NextResponse.json({ error: "We couldn’t find that Memory Tag." }, { status: 404 });
  if (tag.current_owner_id !== owner.id) return NextResponse.json({ error: "Only the current owner can change this Memory Tag." }, { status: 403 });

  if (action === "story") {
    const caption = cleanText(body.caption, 500);
    const hasDate = typeof body.happenedOn === "string" && body.happenedOn.trim() !== "";
    if (!caption) return NextResponse.json({ error: "Write a short story first (up to 500 characters)." }, { status: 400 });
    if (hasDate && !isValidMemoryStoryDate(body.happenedOn)) return NextResponse.json({ error: "Choose a valid date between 1900 and 2100." }, { status: 400 });
    const happenedOn = hasDate && isValidMemoryStoryDate(body.happenedOn) ? body.happenedOn : null;
    const { error: insertError } = await admin.from("stories").insert({ tag_id: tagId, owner_id: owner.id, caption, happened_on: happenedOn });
    if (insertError) return NextResponse.json({ error: "Your story couldn’t be saved just yet." }, { status: 503 });
    return NextResponse.json({ message: "Your story has been added to this Memory Tag." }, { status: 201 });
  }

  if (action === "visibility") {
    const publicTimeline = body.publicTimeline === true;
    const { error: updateError } = await admin.from("tags").update({ public_timeline: publicTimeline }).eq("tag_id", tagId).eq("current_owner_id", owner.id);
    if (updateError) return NextResponse.json({ error: "The timeline setting couldn’t be saved." }, { status: 503 });
    return NextResponse.json({ publicTimeline });
  }

  if (action === "transfer-create") {
    const recipientEmail = cleanText(body.recipientEmail, 254).toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail) || recipientEmail === user.email?.toLowerCase()) return NextResponse.json({ error: "Enter a different, valid recipient email." }, { status: 400 });
    const token = randomBytes(32).toString("hex");
    await admin.from("memory_tag_transfers").update({ status: "cancelled" }).eq("tag_id", tagId).eq("from_owner_id", owner.id).eq("status", "pending");
    const { error: insertError } = await admin.from("memory_tag_transfers").insert({ tag_id: tagId, from_owner_id: owner.id, recipient_email: recipientEmail, token_hash: digest(token), expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() });
    if (insertError) return NextResponse.json({ error: "The transfer invite couldn’t be created." }, { status: 503 });
    const base = (process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin).replace(/\/$/, "");
    return NextResponse.json({ inviteUrl: `${base}/memory-tag/${encodeURIComponent(tagId)}?transfer=${token}`, message: "Invite created. Copy the private link and send it to the recipient. It expires in seven days." }, { status: 201, headers: { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } });
  }

  if (action === "transfer-accept") {
    const token = cleanText(body.token, 64).toLowerCase();
    if (!/^[a-f0-9]{64}$/.test(token) || !user.email) return NextResponse.json({ error: "That transfer link is invalid." }, { status: 400 });
    const { error: transferError } = await admin.rpc("accept_memory_tag_transfer", { p_token_hash: digest(token), p_recipient_email: user.email.toLowerCase(), p_new_owner_id: owner.id });
    if (transferError) return NextResponse.json({ error: "This transfer link is invalid, expired, or addressed to another email." }, { status: 409 });
    return NextResponse.json({ message: "The Memory Tag and its story have been passed to you." });
  }

  return NextResponse.json({ error: "That Memory Tag action isn’t supported." }, { status: 400 });
}
