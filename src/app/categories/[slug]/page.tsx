import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getCategories, getCategoryBySlug, getProductsByCategory, getSubcategories } from "@/lib/data/storefront";
import { applyCatalogueQuery, distinctBrands, parseCatalogueParams } from "@/lib/catalogue-query";
import { ROUTES } from "@/lib/constants";
import { CatalogueToolbar, CataloguePagination } from "@/components/catalogue/catalogue-toolbar";
import { ProductGrid } from "@/components/catalogue/product-grid";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const cat = await getCategoryBySlug(slug);
  return { title: cat ? cat.name : "Category not found" };
}

export default async function CategoryPage({ params, searchParams }: Params) {
  const { slug } = await params;
  const filters = parseCatalogueParams(await searchParams);
  const [cat, allCats] = await Promise.all([getCategoryBySlug(slug), getCategories()]);
  if (!cat) notFound();

  // Subcategory chips, plus products from this category and its direct children.
  const subs = await getSubcategories(cat.id);
  const slugs = [cat.slug, ...subs.map((s) => s.slug)];
  const batches = await Promise.all(slugs.map((s) => getProductsByCategory(s)));
  const seen = new Set<string>();
  const all = batches.flat().filter((p) => (seen.has(p.id) ? false : (seen.add(p.id), true)));

  const brands = distinctBrands(all);
  const result = applyCatalogueQuery(all, filters);
  const base = ROUTES.category(cat.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-500">
        <ol className="flex items-center gap-1.5">
          <li><Link href={ROUTES.home} className="hover:text-brand-700">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href={ROUTES.categories} className="hover:text-brand-700">Categories</Link></li>
          <li aria-hidden>/</li>
          <li className="text-ink-800" aria-current="page">{cat.name}</li>
        </ol>
      </nav>

      <header className="mt-4 flex items-center gap-4 rounded-3xl bg-gradient-to-r from-purple-50 via-white to-brand-50 p-5 ring-1 ring-ink-100 sm:p-7">
        {cat.imageUrl ? (
          <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl bg-white sm:h-20 sm:w-20">
            <Image src={cat.imageUrl} alt="" fill sizes="80px" className="object-cover" />
          </span>
        ) : null}
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">{cat.name}</h1>
          <p className="mt-1 text-sm text-ink-500">Wholesale range for retailers · Cash on Delivery</p>
        </div>
      </header>

      {subs.length > 0 ? (
        <nav aria-label="Subcategories" className="mt-5">
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {subs.map((s) => (
              <li key={s.id} className="shrink-0">
                <Link href={ROUTES.category(s.slug)} className="inline-flex whitespace-nowrap rounded-full bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-800 ring-1 ring-purple-100 hover:bg-purple-100">
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-6 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-6">
        <aside aria-label="All categories" className="hidden lg:block">
          <nav className="sticky top-28 rounded-2xl border border-ink-100 bg-white p-3 shadow-card">
            <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-ink-400">Categories</p>
            <ul className="space-y-0.5">
              {allCats.map((c) => (
                <li key={c.id}>
                  <Link
                    href={ROUTES.category(c.slug)}
                    aria-current={c.slug === cat.slug ? "page" : undefined}
                    className={c.slug === cat.slug
                      ? "block rounded-xl bg-brand-600 px-3 py-2 text-sm font-bold text-white"
                      : "block rounded-xl px-3 py-2 text-sm font-semibold text-ink-700 hover:bg-brand-50 hover:text-brand-700"}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="min-w-0">
        <div className="mt-6 lg:mt-0">
        <CatalogueToolbar base={base} filters={filters} brands={brands} total={result.total} />
        </div>

      <div className="mt-5">
        <ProductGrid
          products={result.items}
          emptyVariant="category"
          emptyTitle={filters.brand || filters.availability === "in-stock" ? "No products match these filters" : undefined}
          emptyMessage={filters.brand || filters.availability === "in-stock" ? "Try clearing a filter to see more products." : undefined}
        />
      </div>

      <CataloguePagination base={base} filters={filters} page={result.page} pageCount={result.pageCount} />
        </div>
      </div>
    </div>
  );
}
