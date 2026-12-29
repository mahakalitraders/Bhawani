import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { SearchBar } from "@/components/storefront/search-bar";
import { ROUTES } from "@/lib/constants";
import { searchProducts, getCategories } from "@/lib/data/storefront";
import { applyCatalogueQuery, distinctBrands, parseCatalogueParams } from "@/lib/catalogue-query";
import { CatalogueToolbar, CataloguePagination } from "@/components/catalogue/catalogue-toolbar";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { RecentSearches } from "@/components/catalogue/recent-searches";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Search" };

type Params = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function SearchPage({ searchParams }: Params) {
  const raw = await searchParams;
  // Old category links (?category=slug) now live on the category route.
  const legacyCategory = Array.isArray(raw.category) ? raw.category[0] : raw.category;
  if (legacyCategory) redirect(ROUTES.category(legacyCategory));

  const filters = parseCatalogueParams(raw);
  const hasQuery = filters.q.length > 0;

  const [results, cats] = await Promise.all([
    hasQuery ? searchProducts(filters.q) : Promise.resolve([]),
    hasQuery ? Promise.resolve([]) : getCategories(),
  ]);
  const brands = distinctBrands(results);
  const result = applyCatalogueQuery(results, filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">
        {hasQuery ? <>Results for “{filters.q}”</> : "Search the catalogue"}
      </h1>
      <p className="mt-1 text-sm text-ink-500">Search by product name, brand, SKU or keyword.</p>
      <div className="mt-4 max-w-2xl">
        <SearchBar autoFocus={!hasQuery} />
      </div>

      {hasQuery ? (
        <div className="mt-6">
          <CatalogueToolbar base={ROUTES.search} filters={filters} brands={brands} total={result.total} />
          <div className="mt-5">
            <ProductGrid
              products={result.items}
              emptyVariant="search"
              emptyTitle={filters.brand || filters.availability === "in-stock" ? "No products match these filters" : undefined}
              emptyMessage={
                filters.brand || filters.availability === "in-stock"
                  ? "Try clearing a filter to see more results."
                  : undefined
              }
            />
          </div>
          <CataloguePagination base={ROUTES.search} filters={filters} page={result.page} pageCount={result.pageCount} />
        </div>
      ) : (
        <>
          {cats.length > 0 ? (
            <section className="mt-6" aria-labelledby="browse-cats">
              <h2 id="browse-cats" className="text-sm font-bold text-ink-800">Browse categories</h2>
              <ul className="mt-2 flex flex-wrap gap-2">
                {cats.map((c) => (
                  <li key={c.id}>
                    <Link href={ROUTES.category(c.slug)} className="inline-flex rounded-full bg-purple-50 px-3.5 py-1.5 text-xs font-bold text-purple-800 ring-1 ring-purple-100 hover:bg-purple-100">
                      {c.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <RecentSearches currentQuery="" />
        </>
      )}

      {hasQuery ? <RecentSearches currentQuery={filters.q} /> : null}
    </div>
  );
}
