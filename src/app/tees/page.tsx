import type { Metadata } from "next";
import { ShopAll } from "@/components/tees/ShopAll";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCatalogue } from "@/lib/products";
import { itemListSchema, pageMetadata, priceLine } from "@/lib/seo";

interface TeesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

/** Filtered views (?category=) stay transient states of one canonical page. */
export async function generateMetadata({ searchParams }: TeesPageProps): Promise<Metadata> {
  const params = await searchParams;
  const filtered = Boolean(params.category);
  return pageMetadata({
    path: "/tees",
    title: "Shop All Tees",
    description: `Every Memory Makers tee in one place — graphic tees, polos and stand-collar styles. ${priceLine()} Pick your colour and size, then check out securely.`,
    image: "/images/products/real/photo_1_2026-11-05_14-26-42.jpg",
    imageAlt: "Graphic T-shirt from the MEMORY MAKERS collection",
    imageWidth: 960,
    imageHeight: 1280,
    noindex: filtered,
  });
}

export default async function TeesPage({ searchParams }: TeesPageProps) {
  const params = await searchParams;
  const catalogue = await getCatalogue();
  const categoryParam = typeof params.category === "string" ? params.category : null;

  return (
    <>
      <JsonLd data={[itemListSchema(catalogue, "All tees", "/tees")]} />
      <header className="frame pb-8 pt-12 sm:pb-10 sm:pt-16">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <p className="eyebrow text-muted">The catalogue / {catalogue.length} designs</p>
            <h1 className="mt-5 text-[clamp(4rem,9vw,9rem)] font-black uppercase leading-[0.82] tracking-tightest">
              All <span className="font-serif font-normal normal-case italic tracking-normal">tees.</span>
            </h1>
          </div>
          <p className="max-w-sm text-sm leading-7 text-muted">
            Graphic tees, polos and stand-collar styles, photographed as they are. Filter by colour, size and price — then
            order on WhatsApp or check out online. {priceLine()}
          </p>
        </div>
      </header>
      <ShopAll catalogue={catalogue} initialCategory={categoryParam} />
    </>
  );
}
