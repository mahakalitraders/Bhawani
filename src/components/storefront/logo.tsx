import Link from "next/link";
import { ROUTES } from "@/lib/constants";

/**
 * Maharani Mart logo — original mark (rounded orange tile + "M" monogram).
 * Not derived from any third-party brand asset.
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href={ROUTES.home} className="flex items-center gap-2.5" aria-label="Maharani Mart home">
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 font-display text-xl font-black text-white shadow-lift">
        M
      </span>
      {!compact ? (
        <span className="leading-tight">
          <span className="block font-display text-lg font-extrabold tracking-tight text-ink-900">
            Maharani <span className="text-brand-600">Mart</span>
          </span>
          <span className="block text-[11px] font-medium text-ink-500">
            Wholesale FMCG &amp; Cosmetics
          </span>
        </span>
      ) : null}
    </Link>
  );
}
