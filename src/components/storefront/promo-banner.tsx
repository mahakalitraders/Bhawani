import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PromotionBanner } from "@/lib/data/storefront";
import { MaharaniMascot } from "@/components/mascot/maharani-mascot";
import { Button } from "@/components/ui/button";

/**
 * Admin-configured promotional banner (public.promotions). Renders nothing when
 * no active promotion exists — no invented offers or discounts.
 */
export function PromoBanner({ promo }: { promo: PromotionBanner | null }) {
  if (!promo) return null;
  const isExternal = promo.linkUrl?.startsWith("http");
  return (
    <section className="mx-auto max-w-7xl px-4 pt-8" aria-label="Promotion">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-purple-800 via-purple-700 to-brand-600 px-5 py-6 text-white shadow-lift sm:px-10 sm:py-8">
        <div className="relative z-10 max-w-md">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300">Maharani Mart · Wholesale</p>
          <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight sm:text-3xl">{promo.title}</h2>
          {promo.discountPercent != null ? (
            <p className="mt-1 font-display text-lg font-bold text-amber-300">Up to {promo.discountPercent}% off</p>
          ) : null}
          {promo.detail ? <p className="mt-2 text-sm text-purple-100">{promo.detail}</p> : null}
          {promo.linkUrl ? (
            isExternal ? (
              <a href={promo.linkUrl} className="mt-4 inline-block" rel="noopener noreferrer">
                <Button size="md" className="bg-amber-400 text-ink-900 hover:bg-amber-300">
                  Explore now <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </a>
            ) : (
              <Link href={promo.linkUrl} className="mt-4 inline-block">
                <Button size="md" className="bg-amber-400 text-ink-900 hover:bg-amber-300">
                  Explore now <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </Link>
            )
          ) : null}
        </div>
        <div className="pointer-events-none absolute -bottom-2 right-2 h-40 w-32 sm:right-10 sm:h-48 sm:w-40" aria-hidden>
          <MaharaniMascot variant="celebrating" className="h-full w-full" animate={false} />
        </div>
      </div>
    </section>
  );
}
