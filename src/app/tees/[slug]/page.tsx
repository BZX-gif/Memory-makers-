import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { TeeDetail } from "@/components/tees/TeeDetail";
import { TeeCard } from "@/components/tees/TeeCard";
import { JsonLd } from "@/components/seo/JsonLd";
import { getCatalogue, getProductBySlug } from "@/lib/products";
import { faqs } from "@/data/faq";
import {
  breadcrumbSchema,
  faqPageSchema,
  pageMetadata,
  priceLine,
  productDisplayTitle,
  productSchema,
} from "@/lib/seo";

interface TeePageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 300;

export async function generateStaticParams() {
  const catalogue = await getCatalogue();
  return catalogue.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: TeePageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Tee not found" };

  const title = productDisplayTitle(product);
  const image = product.images[0];
  return pageMetadata({
    path: `/tees/${product.slug}`,
    title: `${title} — ${product.category}`,
    description: `${product.description} ${priceLine()} Choose your colour and size, then order on WhatsApp in a couple of taps.`,
    ...(image ? { image, imageAlt: `${title} — product photograph`, imageWidth: 960, imageHeight: 1280 } : {}),
    keywords: [title, product.category, "anime graphic tee India", "graphic tee online India"],
  });
}

/** Product FAQ subset shown as an accordion (and JSON-LD) on every tee page. */
const productFaqs = faqs.filter((faq) =>
  ["How do sizes work?", "When will my order arrive?", "What is your return or exchange policy?", "What is the Memory Tag?"].includes(faq.question),
);

export default async function TeePage({ params }: TeePageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const catalogue = await getCatalogue();
  // Related tees come from the same live catalogue as this product.
  const related = catalogue
    .filter((candidate) => candidate.id !== product.id)
    .sort((a, b) => {
      const categoryScore = Number(b.category === product.category) - Number(a.category === product.category);
      const featuredScore = Number(b.featured) - Number(a.featured);
      return categoryScore || featuredScore || a.name.localeCompare(b.name);
    })
    .slice(0, 3);
  const title = productDisplayTitle(product);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Shop", path: "/tees" },
    { name: title, path: `/tees/${product.slug}` },
  ];

  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs), productSchema(product), faqPageSchema(productFaqs)]} />

      <div className="frame py-5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[9px] uppercase tracking-[0.13em] text-muted">
          <Link href="/tees/" className="transition-colors hover:text-ink">Shop</Link>
          <span>/</span>
          <Link href={`/tees/?category=${encodeURIComponent(product.category)}`} className="transition-colors hover:text-ink">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-ink">{title}</span>
        </nav>
      </div>

      <TeeDetail key={product.id} product={product} />

      {/* Reviews block — static placeholder, ready for Judge.me / Loox. */}
      <section className="border-t border-ink/15 bg-chalk py-14 sm:py-20" aria-labelledby="reviews-heading">
        <div className="frame">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-ink/20 pb-6">
            <div>
              <p className="eyebrow mb-3 text-muted">Loved out loud</p>
              <h2 id="reviews-heading" className="text-3xl font-semibold uppercase tracking-[-0.05em] sm:text-5xl">
                What people say
              </h2>
            </div>
            <p className="border border-dashed border-ink/40 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted">
              [REPLACE WITH REAL REVIEWS]
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {[1, 2, 3].map((slot) => (
              <figure key={slot} className="border border-ink/15 bg-paper p-6">
                <div className="flex gap-1" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star key={star} size={14} className="fill-ink text-ink" strokeWidth={1.2} />
                  ))}
                </div>
                <blockquote className="mt-4 font-serif text-xl italic leading-snug">
                  “[`YOUR REVIEW ${slot}`]”
                </blockquote>
                <figcaption className="mt-4 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                  [YOUR CUSTOMER NAME] · verified buyer
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ accordion for this product. */}
      <section className="border-t border-ink/15 py-14 sm:py-20" aria-labelledby="product-faq-heading">
        <div className="frame grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="eyebrow text-muted">Before you buy</p>
            <h2 id="product-faq-heading" className="mt-4 text-3xl font-semibold uppercase tracking-[-0.05em] sm:text-4xl">
              Questions, <span className="font-serif font-normal normal-case italic">answered.</span>
            </h2>
            <Link href="/faq/" className="text-link mt-6">All questions</Link>
          </div>
          <div className="lg:col-span-8">
            {productFaqs.map((faq) => (
              <details key={faq.question} className="group border-b border-ink/20 py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[13px] font-semibold uppercase tracking-[0.06em]">
                  {faq.question}
                  <span className="text-lg font-light transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-4 max-w-2xl text-sm leading-7 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="border-t border-ink/15 bg-chalk py-14 sm:py-20" aria-labelledby="related-heading">
          <div className="frame">
            <div className="mb-9 flex items-end justify-between border-b border-ink/20 pb-6">
              <div>
                <p className="eyebrow mb-3 text-muted">Keep looking</p>
                <h2 id="related-heading" className="text-3xl font-semibold uppercase tracking-[-0.05em] sm:text-5xl">
                  You may also like
                </h2>
              </div>
              <Link href="/tees/" className="text-link hidden sm:inline-flex">View all</Link>
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3">
              {related.map((item) => (
                <TeeCard key={item.id} product={item} />
              ))}
            </div>
            <p className="mt-8 text-[10px] uppercase leading-relaxed tracking-[0.13em] text-muted">{priceLine()}</p>
          </div>
        </section>
      )}
    </>
  );
}
