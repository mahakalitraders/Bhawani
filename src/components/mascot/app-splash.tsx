"use client";

import { useEffect, useState } from "react";
import { BRAND } from "@/lib/constants";
import { MaharaniMascot } from "./maharani-mascot";
import { Loader2 } from "lucide-react";

const SESSION_KEY = "mm:splash:seen";

/**
 * First-open app splash — the "Welcome to Maharani Mart" experience: mascot in
 * the centre, crown shimmer, parcel bob, smooth loading indicator, then a fade
 * transition into the app. Shown at most once per browser session and never
 * blocks interaction permanently (auto-dismisses on a bounded timer). Reduced
 * motion shows it briefly without the float/shimmer.
 */
export function AppSplash() {
  const [phase, setPhase] = useState<"hidden" | "show" | "leave">("hidden");

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      /* ignore */
    }
    if (seen) return;
    setPhase("show");
    const leaveTimer = window.setTimeout(() => {
      setPhase("leave");
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
    }, 1300);
    const unmountTimer = window.setTimeout(() => setPhase("hidden"), 1800);
    return () => {
      window.clearTimeout(leaveTimer);
      window.clearTimeout(unmountTimer);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-b from-brand-50 via-white to-white px-6 text-center transition-opacity duration-500 ${
        phase === "leave" ? "opacity-0" : "opacity-100"
      }`}
      role="status"
      aria-live="polite"
      aria-label={`Welcome to ${BRAND.name}`}
    >
      <div className="relative flex h-44 w-44 items-center justify-center">
        <span className="absolute inset-0 animate-pulse rounded-full bg-brand-100/70" aria-hidden />
        <MaharaniMascot variant="holding-parcel" halo className="h-40 w-40" />
      </div>
      <h1 className="mt-6 font-display text-2xl font-extrabold tracking-tight text-ink-900">
        {BRAND.name}
      </h1>
      <p className="mt-1 text-sm font-medium text-ink-500">Welcome to {BRAND.name}</p>
      <div className="mt-6 flex items-center gap-2 text-brand-600">
        <Loader2 className="h-4 w-4 mm-spin" aria-hidden />
        <span className="text-xs font-semibold">Loading your storefront…</span>
      </div>
    </div>
  );
}
