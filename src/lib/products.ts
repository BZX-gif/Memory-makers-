import type { Product, ProductCategory } from "@/types";
import { getDisplayTitle, isConfirmedPrice } from "@/lib/utils";
import { MAX_LINE_QUANTITY } from "@/lib/pricing";
import { fetchShopifyProducts, isShopifyConfigured } from "@/lib/shopify";

/**
 * THE SINGLE, SWAPPABLE PRODUCT DATA SOURCE.
 *
 * Everything that needs the catalogue — pages, sitemap, JSON-LD, cart
 * normalisation and checkout validation — imports it from THIS file only.
 *
 *  - Option A (Shopify): when SHOPIFY_STORE_DOMAIN + SHOPIFY_STOREFRONT_TOKEN
 *    are set, `getCatalogue()` serves live Shopify products.
 *  - Option B (local JSON / Stripe): otherwise the owner-edited records in
 *    src/data/products.ts are served. Nothing else stores products.
 *
 * Swap the source by changing only this file (plus the matching env vars).
 */

import { products as localProducts } from "@/data/products";

export { getProductBySlug as getLocalProductBySlug, getRelatedProducts } from "@/data/products";

/** Sync snapshot for the browser cart (normalisation lives in localStorage). */
export function getLocalCatalogue(): Product[] {
  return localProducts;
}

/**
 * The catalogue every server surface renders from.
 * Shopify when configured (and reachable), local JSON otherwise.
 */
export async function getCatalogue(): Promise<Product[]> {
  if (isShopifyConfigured()) {
    const shopifyProducts = await fetchShopifyProducts();
    if (shopifyProducts && shopifyProducts.length > 0) return shopifyProducts;
  }
  return localProducts;
}

/** Resolve one product by slug from the live catalogue. */
export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const catalogue = await getCatalogue();
  return catalogue.find((product) => product.slug === slug);
}

/* ------------------------------------------------------------------ */
/* Shared product helpers (pure, safe on any catalogue)                */
/* ------------------------------------------------------------------ */

/** Default size run offered when a product does not declare its own. */
export const DEFAULT_SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"];

export function getSizeOptions(product: Product) {
  return product.availableSizes.length > 0 ? product.availableSizes : DEFAULT_SIZE_OPTIONS;
}

/** Sizes configured as sold out; the selector disables them. */
export function getSoldOutSizes(product: Product): string[] {
  return product.soldOutSizes ?? [];
}

/** A manually configured stock count of zero is sold out, like inStock: false. */
export function isProductSoldOut(product: Product) {
  return product.inStock === false || (typeof product.stock === "number" && product.stock <= 0);
}

/** True when every size of the product is sold out. */
export function isFullySoldOut(product: Product) {
  if (isProductSoldOut(product)) return true;
  const sizes = getSizeOptions(product);
  const soldOut = new Set(getSoldOutSizes(product));
  return sizes.length > 0 && sizes.every((size) => soldOut.has(size));
}

/**
 * Quantity ceiling for a variant. Uses the owner-configured stock count so a
 * customer can never add more pieces than the catalogue says are available.
 */
export function getMaxQuantity(product: Product) {
  if (isFullySoldOut(product)) return 1;
  if (typeof product.stock === "number" && Number.isFinite(product.stock)) {
    return Math.min(MAX_LINE_QUANTITY, Math.max(1, Math.floor(product.stock)));
  }
  return MAX_LINE_QUANTITY;
}

export type StockTone = "low" | "limited" | "out";

export interface StockScarcity {
  label: string;
  tone: StockTone;
}

/**
 * Tasteful scarcity copy derived from real, configured catalogue values.
 * Never randomly generated and never presented as live warehouse inventory.
 */
export function getStockScarcity(product: Product): StockScarcity | null {
  if (isFullySoldOut(product)) return { label: "SOLD OUT", tone: "out" };

  const override = product.stockLabel?.trim();
  if (override) return { label: override.toUpperCase(), tone: "limited" };

  if (typeof product.stock !== "number" || !Number.isFinite(product.stock)) return null;
  const stock = Math.floor(product.stock);
  if (stock <= 12) return { label: `ONLY ${stock} LEFT`, tone: stock <= 5 ? "low" : "limited" };
  return { label: "LIMITED DROP", tone: "limited" };
}

export function getStockLabel(product: Product) {
  return getStockScarcity(product)?.label ?? null;
}

