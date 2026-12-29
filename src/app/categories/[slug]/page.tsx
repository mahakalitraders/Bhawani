import { notFound } from "next/navigation";
import { getCategories, getProductsByCategory } from "@/lib/data/storefront";
import { ProductCard } from "@/components/product/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { PackageSearch } from "lucide-react";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cats = await getCategories();
  const cat = cats.find((c) => c.slug === slug);
  if (!cat) notFound();
  const products = await getProductsByCategory(slug);
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">{cat.name}</h1>
      <p className="mt-1 text-sm text-ink-500">Wholesale products in this category · Gaya District delivery</p>
      {products.length === 0 ? <div className="mt-6"><EmptyState icon={PackageSearch} title="No products in this category yet" message="Products appear here once the owner publishes them." /></div> :
      <div className="mt-6 flex flex-wrap gap-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  );
}
