import { Search } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { SearchBar } from "@/components/storefront/search-bar";
import { ROUTES } from "@/lib/constants";
import { searchProducts, getCategories, getProductsByCategory } from "@/lib/data/storefront";
import { ProductCard } from "@/components/product/product-card";
export const dynamic = "force-dynamic";
export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; category?: string }> }) {
  const { q, category } = await searchParams;
  const query = q?.trim() ?? "";
  const cats = await getCategories();
  const results = category ? await getProductsByCategory(category) : query ? await searchProducts(query) : [];
  const filtered = results;
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">{category ? `Products in category` : query ? `Results for “${query}”` : "Search catalogue"}</h1>
      <div className="mt-4 max-w-2xl"><SearchBar autoFocus /></div>
      {cats.length > 0 ? <div className="mt-4 flex flex-wrap gap-2">{cats.map((c) => <a key={c.id} href={`/search?q=${encodeURIComponent(query)}&category=${c.slug}`} className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-100">{c.name}</a>)}</div> : null}
      {query && filtered.length === 0 ? (
        <div className="mt-6"><EmptyState icon={Search} title="No matching products" message="Try a brand, product name or SKU. If it isn’t listed, use Product Requests from your account." ctaLabel="Back to home" ctaHref={ROUTES.home} /></div>
      ) : !query ? (
        <div className="mt-6"><EmptyState icon={Search} title="Search the wholesale catalogue" message="Enter a product, brand or SKU above." /></div>
      ) : (
        <div className="mt-6 flex flex-wrap gap-4">{filtered.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      )}
    </div>
  );
}
