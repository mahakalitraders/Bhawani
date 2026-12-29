import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/constants";
import { getCategories } from "@/lib/data/storefront";
export const metadata = { title: "Categories" };
export const dynamic = "force-dynamic";
export default async function CategoriesPage() {
  const categories = await getCategories();
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">Categories</h1>
      <p className="mt-1 text-sm text-ink-500">Browse wholesale FMCG, grocery, cosmetics and personal care categories.</p>
      {categories.length === 0 ? (
        <div className="mt-6"><EmptyState icon={LayoutGrid} title="No categories published yet" message="Categories are managed by authorised administrators. Nothing is preloaded." ctaLabel="Back to home" ctaHref={ROUTES.home} /></div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} href={ROUTES.category(c.slug)} className="rounded-3xl border border-ink-100 bg-white p-5 shadow-card transition hover:shadow-lift">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 font-display text-lg font-extrabold text-brand-600">{c.name.slice(0,1)}</div>
              <h2 className="mt-3 font-bold text-ink-900">{c.name}</h2>
              <p className="text-xs text-ink-400">View wholesale products →</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
