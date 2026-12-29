import type { Product } from "@/types/domain";
import { ProductCard } from "@/components/product/product-card";
import { MascotEmptyState, type EmptyVariant } from "@/components/mascot";

/** Responsive product grid (2 → 3 → 4 → 5 columns). Empty state uses the Maharani mascot. */
export function ProductGrid({
  products,
  emptyVariant = "products",
  emptyTitle,
  emptyMessage,
}: {
  products: Product[];
  emptyVariant?: EmptyVariant;
  emptyTitle?: string;
  emptyMessage?: string;
}) {
  if (products.length === 0) {
    return <MascotEmptyState variant={emptyVariant} title={emptyTitle} message={emptyMessage} />;
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-5" aria-label="Products">
      {products.map((p) => (
        <li key={p.id} className="min-w-0">
          <ProductCard product={p} layout="grid" />
        </li>
      ))}
    </ul>
  );
}
