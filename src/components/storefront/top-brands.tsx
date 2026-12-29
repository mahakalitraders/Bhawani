import Link from "next/link";
import type { Brand } from "@/types/domain";
import { ROUTES } from "@/lib/constants";
import { SectionHeader } from "@/components/ui/section-header";
import { EmptyState } from "@/components/ui/empty-state";
import { MascotImage } from "@/components/mascot/mascot-image";
import { Store } from "lucide-react";

/** Admin-controlled brands (public.brands where is_active). Horizontal logo cards. */
export function TopBrands({ brands }: { brands: Brand[] }) {
  return (
    <section id="top-brands" className="mx-auto max-w-7xl scroll-mt-28 px-4 pt-8" aria-label="Top brands">
      <SectionHeader title="Top Brands" subtitle="Trusted brands stocked for wholesale" href={ROUTES.search} />
      {brands.length === 0 ? (
        <EmptyState
          icon={Store}
          title="Brands coming soon"
          message="Brands appear here once our team activates them in the catalogue."
        />
      ) : (
        <div className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {brands.map((b) => (
            <Link
              key={b.id}
              href={`${ROUTES.search}?q=${encodeURIComponent(b.name)}`}
              className="group flex h-24 w-36 shrink-0 snap-start flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink-100 bg-white p-3 shadow-card transition hover:border-brand-300 sm:w-44"
              aria-label={`Shop ${b.name}`}
            >
              {b.logoUrl ? (
                <span className="relative block h-full w-full">
                  <MascotImage
                    src={b.logoUrl}
                    alt={`${b.name} logo`}
                    className="absolute inset-0 bg-transparent"
                    imgClassName="object-contain"
                    sizes="176px"
                  />
                </span>
              ) : (
                <span className="font-display text-base font-extrabold text-ink-800 group-hover:text-brand-700">{b.name}</span>
              )}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
