import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const BUCKET = "memory-wall";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map([["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"]]);

function adminClient() {
  const url = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

export async function GET() {
  const supabase = adminClient();
  if (!supabase) return NextResponse.json({ posts: [] }, { headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.from("wall_posts").select("id,caption,year,image_path,created_at").eq("status", "approved").order("created_at", { ascending: false }).limit(36);
  if (error) return NextResponse.json({ error: "The wall is taking a little rest." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  const posts = await Promise.all((data ?? []).map(async (post) => {
    const { data: signed } = await supabase.storage.from(BUCKET).createSignedUrl(post.image_path, 60 * 20);
    return { id: post.id, caption: post.caption, year: String(post.year), imageUrl: signed?.signedUrl };
  }));
  return NextResponse.json({ posts: posts.filter((post) => post.imageUrl) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const supabase = adminClient();
  if (!supabase) return NextResponse.json({ error: "The Memory Wall isn’t connected just yet. Please try again later." }, { status: 503 });
  let form: FormData;
  try { form = await request.formData(); } catch { return NextResponse.json({ error: "That upload didn’t come through. Please try again." }, { status: 400 }); }
  const file = form.get("photo");
  const caption = String(form.get("caption") ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim();
  const year = Number(form.get("year"));
  if (!(file instanceof File) || !ALLOWED.has(file.type) || file.size < 1 || file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Choose a JPEG, PNG, or WebP photo under 5 MB." }, { status: 400 });
  }
  if (!caption || caption.length > 120 || !Number.isInteger(year) || year < 1900 || year > 2100) {
    return NextResponse.json({ error: "Add a caption up to 120 characters and a year between 1900 and 2100." }, { status: 400 });
  }
  const extension = ALLOWED.get(file.type)!;
  const path = `submissions/${new Date().toISOString().slice(0, 10)}/${randomUUID()}.${extension}`;
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, Buffer.from(await file.arrayBuffer()), { contentType: file.type, upsert: false });
  if (uploadError) return NextResponse.json({ error: "We couldn’t save that photo. Please try again later." }, { status: 503 });
  const { error: insertError } = await supabase.from("wall_posts").insert({ caption, year, image_path: path, status: "pending" });
  if (insertError) {
    await supabase.storage.from(BUCKET).remove([path]);
    return NextResponse.json({ error: "We couldn’t save that memory. Please try again later." }, { status: 503 });
  }
  return NextResponse.json({ message: "Your memory is waiting for review." }, { status: 202 });
}
