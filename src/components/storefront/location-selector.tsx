"use client";

import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { BRAND } from "@/lib/constants";

/**
 * Delivery location selector (Phase 1 UI shell).
 * Phase 4 adds PIN-code + delivery-area validation against admin-configured
 * service areas. Selection is stored locally until then.
 */
export function LocationSelector() {
  const [location, setLocation] = useState<string>(`${BRAND.market}`);

  return (
    <button
      type="button"
      className="group flex items-center gap-2 rounded-2xl px-2 py-1.5 text-left transition-colors hover:bg-brand-50"
      aria-label={`Delivery location: ${location}. Change location`}
      onClick={() => {
        // Phase 4: open PIN-code entry sheet with area validation.
        setLocation(`${BRAND.market}`);
      }}
    >
      <MapPin className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
      <span className="leading-tight">
        <span className="block text-[11px] font-medium text-ink-500">Deliver to</span>
        <span className="flex items-center gap-0.5 text-sm font-bold text-ink-900">
          {location}
          <ChevronDown className="h-3.5 w-3.5 text-ink-400 transition-transform group-hover:translate-y-0.5" aria-hidden />
        </span>
      </span>
    </button>
  );
}
