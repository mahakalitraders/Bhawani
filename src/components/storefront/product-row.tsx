import type { Product } from "@/types/domain";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ProductCardSkeleton } from "@/components/ui/skeleton";
import { ProductCard } from "@/components/product/product-card";
import { PackageSearch } from "lucide-react";

/**
 * Horizontal product rail (deal strips, trending, best-sellers, …).
 * Shows skeletons while loading, an elegant empty state when the admin has
 * not published products for this section, and the rail when data exists.
 */
export function ProductRow({
  title,
  subtitle,
  products,
  loading = false,
  href,
}: {
  title: string;
  subtitle?: string;
  products: Product[];
  loading?: boolean;
  href?: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8" aria-label={title}>
      <SectionHeader title={title} subtitle={subtitle} href={href} />
      {loading ? (
        <div className="flex gap-3 overflow-hidden">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No products here yet"
          message="This section fills automatically once our team lists products. Check back soon."
        />
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-2 [scroll-snap-type:x_mandatory] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </section>
  );
}
