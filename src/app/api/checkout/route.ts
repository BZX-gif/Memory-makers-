import { NextResponse } from "next/server";
import { getCatalogue, getSizeOptions, getSoldOutSizes, isFullySoldOut } from "@/lib/products";
import { createShopifyCheckoutUrl, isShopifyConfigured } from "@/lib/shopify";
import { calculateOrderTotals, MAX_LINE_QUANTITY, shippingForSubtotal } from "@/lib/pricing";
import { siteUrl } from "@/config/store";
import { getDisplayTitle } from "@/lib/utils";
import type { Product } from "@/types";

/**
 * HOSTED CHECKOUT HANDOFF.
 *
 * Option A — Shopify: cart lines become a Shopify Cart and the customer is
 * redirected to Shopify's hosted checkout (payments, taxes, shipping, order
 * emails all handled by Shopify).
 *
 * Option B — Stripe: a Stripe Checkout Session is created from the local JSON
 * catalogue with app-computed shipping; Stripe collects payment and emails
 * the receipt.
 *
 * Neither configured → 503 with a clear demo-mode message. No payment data
 * ever touches this server beyond the redirect.
 */

interface CheckoutRequestBody {
  items?: Array<{ slug?: unknown; size?: unknown; color?: unknown; quantity?: unknown }>;
  note?: unknown;
}

const MAX_LINES = 30;

interface ValidatedLine {
  slug: string;
  size: string;
  color: string;
  quantity: number;
  product: Product;
}

async function validateBody(body: CheckoutRequestBody): Promise<{ lines: ValidatedLine[]; note: string } | { error: string }> {
  if (!Array.isArray(body.items) || body.items.length === 0) return { error: "Your bag is empty." };
  if (body.items.length > MAX_LINES) return { error: "Too many different pieces in one checkout." };

  const catalogue = await getCatalogue();
  const lines: ValidatedLine[] = [];

  for (const raw of body.items) {
    if (typeof raw?.slug !== "string" || typeof raw?.size !== "string" || typeof raw?.color !== "string") {
      return { error: "A bag entry is malformed." };
    }
    const quantity = typeof raw.quantity === "number" ? Math.floor(raw.quantity) : 0;
    if (quantity < 1 || quantity > MAX_LINE_QUANTITY) return { error: "Invalid quantity in your bag." };

    const product = catalogue.find((candidate) => candidate.slug === raw.slug);
    if (!product) return { error: `A piece in your bag (“${raw.slug}”) is no longer available.` };
    if (isFullySoldOut(product)) return { error: `“${getDisplayTitle(product.name)}” is sold out.` };
    if (!getSizeOptions(product).includes(raw.size)) return { error: `“${getDisplayTitle(product.name)}” does not offer size ${raw.size}.` };
    if (getSoldOutSizes(product).includes(raw.size)) return { error: `Size ${raw.size} of “${getDisplayTitle(product.name)}” is sold out.` };
    if (!product.availableColors.some((color) => color.name === raw.color)) {
      return { error: `Colour ${raw.color} is no longer available for “${getDisplayTitle(product.name)}”.` };
    }
    if (product.price == null) return { error: `The price of “${getDisplayTitle(product.name)}” is still to be confirmed.` };

    lines.push({ slug: product.slug, size: raw.size, color: raw.color, quantity, product });
  }

  const note = typeof body.note === "string" ? body.note.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 500) : "";
  return { lines, note };
}

/* ------------------------------------------------------------------ */
/* Option B — Stripe Checkout Session                                  */
/* ------------------------------------------------------------------ */

function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY?.trim());
}

