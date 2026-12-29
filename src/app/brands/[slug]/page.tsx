import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getBrandBySlug, getProductsByBrand } from "@/lib/data/storefront";
import { applyCatalogueQuery, parseCatalogueParams } from "@/lib/catalogue-query";
import { ROUTES } from "@/lib/constants";
import { CatalogueToolbar, CataloguePagination } from "@/components/catalogue/catalogue-toolbar";
import { ProductGrid } from "@/components/catalogue/product-grid";
import { MascotImage } from "@/components/mascot/mascot-image";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  return { title: brand ? brand.name : "Brand not found" };
}

export default async function BrandPage({ params, searchParams }: Params) {
  const { slug } = await params;
  const filters = parseCatalogueParams(await searchParams);
  const brand = await getBrandBySlug(slug);
  if (!brand) notFound();

  const all = await getProductsByBrand(brand.name);
  // Brand-page filters: the brand is fixed, so only sort/availability apply.
  const result = applyCatalogueQuery(all, { ...filters, brand: "" });

  // Categories this brand appears in, as shortcuts.
  const cats = new Map<string, string>();
  for (const p of all) if (p.categorySlug && p.categoryName) cats.set(p.categorySlug, p.categoryName);
  const base = `/brands/${brand.slug}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-500">
        <ol className="flex items-center gap-1.5">
          <li><Link href={ROUTES.home} className="hover:text-brand-700">Home</Link></li>
          <li aria-hidden>/</li>
          <li><Link href="/brands" className="hover:text-brand-700">Brands</Link></li>
          <li aria-hidden>/</li>
          <li className="text-ink-800" aria-current="page">{brand.name}</li>
        </ol>
      </nav>

      <header className="mt-4 flex items-center gap-5 rounded-3xl border border-ink-100 bg-white p-5 shadow-card sm:p-7">
        {brand.logoUrl ? (
          <span className="relative h-16 w-28 shrink-0 sm:h-20 sm:w-36">
            <MascotImage src={brand.logoUrl} alt={`${brand.name} logo`} className="absolute inset-0 bg-transparent" imgClassName="object-contain" sizes="144px" />
          </span>
        ) : (
          <span className="font-display text-2xl font-extrabold text-ink-900">{brand.name}</span>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">{brand.name}</h1>
          <p className="mt-1 text-sm text-ink-500">{all.length} wholesale product{all.length === 1 ? "" : "s"} from {brand.name}</p>
        </div>
      </header>

      {cats.size > 0 ? (
        <nav aria-label="Brand categories" className="mt-5">
          <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {[...cats.entries()].map(([s, name]) => (
              <li key={s} className="shrink-0">
                <Link href={ROUTES.category(s)} className="inline-flex whitespace-nowrap rounded-full bg-purple-50 px-4 py-2 text-sm font-semibold text-purple-800 ring-1 ring-purple-100 hover:bg-purple-100">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="mt-6">
        <CatalogueToolbar base={base} filters={{ ...filters, brand: "" }} brands={[]} total={result.total} />
      </div>
      <div className="mt-5">
        <ProductGrid products={result.items} emptyVariant="products" emptyTitle={`No ${brand.name} products yet`} emptyMessage="Our team is listing products for this brand. Check back soon." />
      </div>
      <CataloguePagination base={base} filters={{ ...filters, brand: "" }} page={result.page} pageCount={result.pageCount} />
    </div>
  );
}
