export const PRODUCT_CATEGORIES = [
  "Graphic Tees",
  "Graphic Polos",
  "Stand-Collar Tees",
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export interface ProductColor {
  /** Descriptive label and approximate swatch for a pictured colour. */
  name: string;
  hex: string;
  /** A gallery image of this colour, when one exists. */
  image?: string;
}

export interface Product {
  id: string;
  slug: string;
  /** Use an explicitly marked sample label until the owner supplies a name. */
  name: string;
  description: string;
  /** Selling price in INR (from the catalogue or Shopify). */
  price: number | null;
  /** Original MRP, if supplied. Display only, never a total. */
  compareAtPrice: number | null;
  images: string[];
  category: ProductCategory;
  /** Size options offered for this piece (Shopify "Size" option or local JSON). */
  availableSizes: string[];
  /** Sizes configured as sold out; the UI disables them. */
  soldOutSizes?: string[];
  /** Colours offered for this piece; recolours the drawn tee and swaps photos. */
  availableColors: ProductColor[];
  featured: boolean;
  /** false = unavailable; true = available; null = availability to confirm. */
  inStock: boolean | null;
  /**
   * Owner-configured units available for this product. Manual catalogue
   * limit, not live warehouse inventory. null = not tracked (Shopify owns
   * inventory when connected).
   */
  stock: number | null;
  /** Optional scarcity label override, e.g. "LIMITED DROP". */
  stockLabel?: string | null;
  details: string[];
}

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  /** Persisted display price; totals always use the pricing module. */
  price: number;
  compareAtPrice: number;
  /** Maximum quantity of this variant allowed by the configured stock. */
  maxQuantity: number;
  image: string;
  size: string;
  color: ProductColor;
  quantity: number;
}

/* ---------------------------------- WhatsApp checkout handoff ---------- */

export interface CheckoutCustomer {
  fullName: string;
  mobile: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  instructions: string;
}

export type CheckoutErrors = Partial<Record<keyof CheckoutCustomer, string>>;

/** Browser-local handoff draft behind /order/[reference]. */
export interface OrderDraft {
  reference: string;
  createdAt: string;
  source: "cart";
  customer: CheckoutCustomer;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  message: string;
}
