"use client";

import { useEffect, useState } from "react";
import { BadgePercent } from "lucide-react";
import type { OfferHighlight } from "@/types/domain";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Auto-rotating offer highlights strip (admin-controlled, Phase 6).
 * Hidden when no offers exist — never fake offers or countdowns.
 */
export function OfferTicker({ offers }: { offers: OfferHighlight[] }) {
  const [index, setIndex] = useState(0);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (offers.length <= 1 || reducedMotion) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % offers.length), 3500);
    return () => window.clearInterval(t);
  }, [offers.length, reducedMotion]);

  if (offers.length === 0) return null;

  const offer = offers[index % offers.length];

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4">
      <div className="flex items-center justify-center gap-2 rounded-2xl bg-brand-50 px-4 py-2.5 text-center">
        <BadgePercent className="h-4 w-4 shrink-0 text-brand-600" aria-hidden />
        <p key={offer.id} className="animate-ticker-fade text-sm font-semibold text-brand-800">
          {offer.label}
          {offer.detail ? <span className="font-medium text-brand-600"> · {offer.detail}</span> : null}
        </p>
      </div>
    </div>
  );
}
