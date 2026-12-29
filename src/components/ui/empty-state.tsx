import type { LucideIcon } from "lucide-react";
import { PackageSearch } from "lucide-react";
import Link from "next/link";
import { Button } from "./button";

export function EmptyState({
  icon: Icon = PackageSearch,
  title,
  message,
  ctaLabel,
  ctaHref,
}: {
  icon?: LucideIcon;
  title: string;
  message: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-brand-50/60 px-6 py-10 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-card">
        <Icon className="h-7 w-7 text-brand-500" aria-hidden />
      </div>
      <h3 className="mt-4 font-display text-base font-bold text-ink-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-500">{message}</p>
      {ctaLabel && ctaHref ? (
        <Link href={ctaHref} className="mt-4">
          <Button variant="secondary" size="sm">
            {ctaLabel}
          </Button>
        </Link>
      ) : null}
    </div>
  );
}
