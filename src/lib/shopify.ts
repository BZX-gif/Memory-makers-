import type { Product, ProductCategory, ProductColor } from "@/types";

/**
 * SHOPIFY STOREFRONT API ADAPTER (Option A of the commerce stack).
 *
 * Reads products and creates hosted checkouts against a Shopify store using
 * the public Storefront API — no Shopify SDK required, just fetch. All keys
 * live in environment variables (.env.example); nothing is committed.
 *
 * When SHOPIFY_STORE_DOMAIN / SHOPIFY_STOREFRONT_TOKEN are absent the app
 * falls back to the local JSON catalogue in src/data/products.ts and Stripe
 * (or demo mode) handles checkout, so the site always builds and runs.
 */

const DEFAULT_API_VERSION = "2025-07";

export function getShopifyConfig() {
  const domain = process.env.SHOPIFY_STORE_DOMAIN?.trim().replace(/^https?:\/\//, "").replace(/\/$/, "");
  const token = process.env.SHOPIFY_STOREFRONT_TOKEN?.trim();
  if (!domain || !token) return null;
  return {
    domain,
    token,
    apiVersion: process.env.SHOPIFY_API_VERSION?.trim() || DEFAULT_API_VERSION,
    endpoint: `https://${domain}/api/${process.env.SHOPIFY_API_VERSION?.trim() || DEFAULT_API_VERSION}/graphql.json`,
  };
}

export function isShopifyConfigured() {
  return getShopifyConfig() !== null;
}

async function shopifyFetch<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const config = getShopifyConfig();
  if (!config) throw new Error("Shopify is not configured.");
  const response = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": config.token,
    },
    body: JSON.stringify({ query, variables }),
    // Product data changes rarely; revalidate within the Next data cache.
    next: { revalidate: 300 },
  });
  if (!response.ok) throw new Error(`Shopify responded with ${response.status}.`);
  const payload = (await response.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (payload.errors?.length) throw new Error(payload.errors.map((error) => error.message).join("; "));
  if (!payload.data) throw new Error("Shopify returned an empty payload.");
  return payload.data;
}

/* ------------------------------------------------------------------ */
/* Colour name → swatch fallback (Shopify has no native hex values)    */
/* ------------------------------------------------------------------ */

const COLOR_HEX: Record<string, string> = {
  black: "#171716",
  white: "#f5f2ea",
  cream: "#f3ebdd",
  natural: "#e9e2d3",
  ivory: "#f1ead8",
  red: "#cc1824",
  "dark red": "#92262d",
  maroon: "#7a1f24",
  orange: "#e8721c",
  yellow: "#e9af13",
  lime: "#d9f24a",
  green: "#3f6b3a",
  olive: "#454a31",
  teal: "#2c7a72",
  blue: "#2f5fd0",
  "light blue": "#91c9e6",
  navy: "#1e2a4a",
  purple: "#8a7cff",
  lavender: "#c6addd",
  pink: "#e88bb5",
  grey: "#a3a4a5",
  gray: "#a3a4a5",
  "light grey": "#c5c5c3",
  "light gray": "#c5c5c3",
  brown: "#6b4a2f",
  beige: "#d8c9a8",
};

export function colorHexFor(name: string): string {
  return COLOR_HEX[name.trim().toLowerCase()] ?? "#8a857c";
}

const CATEGORY_BY_LABEL: Record<string, ProductCategory> = {
  "graphic tees": "Graphic Tees",
  "graphic polos": "Graphic Polos",
  "stand-collar tees": "Stand-Collar Tees",
  "stand collar tees": "Stand-Collar Tees",
  tees: "Graphic Tees",
  polos: "Graphic Polos",
};

function mapCategory(...candidates: Array<string | null | undefined>): ProductCategory {
  for (const candidate of candidates) {
    const mapped = candidate ? CATEGORY_BY_LABEL[candidate.trim().toLowerCase()] : undefined;
    if (mapped) return mapped;
  }
  return "Graphic Tees";
}

/* ------------------------------------------------------------------ */
/* Product query                                                       */
/* ------------------------------------------------------------------ */

interface ShopifyImage {
  url: string;
  altText: string | null;
}

interface ShopifyVariant {
  id: string;
  title: string;
  price: { amount: string; currencyCode: string };
  availableForSale: boolean;
  selectedOptions: Array<{ name: string; value: string }>;
}

interface ShopifyProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  tags: string[];
  productType: string;
  featuredImage: ShopifyImage | null;
  images: { nodes: ShopifyImage[] };
  options: Array<{ name: string; values: string[] }>;
  variants: { nodes: ShopifyVariant[] };
}

const PRODUCTS_QUERY = /* GraphQL */ `
  query MemoryMakersProducts($first: Int!) {
    products(first: $first) {
      nodes {
        id
        handle
        title
        description
        tags
        productType
        featuredImage { url altText }
        images(first: 12) { nodes { url altText } }
        options { name values }
        variants(first: 100) {
          nodes {
            id
            title
            price { amount currencyCode }
            availableForSale
            selectedOptions { name value }
          }
        }
      }
    }
  }
`;

function moneyToNumber(amount: string): number | null {
  const value = Number.parseFloat(amount);
  return Number.isFinite(value) ? Math.round(value) : null;
}

