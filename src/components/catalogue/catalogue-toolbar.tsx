import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  buildCatalogueHref,
  SORT_OPTIONS,
  type CatalogueFilters,
} from "@/lib/catalogue-query";
import { cn } from "@/lib/utils";

/**
 * Server-rendered filter/sort bar. Every control is a plain link (no client JS),
 * so filters and pagination work with the URL alone and stay shareable.
 */
export function CatalogueToolbar({
  base,
  filters,
  brands,
  total,
}: {
  base: string;
  filters: CatalogueFilters;
  brands: string[];
  total: number;
}) {
  const href = (o: Partial<CatalogueFilters>) => buildCatalogueHref(base, filters, { ...o, page: 1 });
  const chip = (active: boolean) =>
    cn(
      "shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 text-xs font-bold transition",
      active
        ? "border-brand-600 bg-brand-600 text-white"
        : "border-ink-200 bg-white text-ink-700 hover:border-brand-300 hover:text-brand-700",
    );

  return (
    <div className="space-y-3" aria-label="Filter and sort products">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink-600" aria-live="polite">
          {total.toLocaleString("en-IN")} product{total === 1 ? "" : "s"}
        </p>
        <nav aria-label="Sort products" className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-ink-400">Sort</span>
          <div className="flex gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {SORT_OPTIONS.map((o) => (
              <Link
                key={o.value}
                href={href({ sort: o.value })}
                aria-current={filters.sort === o.value ? "true" : undefined}
                className={chip(filters.sort === o.value)}
              >
                {o.label}
              </Link>
            ))}
          </div>
        </nav>
      </div>

      <div className="flex flex-wrap gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Link
          href={href({ availability: filters.availability === "in-stock" ? "all" : "in-stock" })}
          aria-pressed={filters.availability === "in-stock"}
          className={chip(filters.availability === "in-stock")}
        >
          In stock only
        </Link>
        {brands.length > 0 ? (
          <>
            <Link href={href({ brand: "" })} aria-current={!filters.brand ? "true" : undefined} className={chip(!filters.brand)}>
              All brands
            </Link>
            {brands.map((b) => (
              <Link
                key={b}
                href={href({ brand: filters.brand === b ? "" : b })}
                aria-pressed={filters.brand === b}
                className={chip(filters.brand === b)}
              >
                {b}
              </Link>
            ))}
          </>
        ) : null}
      </div>
    </div>
  );
}

export function CataloguePagination({
  base,
  filters,
  page,
  pageCount,
}: {
  base: string;
  filters: CatalogueFilters;
  page: number;
  pageCount: number;
}) {
  if (pageCount <= 1) return null;
  const linkCls =
    "inline-flex h-10 items-center gap-1 rounded-full border border-ink-200 bg-white px-4 text-sm font-bold text-ink-700 hover:border-brand-300 hover:text-brand-700";
  const disabledCls = "inline-flex h-10 items-center gap-1 rounded-full bg-ink-50 px-4 text-sm font-bold text-ink-300";
  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-between gap-3">
      {page > 1 ? (
        <Link href={buildCatalogueHref(base, filters, { page: page - 1 })} className={linkCls} rel="prev">
          <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
        </Link>
      ) : (
        <span className={disabledCls} aria-disabled="true">
          <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
        </span>
      )}
      <span className="text-sm font-semibold text-ink-500">
        Page {page} of {pageCount}
      </span>
      {page < pageCount ? (
        <Link href={buildCatalogueHref(base, filters, { page: page + 1 })} className={linkCls} rel="next">
          Next <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      ) : (
        <span className={disabledCls} aria-disabled="true">
          Next <ChevronRight className="h-4 w-4" aria-hidden />
        </span>
      )}
    </nav>
  );
}
