import Link from "next/link";
import { ROUTES } from "@/lib/constants";
import { cn } from "@/lib/utils";

/** Original Maharani crown mark (gold crown with purple/red gems). */
export function CrownMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 32" className={cn("h-6 w-9", className)} aria-hidden focusable="false">
      <defs>
        <linearGradient id="mm-crown-logo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F6C544" />
          <stop offset="100%" stopColor="#E0A52E" />
        </linearGradient>
      </defs>
      <path d="M4 26 L8 6 L17 16 L24 2 L31 16 L40 6 L44 26 Z" fill="url(#mm-crown-logo)" stroke="#B7791F" strokeWidth={1.2} strokeLinejoin="round" />
      <rect x={3} y={24} width={42} height={5} rx={2.5} fill="url(#mm-crown-logo)" stroke="#B7791F" strokeWidth={1.2} />
      <circle cx={24} cy={6} r={2.2} fill="#7C3AED" />
      <circle cx={8} cy={8} r={1.8} fill="#DC2626" />
      <circle cx={40} cy={8} r={1.8} fill="#DC2626" />
    </svg>
  );
}

/**
 * Maharani Mart logo — crown mark + wordmark (Maharani in brand orange,
 * Mart in premium purple). Original artwork, no third-party assets.
 */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href={ROUTES.home} className="flex items-center gap-2 leading-none" aria-label="Maharani Mart home">
      <CrownMark className={compact ? "h-5 w-7" : "h-6 w-9"} />
      <span className="font-display text-[1.05rem] font-extrabold tracking-tight sm:text-lg">
        <span className="text-brand-600">Maharani</span>{" "}
        <span className="text-purple-700">Mart</span>
      </span>
    </Link>
  );
}
