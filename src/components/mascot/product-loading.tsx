import { MaharaniMascot } from "./maharani-mascot";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Product loading state — Maharani holding her basket while the catalogue is
 * fetched, plus skeleton product cards to avoid layout shift. Used by
 * route-level loading.tsx files and client product fetches.
 */
export function ProductLoading({ count = 6 }: { count?: number }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8" aria-busy="true" aria-live="polite">
      <div className="flex items-center gap-4 rounded-3xl border border-brand-100 bg-brand-50/60 px-5 py-4">
        <div className="h-16 w-16 shrink-0">
          <MaharaniMascot variant="holding-basket" />
        </div>
        <div>
          <p className="font-display text-base font-bold text-ink-900">
            Maharani is bringing your products…
          </p>
          <p className="text-sm text-ink-500">Fetching the latest wholesale catalogue for your store.</p>
        </div>
      </div>
      <div className="mt-6 flex gap-3 overflow-hidden">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="w-40 shrink-0 rounded-2xl border border-ink-100 bg-white p-3 sm:w-44">
            <Skeleton className="aspect-square w-full" />
            <Skeleton className="mt-3 h-3 w-1/3" />
            <Skeleton className="mt-2 h-4 w-full" />
            <Skeleton className="mt-2 h-4 w-2/3" />
            <Skeleton className="mt-3 h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