async function createStripeCheckoutSession(lines: ValidatedLine[], note: string): Promise<string> {
  const secretKey = process.env.STRIPE_SECRET_KEY!.trim();
  const subtotal = calculateOrderTotals(
    lines.map((line) => ({ quantity: line.quantity, price: line.product.price ?? 0 })),
  ).subtotal;
  const shipping = shippingForSubtotal(subtotal);
  const shippingRateIds = (process.env.STRIPE_SHIPPING_RATE_IDS ?? "")
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set("success_url", `${siteUrl}/cart/complete/?session_id={CHECKOUT_SESSION_ID}`);
  form.set("cancel_url", `${siteUrl}/cart/`);
  form.set("shipping_address_collection[countries][]", "IN");
  if (process.env.STRIPE_AUTOMATIC_TAX === "true") form.set("automatic_tax[enabled]", "true");
  if (note) {
    form.set("metadata[note]", note);
    form.set("metadata[cart_note]", note);
  }
  form.set("metadata[cart_source]", "memory-makers-local-catalogue");

  lines.forEach((line, index) => {
    const unitAmount = Math.round((line.product.price ?? 0) * 100); // INR → paise
    form.set(`line_items[${index}][quantity]`, String(line.quantity));
    form.set(`line_items[${index}][price_data][currency]`, "inr");
    form.set(`line_items[${index}][price_data][unit_amount]`, String(unitAmount));
    form.set(
      `line_items[${index}][price_data][product_data][name]`,
      `${getDisplayTitle(line.product.name)} — ${line.size} / ${line.color}`,
    );
    const image = line.product.images[0];
    if (image) form.set(`line_items[${index}][price_data][product_data][images][]`, image.startsWith("http") ? image : `${siteUrl}${image}`);
  });

  if (shippingRateIds.length > 0) {
    // Preferred: rates configured as Stripe Shipping Rates in the dashboard.
    shippingRateIds.forEach((id, index) => form.set(`shipping_options[${index}][shipping_rate]`, id));
  } else {
    // Fallback: one app-computed rate (free above the threshold, flat fee below).
    form.set("shipping_options[0][id]", shipping > 0 ? "standard-shipping" : "free-shipping");
    form.set("shipping_options[0][display_name]", shipping > 0 ? "Standard shipping" : "Free shipping");
    form.set("shipping_options[0][amount]", String(shipping * 100));
    form.set("shipping_options[0][currency]", "inr");
  }

  const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });
  const session = (await response.json()) as { url?: string; error?: { message?: string } };
  if (!response.ok || !session.url) {
    throw new Error(session.error?.message ?? "Stripe could not start the checkout.");
  }
  return session.url;
}

/* ------------------------------------------------------------------ */

export async function POST(request: Request) {
  let body: CheckoutRequestBody;
  try {
    body = (await request.json()) as CheckoutRequestBody;
  } catch {
    return NextResponse.json({ error: "Invalid checkout request." }, { status: 400 });
  }

  const validated = await validateBody(body);
  if ("error" in validated) return NextResponse.json({ error: validated.error }, { status: 400 });

  const { lines, note } = validated;

  // Option A: Shopify hosted checkout.
  if (isShopifyConfigured()) {
    try {
      const url = await createShopifyCheckoutUrl(
        lines.map((line) => ({ slug: line.slug, size: line.size, color: line.color, quantity: line.quantity })),
        note,
      );
      return NextResponse.json({ url, provider: "shopify" });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Shopify checkout could not be started." },
        { status: 502 },
      );
    }
  }

  // Option B: Stripe Checkout.
  if (stripeConfigured()) {
    try {
      const url = await createStripeCheckoutSession(lines, note);
      return NextResponse.json({ url, provider: "stripe" });
    } catch (error) {
      return NextResponse.json(
        { error: error instanceof Error ? error.message : "Stripe checkout could not be started." },
        { status: 502 },
      );
    }
  }

  // Demo mode: honest stop before payment.
  return NextResponse.json(
    {
      error:
        "Checkout is not connected yet. Add Shopify (SHOPIFY_STORE_DOMAIN + SHOPIFY_STOREFRONT_TOKEN) or Stripe (STRIPE_SECRET_KEY) keys to take live payments — see the README.",
      code: "checkout-not-configured",
    },
    { status: 503 },
  );
}
