import { ORIGINAL_UNIT_PRICE, UNIT_PRICE } from "@/lib/pricing";
import { formatINR } from "@/lib/utils";

/**
 * Frequently asked questions — every answer repeats a fact the store can
 * stand behind. Where the business has not confirmed something yet (exact
 * return window, shipping days), the answer says exactly that and points at
 * the placeholder the owner will replace.
 */
export interface FaqEntry {
  question: string;
  answer: string;
}

export const faqs: FaqEntry[] = [
  {
    question: "How do I pay?",
    answer:
      "Buying happens on WhatsApp: checkout prepares your order message and opens the chat — you review it and press Send, and the team confirms availability and payment with you. No card details are ever entered on this site. A card / UPI option (Shopify or Stripe) is also available if you prefer to pay online.",
  },
  {
    question: "How much does a tee cost?",
    answer: `Every tee sells for ${formatINR(UNIT_PRICE)}, shown next to its ${formatINR(ORIGINAL_UNIT_PRICE)} MRP struck through. ${"Shipping is free on every order."} Prices shown on each product page are the prices you pay at checkout.`,
  },
  {
    question: "How do sizes work?",
    answer:
      "Each tee offers S to XXL. Sizes marked sold out cannot be added to the bag. Measure a tee you already love and compare it with the size guide — verified garment measurements will be published as [YOUR SIZE CHART]. If you are between sizes, size up.",
  },
  {
    question: "When will my order arrive?",
    answer:
      "Orders ship in [YOUR DAYS] working days. You will receive tracking by email the moment your tees leave the studio.",
  },
  {
    question: "What is your return or exchange policy?",
    answer:
      "Easy returns and exchanges within [YOUR RETURN WINDOW] — see Shipping & Returns for the full policy, including how to start a return from your order email.",
  },
  {
    question: "What is the Memory Tag?",
    answer:
      "Every tee ships with a Memory Tag label sewn into the seam — the brand's promise that the piece is made to be kept, passed on and remembered. [YOUR TAG DETAILS]",
  },
  {
    question: "Are the product photos real?",
    answer:
      "Yes. The catalogue uses the supplied studio photographs of the actual garments, shown unchanged. Promotional text printed inside some photographs is part of the image and is not a verified specification of material, fit or stock.",
  },
  {
    question: "What does 'ONLY 5 LEFT' mean?",
    answer:
      "It is the owner's manual catalogue count for that design, and the bag will not let you order more pieces than that count. It is not a live warehouse feed and it is not a countdown — the number changes only when the owner updates the catalogue.",
  },
  {
    question: "Is my information stored anywhere?",
    answer:
      "Your bag and any note you write stay in your browser's local storage until you check out. Checkout itself happens on the payment provider's hosted page. The footer sign-up and contact form send your details only to the services configured by the store — see the privacy note for the full picture.",
  },
];