function mapShopifyProduct(raw: ShopifyProduct): Product {
  const images = raw.images.nodes.map((image) => image.url);
  if (raw.featuredImage && !images.includes(raw.featuredImage.url)) {
    images.unshift(raw.featuredImage.url);
  }

  const sizeOption = raw.options.find((option) => option.name.toLowerCase() === "size");
  const colorOption = raw.options.find((option) => option.name.toLowerCase() === "color" || option.name.toLowerCase() === "colour");

  const availableSizes = sizeOption ? [...sizeOption.values] : [];

  const availableColors: ProductColor[] = colorOption
    ? colorOption.values.map((value) => ({
        name: value,
        hex: colorHexFor(value),
      }))
    : [{ name: "Default", hex: colorHexFor(raw.title), ...(images[0] ? { image: images[0] } : {}) }];

  const prices = raw.variants.nodes.map((variant) => moneyToNumber(variant.price.amount)).filter((value): value is number => value !== null);
  const price = prices.length > 0 ? Math.min(...prices) : null;
  const anyAvailable = raw.variants.nodes.some((variant) => variant.availableForSale);
  const allUnavailable = raw.variants.nodes.length > 0 && !anyAvailable;

  const soldOutSizes = new Set<string>();
  if (sizeOption) {
    for (const value of sizeOption.values) {
      const variantsForSize = raw.variants.nodes.filter((candidate) =>
        candidate.selectedOptions.some((option) => option.name.toLowerCase() === "size" && option.value === value),
      );
      if (variantsForSize.length > 0 && variantsForSize.every((candidate) => !candidate.availableForSale)) {
        soldOutSizes.add(value);
      }
    }
  }

  return {
    id: raw.id,
    slug: raw.handle,
    name: raw.title,
    description: raw.description,
    price,
    compareAtPrice: price !== null ? Math.round(price * 2) : null,
    images: images.length > 0 ? images : ["/images/custom-memory-tee.svg"],
    category: mapCategory(raw.productType, raw.tags.find((tag) => CATEGORY_BY_LABEL[tag.toLowerCase()])),
    availableSizes,
    soldOutSizes: [...soldOutSizes],
    availableColors,
    featured: raw.tags.some((tag) => tag.toLowerCase() === "featured"),
    inStock: allUnavailable ? false : true,
    // Shopify owns inventory when connected.
    stock: null,
    details: raw.description ? [raw.description] : [],
  };
}

/**
 * Fetch the live Shopify catalogue. Returns null when Shopify is not
 * configured or the request fails, so callers can fall back to local JSON.
 */
export async function fetchShopifyProducts(): Promise<Product[] | null> {
  if (!isShopifyConfigured()) return null;
  try {
    const data = await shopifyFetch<{ products: { nodes: ShopifyProduct[] } }>(PRODUCTS_QUERY, { first: 100 });
    return data.products.nodes.map(mapShopifyProduct);
  } catch (error) {
    console.warn("[shopify] falling back to the local catalogue:", error instanceof Error ? error.message : error);
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Hosted checkout (Cart API → Shopify-hosted checkout URL)            */
/* ------------------------------------------------------------------ */

interface ShopifyCheckoutItem {
  slug: string;
  size: string;
  color: string;
  quantity: number;
}

const PRODUCT_BY_HANDLE_QUERY = /* GraphQL */ `
  query MemoryMakersProduct($handle: String!) {
    product(handle: $handle) {
      id
      handle
      options { name values }
      variants(first: 100) {
        nodes {
          id
          title
          availableForSale
          selectedOptions { name value }
        }
      }
    }
  }
`;

const CART_CREATE_MUTATION = /* GraphQL */ `
  mutation MemoryMakersCartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl }
      userErrors { field message }
    }
  }
`;

/**
 * Resolve cart lines to Shopify variants and create a hosted checkout.
 * Returns the Shopify-hosted checkout URL the customer completes payment on.
 */
export async function createShopifyCheckoutUrl(items: ShopifyCheckoutItem[], note?: string): Promise<string> {
  const lines: Array<{ merchandiseId: string; quantity: number }> = [];

  for (const item of items) {
    const data = await shopifyFetch<{
      product: {
        variants: { nodes: ShopifyVariant[] };
      } | null;
    }>(PRODUCT_BY_HANDLE_QUERY, { handle: item.slug });

    const variants = data.product?.variants.nodes ?? [];
    const variant = variants.find((candidate) => {
      const sizeMatch = !item.size || candidate.selectedOptions.some((option) => option.name.toLowerCase() === "size" && option.value === item.size);
      const colorMatch =
        !item.color ||
        candidate.selectedOptions.some(
          (option) => (option.name.toLowerCase() === "color" || option.name.toLowerCase() === "colour") && option.value === item.color,
        );
      return sizeMatch && colorMatch;
    });

    if (!variant) throw new Error(`No Shopify variant matches “${item.slug}” (${item.size} / ${item.color}).`);
    if (!variant.availableForSale) throw new Error(`“${item.slug}” is sold out on Shopify.`);
    lines.push({ merchandiseId: variant.id, quantity: item.quantity });
  }

  if (lines.length === 0) throw new Error("Your bag is empty.");

  const data = await shopifyFetch<{
    cartCreate: {
      cart: { id: string; checkoutUrl: string | null } | null;
      userErrors: Array<{ field?: string[]; message: string }>;
    };
  }>(
    CART_CREATE_MUTATION,
    { input: { lines, ...(note?.trim() ? { note: note.trim().slice(0, 500) } : {}) } },
  );

  const result = data.cartCreate;
  if (result.userErrors.length > 0) throw new Error(result.userErrors.map((error) => error.message).join("; "));
  if (!result.cart?.checkoutUrl) throw new Error("Shopify could not create a checkout.");
  return result.cart.checkoutUrl;
}
