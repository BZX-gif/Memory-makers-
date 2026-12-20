/**
 * AI STYLING PREVIEWS — homepage look stage only.
 *
 * These are generated model renders of the pieces being worn. They are NOT
 * catalogue photographs and never appear in galleries, the bag, quick view or
 * WhatsApp order messages: every one of those surfaces keeps the supplied,
 * unchanged garment photograph. The stage labels each preview as AI-generated
 * so the visualization is never mistaken for a photo of real stock or a real
 * customer.
 */
export const lookPreviews: Record<string, string> = {
  "mm-real-01": "/images/looks/look-yellow-kakashi.jpg",
  "mm-real-02": "/images/looks/look-lavender-tanjiro-polo.jpg",
  "mm-real-07": "/images/looks/look-skyblue-titan-polo.jpg",
  "mm-real-10": "/images/looks/look-lavender-kanao-tee.jpg",
};

/** Preview image for a product, falling back to its real photograph. */
export function lookImageFor(productId: string, fallback: string): string {
  return lookPreviews[productId] ?? fallback;
}
