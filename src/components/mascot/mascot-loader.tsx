"use client";

import { Loader2 } from "lucide-react";
import { BRAND } from "@/lib/constants";
import { MaharaniMascot } from "./maharani-mascot";
import { cn } from "@/lib/utils";

/**
 * A small, lightweight mascot spinner used for in-line and page-level loading.
 * Respects reduced-motion (CSS neutralises the spin globally).
 */
export function MascotSpinner({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex h-10 w-10 items-center justify-center", className)} aria-hidden>
      <span className="absolute inset-0 rounded-full border-2 border-brand-200" />
      <span className="absolute inset-0 rounded-full border-2 border-transparent border-t-brand-600 mm-spin" />
      <MaharaniMascot variant="waving" className="h-7 w-7" animate={false} title="Loading" />
    </span>
  );
}

/**
 * Full initial app loader — the "Welcome to Maharani Mart" splash shown when the
 * app opens. Mascot in the centre, crown shimmer, parcel bob, smooth indicator.
 * Rendered by the root loading.tsx and the AppSplash once-per-session overlay.
 */
export function InitialLoader({ message = `Welcome to ${BRAND.name}` }: { message?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-brand-50 via-white to-white px-6 text-center">
      <div className="relative flex h-44 w-44 items-center justify-center">
        <span className="absolute inset-0 animate-pulse rounded-full bg-brand-100/70" aria-hidden />
        <MaharaniMascot variant="holding-parcel" halo className="h-40 w-40" />
      </div>
      <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-ink-900">
        {BRAND.name}
      </h1>
      <p className="mt-1 text-sm font-medium text-ink-500">{message}</p>
      <div className="mt-6 flex items-center gap-2 text-brand-600" role="status" aria-live="polite">
        <Loader2 className="h-4 w-4 mm-spin" aria-hidden />
        <span className="text-xs font-semibold">Loading your storefront…</span>
      </div>
    </div>
  );
}

/**
 * Lightweight page-level loader (no full-screen takeover). Shows a small mascot
 * and a message — used by route-level loading.tsx files.
 */
export function MascotPageLoader({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
      <MaharaniMascot variant="waving" className="h-28 w-28" />
      <p className="text-sm font-semibold text-ink-500" role="status" aria-live="polite">
        {label}
      </p>
    </div>
  );
}
