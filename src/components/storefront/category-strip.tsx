import Image from "next/image";
import Link from "next/link";
import { LayoutGrid } from "lucide-react";
import type { Category } from "@/types/domain";
import { ROUTES } from "@/lib/constants";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState } from "@/components/ui/empty-state";

/** Featured categories — horizontal snap-scroll strip. Empty state when none. */
export function CategoryStrip({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8" aria-label="Categories">
      <SectionHeader title="Shop by category" subtitle="Wholesale ranges for your store" href={ROUTES.categories} />
      {categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title="Categories coming soon"
          message="Our team is setting up the wholesale catalogue. Categories will appear here once they are published."
          ctaLabel="Register as a retailer"
          ctaHref={ROUTES.register}
        />
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-2 [scroll-snap-type:x_mandatory] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => (
            <Link
              key={c.id}
              href={ROUTES.category(c.slug)}
              className="group w-24 shrink-0 snap-start text-center"
            >
              <span className="relative block aspect-square overflow-hidden rounded-3xl bg-brand-50 ring-1 ring-brand-100 transition group-hover:ring-brand-300">
                {c.imageUrl ? (
                  <Image src={c.imageUrl} alt={c.name} fill className="object-cover" sizes="96px" />
                ) : (
                  <span className="flex h-full items-center justify-center font-display text-2xl font-black text-brand-400">
                    {c.name.charAt(0)}
                  </span>
                )}
              </span>
              <span className="mt-2 block text-[13px] font-semibold leading-tight text-ink-800 group-hover:text-brand-700">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
