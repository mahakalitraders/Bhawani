import Link from "next/link";
import { BadgePercent, LayoutGrid, Star } from "lucide-react";
import type { Category } from "@/types/domain";
import { ROUTES } from "@/lib/constants";
import { MascotImage } from "@/components/mascot/mascot-image";

const TILE =
  "group flex w-[72px] shrink-0 snap-start flex-col items-center gap-2 text-center sm:w-24 md:w-28";
const CIRCLE =
  "relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-brand-50 to-purple-50 ring-1 ring-brand-100 transition group-hover:ring-2 group-hover:ring-brand-400 group-focus-visible:ring-2 group-focus-visible:ring-brand-500";
const LABEL = "text-[12px] font-semibold leading-tight text-ink-800 group-hover:text-brand-700 sm:text-[13px]";

/**
 * Circular shortcut row. Offers / Featured Brands / More Categories are real
 * navigation shortcuts; the middle circles are the admin-managed categories
 * from the database (no hardcoded category content).
 */
export function ShortcutCategories({ categories }: { categories: Category[] }) {
  return (
    <section className="mx-auto max-w-7xl pt-5 md:pt-8" aria-label="Shortcuts">
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:gap-5 [&::-webkit-scrollbar]:hidden md:justify-center">
        <Link href={`${ROUTES.search}?filter=offers`} className={TILE} aria-label="Offers for you">
          <span className={CIRCLE}>
            <BadgePercent className="h-8 w-8 text-brand-600" aria-hidden />
          </span>
          <span className={LABEL}>Offers For You</span>
        </Link>

        {categories.slice(0, 5).map((c) => (
          <Link key={c.id} href={ROUTES.category(c.slug)} className={TILE} aria-label={c.name}>
            <span className={CIRCLE}>
              {c.imageUrl ? (
                <MascotImage src={c.imageUrl} alt="" className="absolute inset-0" imgClassName="p-2" sizes="96px" />
              ) : (
                <span className="font-display text-2xl font-black text-brand-500">{c.name.charAt(0)}</span>
              )}
            </span>
            <span className={LABEL}>{c.name}</span>
          </Link>
        ))}

        <Link href="#top-brands" className={TILE} aria-label="Featured brands">
          <span className={CIRCLE}>
            <Star className="h-8 w-8 text-purple-700" aria-hidden />
          </span>
          <span className={LABEL}>Featured Brands</span>
        </Link>

        <Link href={ROUTES.categories} className={TILE} aria-label="More categories">
          <span className={CIRCLE}>
            <LayoutGrid className="h-8 w-8 text-purple-700" aria-hidden />
          </span>
          <span className={LABEL}>More Categories</span>
        </Link>
      </div>
    </section>
  );
}
