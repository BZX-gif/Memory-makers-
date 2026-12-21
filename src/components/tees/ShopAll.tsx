"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { TeeCard } from "./TeeCard";
import {
  PRICE_BANDS,
  collectColors,
  collectSizes,
  filterProducts,
  type ProductSortOption,
} from "@/lib/products";
import type { Product } from "@/types";

const sortOptions: Array<{ value: ProductSortOption; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

type PriceBand = (typeof PRICE_BANDS)[number]["value"];

interface ShopAllProps {
  catalogue: Product[];
  initialCategory?: string | null;
}

/** The /tees grid with colour, size and price filters plus sorting. */
export function ShopAll({ catalogue, initialCategory }: ShopAllProps) {
  const router = useRouter();
  const [colors, setColors] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const [priceBand, setPriceBand] = useState<PriceBand | null>(null);
  const [sort, setSort] = useState<ProductSortOption>("newest");
  const [category, setCategory] = useState<string>(initialCategory ?? "All");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const colorOptions = useMemo(() => collectColors(catalogue), [catalogue]);
  const sizeOptions = useMemo(() => collectSizes(catalogue), [catalogue]);
  const categories = useMemo(() => ["All", ...new Set(catalogue.map((product) => product.category))], [catalogue]);

  const visible = useMemo(
    () =>
      filterProducts(catalogue, {
        category: category as Product["category"] | "All",
        colors,
        sizes,
        priceBand,
        sort,
      }),
    [catalogue, colors, sizes, priceBand, sort, category],
  );

  const toggle = (list: string[], value: string, setter: (next: string[]) => void) =>
    setter(list.includes(value) ? list.filter((entry) => entry !== value) : [...list, value]);

  const clearAll = () => {
    setColors([]);
    setSizes([]);
    setPriceBand(null);
    setCategory("All");
    router.replace("/tees/", { scroll: false });
  };

  const activeCount = colors.length + sizes.length + (priceBand ? 1 : 0) + (category !== "All" ? 1 : 0);

  return (
    <div className="frame pb-20 sm:pb-28">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-ink/20 pb-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          {categories.map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => {
                setCategory(entry);
                const params = new URLSearchParams();
                if (entry !== "All") params.set("category", entry);
                const suffix = params.toString();
                router.replace(suffix ? `/tees/?${suffix}` : "/tees/", { scroll: false });
              }}
              aria-pressed={category === entry}
              className={`min-h-10 rounded-full border px-4 text-[10px] font-semibold uppercase tracking-[0.1em] transition-colors ${
                category === entry ? "border-ink bg-ink text-chalk" : "border-ink/25 text-muted hover:border-ink hover:text-ink"
              }`}
            >
              {entry}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="min-h-10 rounded-full border border-ink/25 px-4 text-[10px] font-semibold uppercase tracking-[0.1em] lg:hidden"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            Filters {activeCount > 0 && `(${activeCount})`}
          </button>
          <label className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted">
            Sort
            <select
              value={sort}
              onChange={(event) => setSort(event.currentTarget.value as ProductSortOption)}
              className="min-h-10 rounded-full border border-ink/25 bg-chalk px-4 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>{option.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div className={`mt-6 gap-10 ${filtersOpen ? "grid" : "hidden lg:grid"} lg:grid-cols-[220px_1fr]`}>
        <aside className="space-y-7 lg:sticky lg:top-32 lg:h-fit" aria-label="Product filters">
          <fieldset>
            <legend className="eyebrow mb-3 text-muted">Colour</legend>
            <div className="flex flex-wrap gap-2">
              {colorOptions.map((option) => {
                const active = colors.includes(option.name);
                return (
                  <button
                    key={option.name}
                    type="button"
                    onClick={() => toggle(colors, option.name, setColors)}
                    aria-pressed={active}
                    className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                      active ? "border-ink bg-ink text-chalk" : "border-ink/25 text-muted hover:border-ink hover:text-ink"
                    }`}
                  >
                    <span className="h-3.5 w-3.5 rounded-full border border-ink/30" style={{ backgroundColor: option.hex }} />
                    {option.name}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mb-3 text-muted">Size</legend>
            <div className="flex flex-wrap gap-2">
              {sizeOptions.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => toggle(sizes, option, setSizes)}
                  aria-pressed={sizes.includes(option)}
                  className={`min-h-10 min-w-[44px] rounded-full border px-3 text-[11px] font-semibold transition-colors ${
                    sizes.includes(option) ? "border-ink bg-ink text-chalk" : "border-ink/25 text-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="eyebrow mb-3 text-muted">Price</legend>
            <div className="flex flex-col gap-2">
              {PRICE_BANDS.map((band) => (
                <button
                  key={band.value}
                  type="button"
                  onClick={() => setPriceBand(priceBand === band.value ? null : band.value)}
                  aria-pressed={priceBand === band.value}
                  className={`min-h-10 rounded-full border px-4 text-left text-[11px] font-semibold transition-colors ${
                    priceBand === band.value ? "border-ink bg-ink text-chalk" : "border-ink/25 text-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {band.label}
                </button>
              ))}
            </div>
          </fieldset>

          {activeCount > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="inline-flex min-h-10 items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted underline underline-offset-4 hover:text-ink"
            >
              <X size={13} aria-hidden="true" /> Clear filters
            </button>
          )}
        </aside>

        <section aria-label="Products">
          <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted" role="status">
            {visible.length} {visible.length === 1 ? "tee" : "tees"}
          </p>
          {visible.length === 0 ? (
            <div className="border border-dashed border-ink/30 px-6 py-16 text-center">
              <p className="font-serif text-3xl italic">nothing matches — yet.</p>
              <p className="mt-3 text-sm text-muted">Try clearing a filter and looking again.</p>
              <button type="button" onClick={clearAll} className="button-light mt-6">Clear filters</button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-10 sm:gap-x-5 lg:grid-cols-3 xl:grid-cols-4">
              {visible.map((product) => (
                <TeeCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
