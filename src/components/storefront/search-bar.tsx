"use client";

import { useEffect, useRef, useState } from "react";
import { Search, TrendingUp, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/lib/constants";

/**
 * Search bar with suggestions dropdown.
 * Phase 6 wires suggestions to the catalogue (server-side, debounced).
 * Phase 1 shows the empty state — never fake suggestions.
 */
export function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setOpen(false);
    router.push(`${ROUTES.search}?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="relative w-full">
      <form onSubmit={submit} role="search">
        <label htmlFor="mm-search" className="sr-only">
          Search products, brands and categories
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400"
            aria-hidden
          />
          <input
            ref={inputRef}
            id="mm-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => window.setTimeout(() => setOpen(false), 150)}
            placeholder="Search wholesale products, brands…"
            className="h-12 w-full rounded-full border border-ink-200 bg-ink-50 pl-12 pr-11 text-[15px] text-ink-900 placeholder:text-ink-400 focus:border-brand-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100"
            autoComplete="off"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-400 hover:bg-ink-100 hover:text-ink-700"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          ) : null}
        </div>
      </form>

      {open ? (
        <div className="absolute inset-x-0 top-full z-40 mt-2 animate-scale-in rounded-2xl border border-ink-100 bg-white p-4 shadow-pop">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink-900">
            <TrendingUp className="h-4 w-4 text-brand-500" aria-hidden />
            Suggestions
          </div>
          <p className="mt-2 text-sm text-ink-500">
            {query
              ? `No suggestions for “${query}” yet — the catalogue is being set up by our team.`
              : "Start typing to search the wholesale catalogue. Suggestions appear once products are listed."}
          </p>
        </div>
      ) : null}
    </div>
  );
}
