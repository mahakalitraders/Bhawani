"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/types/domain";
import { CAROUSEL } from "@/lib/constants";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { BannerSkeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/**
 * Promotional banner carousel — fully admin-controlled (Phase 6):
 * content, order, schedule, enable/disable and per-banner autoplay timing.
 * Auto-pauses on interaction, hover, focus and reduced-motion.
 * Renders nothing when no active banners exist (never fake banners).
 */
export function BannerCarousel({ banners, loading = false }: { banners: Banner[]; loading?: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const timerRef = useRef<number | null>(null);

  const go = useCallback(
    (next: number) => {
      setIndex(((next % banners.length) + banners.length) % banners.length);
      setPaused(true);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setPaused(false), 8000);
    },
    [banners.length],
  );

  useEffect(() => {
    if (banners.length <= 1 || paused || reducedMotion) return;
    const ms = banners[index]?.autoplayMs ?? CAROUSEL.defaultAutoplayMs;
    const t = window.setTimeout(() => setIndex((i) => (i + 1) % banners.length), ms);
    return () => window.clearTimeout(t);
  }, [banners, index, paused, reducedMotion]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-4">
        <BannerSkeleton />
      </div>
    );
  }

  if (banners.length === 0) return null;

  const banner = banners[index];

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Promotions"
      className="mx-auto max-w-7xl px-4 pt-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 shadow-lift">
        <div className="relative h-44 sm:h-56 lg:h-64">
          {banner.imageUrl ? (
            <Image
              key={banner.id}
              src={banner.imageUrl}
              alt={banner.title}
              fill
              priority
              className="animate-fade-up object-cover"
              sizes="(max-width: 768px) 100vw, 1280px"
            />
          ) : (
            <div className="flex h-full flex-col justify-center px-6 sm:px-10">
              <p className="max-w-lg font-display text-2xl font-extrabold leading-tight text-white sm:text-4xl">
                {banner.title}
              </p>
              {banner.subtitle ? (
                <p className="mt-2 max-w-md text-sm text-brand-100 sm:text-base">{banner.subtitle}</p>
              ) : null}
              {banner.ctaLabel && banner.linkUrl ? (
                <Link
                  href={banner.linkUrl}
                  className="mt-5 inline-flex w-fit rounded-full bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow transition-transform hover:scale-[1.03]"
                >
                  {banner.ctaLabel}
                </Link>
              ) : null}
            </div>
          )}
        </div>

        {banners.length > 1 ? (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={() => go(index - 1)}
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden />
            </button>
            <button
              type="button"
              aria-label="Next banner"
              onClick={() => go(index + 1)}
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink-800 shadow transition hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" aria-hidden />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {banners.map((b, i) => (
                <button
                  key={b.id}
                  type="button"
                  aria-label={`Go to banner ${i + 1}`}
                  onClick={() => go(i)}
                  className={cn(
                    "h-2 rounded-full transition-all",
                    i === index ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80",
                  )}
                />
              ))}
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
