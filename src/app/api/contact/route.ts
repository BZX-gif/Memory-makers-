import { NextResponse } from "next/server";

/**
 * CONTACT FORM → EMAIL TO THE CLIENT.
 *
 * Simple honeypot-validated contact form that emails the store owner through
 * Resend when RESEND_API_KEY + CONTACT_TO_EMAIL are configured. Without keys
 * it answers 503 with a clear setup message — no data is stored anywhere.
 */

interface ContactBody {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  website?: unknown; // honeypot
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(request: Request) {
  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 120) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
  const message = typeof body.message === "string" ? body.message.replace(/\r\n/g, "\n").trim().slice(0, 4000) : "";
  const honeypot = typeof body.website === "string" ? body.website.trim() : "";

  if (honeypot) return NextResponse.json({ ok: true }); // silently drop bots
  if (name.length < 2) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
  if (!EMAIL_PATTERN.test(email)) return NextResponse.json({ error: "Please add a valid email address." }, { status: 400 });
  if (message.length < 10) return NextResponse.json({ error: "Please write a slightly longer message." }, { status: 400 });

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const to = process.env.CONTACT_TO_EMAIL?.trim();
  const from = process.env.CONTACT_FROM_EMAIL?.trim();

  if (!apiKey || !to || !from) {
    return NextResponse.json(
      {
        error:
          "The contact form is not connected yet. Configure RESEND_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL (see .env.example).",
        code: "contact-not-configured",
      },
      { status: 503 },
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: email,
      subject: `Memory Makers website — message from ${name}`,
      text: `${message}\n\n— ${name}\n${email}`,
    }),
  });

  if (!response.ok) {
    const detail = (await response.json().catch(() => null)) as { message?: string } | null;
    return NextResponse.json(
      { error: detail?.message ?? "The message could not be sent right now. Please try again shortly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