export function getAvailabilityLabel(product: Product) {
  if (isFullySoldOut(product)) return "Sold out";
  if (product.inStock === true) return "In stock · Free shipping";
  return "Availability to confirm";
}

export function getProductImage(product: Product, colorName?: string) {
  const color = product.availableColors.find((option) => option.name === colorName);
  return color?.image && product.images.includes(color.image) ? color.image : product.images[0];
}

export function getProductImageAlt(product: Product, image: string) {
  const color = product.availableColors.find((option) => option.image === image);
  return `${getDisplayTitle(product.name)}${color ? ` in ${color.name.toLowerCase()}` : ""} — product photograph of the ${product.category.toLowerCase()} piece`;
}

/* ------------------------------------------------------------------ */
/* Filtering & sorting for the /tees grid                              */
/* ------------------------------------------------------------------ */

export type ProductSortOption = "newest" | "price-asc" | "price-desc";

interface ProductFilters {
  category?: ProductCategory | "All";
  query?: string;
  colors?: string[];
  sizes?: string[];
  /** Inclusive price bands in rupees: [min, max]. */
  priceBand?: "under-500" | "500-999" | "1000-plus" | null;
  availableOnly?: boolean;
  sort?: ProductSortOption;
}

export const PRICE_BANDS = [
  { value: "under-500" as const, label: "Under ₹500", min: 0, max: 499 },
  { value: "500-999" as const, label: "₹500 – ₹999", min: 500, max: 999 },
  { value: "1000-plus" as const, label: "₹1,000 and up", min: 1000, max: Number.POSITIVE_INFINITY },
];

/** Shared, testable catalogue filtering. Unknown prices always sort last. */
export function filterProducts(catalogue: Product[], filters: ProductFilters = {}) {
  const { category = "All", query = "", colors = [], sizes = [], priceBand = null, availableOnly = false, sort = "newest" } = filters;
  const searchWords = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const band = priceBand ? PRICE_BANDS.find((candidate) => candidate.value === priceBand) : null;
  // Preserve catalogue order so "newest" reflects the source's own ordering.
  const order = new Map(catalogue.map((product, index) => [product.id, index]));

  return catalogue
    .filter((product) => category === "All" || product.category === category)
    .filter((product) => !availableOnly || (product.inStock === true && !isFullySoldOut(product)))
    .filter((product) => {
      if (colors.length === 0) return true;
      return product.availableColors.some((color) => colors.includes(color.name));
    })
    .filter((product) => {
      if (sizes.length === 0) return true;
      const options = getSizeOptions(product);
      const soldOut = new Set(getSoldOutSizes(product));
      return sizes.some((size) => options.includes(size) && !soldOut.has(size));
    })
    .filter((product) => {
      if (!band || !isConfirmedPrice(product.price)) return !band;
      return product.price >= band.min && product.price <= band.max;
    })
    .filter((product) => {
      const text = [product.id, product.name, product.description, product.category, ...product.details, ...product.availableColors.map((color) => color.name)]
        .join(" ")
        .toLocaleLowerCase();
      return searchWords.every((word) => text.includes(word));
    })
    .sort((a, b) => {
      if (sort === "price-asc" || sort === "price-desc") {
        const aPriced = isConfirmedPrice(a.price);
        const bPriced = isConfirmedPrice(b.price);
        if (aPriced !== bPriced) return aPriced ? -1 : 1;
        if (aPriced && bPriced) {
          const difference = (a.price as number) - (b.price as number);
          if (difference) return sort === "price-asc" ? difference : -difference;
        }
        return a.name.localeCompare(b.name);
      }
      return (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
    });
}

/** Every colour name present in a catalogue, for the filter chips. */
export function collectColors(catalogue: Product[]): Array<{ name: string; hex: string }> {
  const colors = new Map<string, string>();
  for (const product of catalogue) {
    for (const color of product.availableColors) {
      if (!colors.has(color.name)) colors.set(color.name, color.hex);
    }
  }
  return [...colors.entries()].map(([name, hex]) => ({ name, hex }));
}

/** Every size present in a catalogue, for the filter chips. */
export function collectSizes(catalogue: Product[]): string[] {
  const sizes = new Set<string>();
  for (const product of catalogue) {
    for (const size of getSizeOptions(product)) sizes.add(size);
  }
  const preferred = [...DEFAULT_SIZE_OPTIONS.filter((size) => sizes.has(size))];
  const extras = [...sizes].filter((size) => !DEFAULT_SIZE_OPTIONS.includes(size)).sort();
  return [...preferred, ...extras];
}

export type { ProductCategory };
