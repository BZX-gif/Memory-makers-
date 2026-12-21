import { getLocalCatalogue } from "@/lib/products";
import type { CartItem, Product, ProductColor } from "@/types";
import { clampQuantity } from "@/lib/utils";
import { MAX_LINE_QUANTITY } from "@/lib/pricing";
import { getMaxQuantity, getProductImage, getSizeOptions, getSoldOutSizes, isFullySoldOut } from "@/lib/products";

export const CART_STORAGE_KEY = "memory-makers:cart:v1";
export const CART_NOTE_STORAGE_KEY = "memory-makers:cart-note:v1";
export const ORDER_STORAGE_PREFIX = "memory-makers:order:";

export function cartItemKey(productId: string, size: string, colorName: string) {
  return `${productId}::${size}::${colorName}`;
}

export function createCartItem(
  product: Product,
  size: string,
  color: ProductColor,
  quantity = 1,
): CartItem | null {
  const verifiedColor = product.availableColors.find((candidate) => candidate.name === color.name);
  const price = product.price;
  if (
    typeof price !== "number" ||
    !Number.isFinite(price) ||
    price < 0 ||
    isFullySoldOut(product) ||
    !getSizeOptions(product).includes(size) ||
    getSoldOutSizes(product).includes(size) ||
    !verifiedColor ||
    !product.images[0]
  ) {
    return null;
  }

  const maxQuantity = getMaxQuantity(product);

  return {
    key: cartItemKey(product.id, size, verifiedColor.name),
    productId: product.id,
    slug: product.slug,
    name: product.name,
    // Catalogue price, not a value supplied by the browser or the caller.
    price,
    compareAtPrice: product.compareAtPrice ?? price,
    maxQuantity,
    image: getProductImage(product, verifiedColor.name),
    size,
    color: verifiedColor,
    quantity: clampQuantity(quantity, maxQuantity),
  };
}

/** Rebuild persisted items from trusted catalogue data; ignore malformed entries. */
export function normalizeCartItems(value: unknown, catalogue: Product[] = getLocalCatalogue()): CartItem[] {
  if (!Array.isArray(value)) return [];
  const normalized: CartItem[] = [];

  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") continue;
    const raw = candidate as Record<string, unknown>;
    if (typeof raw.productId !== "string" || typeof raw.size !== "string") continue;

    const product = catalogue.find((item) => item.id === raw.productId);
    const rawColor = raw.color as Record<string, unknown> | undefined;
    if (!product || !rawColor || typeof rawColor.name !== "string") continue;

    const item = createCartItem(
      product,
      raw.size,
      { name: rawColor.name, hex: typeof rawColor.hex === "string" ? rawColor.hex : "" },
      typeof raw.quantity === "number" ? raw.quantity : 1,
    );
    if (!item) continue;

    const existing = normalized.find((entry) => entry.key === item.key);
    if (existing) {
      existing.quantity = clampQuantity(existing.quantity + item.quantity, existing.maxQuantity);
    } else {
      normalized.push(item);
    }
  }

  return normalized;
}

/**
 * Stock is configured per product, not per colour. This returns how many more
 * pieces of that product the bag may still hold across every variant.
 */
export function remainingStockForProduct(items: CartItem[], productId: string, maxQuantity: number) {
  const inBag = items
    .filter((item) => item.productId === productId)
    .reduce((total, item) => total + item.quantity, 0);
  return Math.max(0, maxQuantity - inBag);
}

export type CartAction =
  | { type: "add"; item: CartItem }
  | { type: "remove"; key: string }
  | { type: "update"; key: string; quantity: number }
  | { type: "clear" }
  | { type: "hydrate"; items: CartItem[] };

export function cartReducer(state: CartItem[], action: CartAction): CartItem[] {
  switch (action.type) {
    case "add": {
      const existing = state.find((item) => item.key === action.item.key);
      if (!existing) return [...state, action.item];
      return state.map((item) =>
        item.key === action.item.key
          ? { ...item, quantity: clampQuantity(item.quantity + action.item.quantity, item.maxQuantity) }
          : item,
      );
    }
    case "remove":
      return state.filter((item) => item.key !== action.key);
    case "update":
      return state.map((item) => {
        if (item.key !== action.key) return item;
        const otherVariants = state
          .filter((entry) => entry.productId === item.productId && entry.key !== item.key)
          .reduce((total, entry) => total + entry.quantity, 0);
        const ceiling = Math.max(1, item.maxQuantity - otherVariants);
        return { ...item, quantity: clampQuantity(action.quantity, ceiling) };
      });
    case "clear":
      return [];
    case "hydrate":
      return action.items;
    default:
      return state;
  }
}

export function readStoredCart(storage: Storage, catalogue: Product[] = getLocalCatalogue()): CartItem[] {
  try {
    const raw = storage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return [];
    return normalizeCartItems((parsed as { items?: unknown }).items, catalogue);
  } catch {
    return [];
  }
}

/** The free-text note the customer attaches to their bag at checkout. */
export function readStoredCartNote(storage: Storage): string {
  try {
    return (storage.getItem(CART_NOTE_STORAGE_KEY) ?? "").slice(0, 500);
  } catch {
    return "";
  }
}

export function writeStoredCartNote(storage: Storage, note: string) {
  try {
    const trimmed = note.slice(0, 500);
    if (trimmed) storage.setItem(CART_NOTE_STORAGE_KEY, trimmed);
    else storage.removeItem(CART_NOTE_STORAGE_KEY);
  } catch {
    // Storage can be unavailable; the in-memory note still works.
  }
}

export { MAX_LINE_QUANTITY };
