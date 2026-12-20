import { products } from "@/data/products";
import type { CartItem, CustomMemoryDesign, Product, ProductColor } from "@/types";
import { clampQuantity } from "@/lib/utils";
import { MAX_LINE_QUANTITY, originalUnitPrice, productSizePrice, unitPrice } from "@/lib/pricing";
import { getMaxQuantity, getProductImage, getSizeOptions, isProductSoldOut } from "@/lib/products";

export const CART_STORAGE_KEY = "memory-makers:cart:v1";
export const BUY_NOW_STORAGE_KEY = "memory-makers:buy-now:v1";
export const ORDER_STORAGE_PREFIX = "memory-makers:order:";

export const CUSTOM_MEMORY_PRODUCT_ID = "mm-custom-memory-tee";
export const CUSTOM_MEMORY_IMAGE = "/images/custom-memory-tee.svg";

export function cartItemKey(productId: string, size: string, colorName: string) {
  return `${productId}::${size}::${colorName}`;
}

export function createCustomMemoryCartItem(design: CustomMemoryDesign, color: ProductColor, size = "M", quantity = 1): CartItem | null {
  const text = String(design.text ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
  const year = Number(design.year);
  const tagNumber = String(design.tagNumber ?? "").trim();
  if (!text || !["S", "M", "L", "XL", "XXL"].includes(size) || !Number.isInteger(year) || year < 1900 || year > 2100 || !/^MM-\d{4}$/.test(tagNumber) || !/^#[0-9a-f]{6}$/i.test(color.hex)) return null;
  const safeColor = { name: String(color.name).slice(0, 32), hex: color.hex.toUpperCase() };
  const key = `${cartItemKey(CUSTOM_MEMORY_PRODUCT_ID, size, safeColor.name)}::${tagNumber}`;
  return {
    key,
    productId: CUSTOM_MEMORY_PRODUCT_ID,
    slug: "make-your-memory",
    name: `Your Memory Tee · ${text}`,
    price: unitPrice({ productId: CUSTOM_MEMORY_PRODUCT_ID, size }),
    compareAtPrice: originalUnitPrice({ productId: CUSTOM_MEMORY_PRODUCT_ID, size }),
    maxQuantity: MAX_LINE_QUANTITY,
    image: CUSTOM_MEMORY_IMAGE,
    size,
    color: safeColor,
    quantity: clampQuantity(quantity, MAX_LINE_QUANTITY),
    customization: { text, year, tagNumber },
  };
}

export function createCartItem(
  product: Product,
  size: string,
  color: ProductColor,
  quantity = 1,
): CartItem | null {
  const verifiedColor = product.availableColors.find((candidate) => candidate.name === color.name);
  if (
    isProductSoldOut(product) ||
    !getSizeOptions(product).includes(size) ||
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
    // Store policy price, not a value supplied by the browser or the caller.
    price: productSizePrice(product.id, size),
    compareAtPrice: originalUnitPrice({ productId: product.id, size }),
    maxQuantity,
    image: getProductImage(product, verifiedColor.name),
    size,
    color: verifiedColor,
    quantity: clampQuantity(quantity, maxQuantity),
  };
}

/** Rebuild persisted items from trusted catalogue data; ignore malformed entries. */
export function normalizeCartItems(value: unknown, catalogue: Product[] = products): CartItem[] {
  if (!Array.isArray(value)) return [];
  const normalized: CartItem[] = [];

  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") continue;
    const raw = candidate as Record<string, unknown>;
    if (typeof raw.productId !== "string") continue;
    if (raw.productId === CUSTOM_MEMORY_PRODUCT_ID) {
      const rawColor = raw.color as Record<string, unknown> | undefined;
      const rawDesign = raw.customization as Record<string, unknown> | undefined;
      if (!rawColor || typeof rawColor.name !== "string" || typeof rawColor.hex !== "string" || !rawDesign) continue;
      const custom = createCustomMemoryCartItem({ text: String(rawDesign.text ?? ""), year: Number(rawDesign.year), tagNumber: String(rawDesign.tagNumber ?? "") }, { name: rawColor.name, hex: rawColor.hex }, typeof raw.size === "string" ? raw.size : "", typeof raw.quantity === "number" ? raw.quantity : 1);
      if (!custom) continue;
      const existing = normalized.find((entry) => entry.key === custom.key);
      if (existing) existing.quantity = clampQuantity(existing.quantity + custom.quantity, existing.maxQuantity);
      else normalized.push(custom);
      continue;
    }
    if (typeof raw.size !== "string") continue;

    const product = catalogue.find((item) => item.id === raw.productId);
    const rawColor = raw.color as Record<string, unknown> | undefined;
    if (!product || !rawColor || typeof rawColor.name !== "string") continue;

    const item = createCartItem(
      product,
      raw.size,
      { name: rawColor.name, hex: "" },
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

export function readStoredCart(storage: Storage, catalogue: Product[] = products): CartItem[] {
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

export function readStoredBuyNow(storage: Storage, catalogue: Product[] = products): CartItem | null {
  try {
    const raw = storage.getItem(BUY_NOW_STORAGE_KEY);
    if (!raw) return null;
    return normalizeCartItems([JSON.parse(raw)], catalogue)[0] ?? null;
  } catch {
    return null;
  }
}
