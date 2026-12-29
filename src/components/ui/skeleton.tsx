import { cn } from "@/lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "animate-pulse rounded-xl bg-gradient-to-r from-ink-100 via-ink-50 to-ink-100 bg-[length:200%_100%]",
        className,
      )}
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="w-40 shrink-0 rounded-2xl border border-ink-100 bg-white p-3 sm:w-44">
      <Skeleton className="aspect-square w-full" />
      <Skeleton className="mt-3 h-3 w-1/3" />
      <Skeleton className="mt-2 h-4 w-full" />
      <Skeleton className="mt-2 h-4 w-2/3" />
      <Skeleton className="mt-3 h-9 w-full rounded-full" />
    </div>
  );
}

export function BannerSkeleton() {
  return <Skeleton className="h-44 w-full rounded-3xl sm:h-56 lg:h-64" />;
}
