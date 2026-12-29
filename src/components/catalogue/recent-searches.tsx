"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { History, X } from "lucide-react";
import { ROUTES } from "@/lib/constants";

const KEY = "mm:recent-searches";
const OPT_KEY = "mm:recent-searches:enabled";
const MAX = 6;

/**
 * Recent searches kept ONLY on this device (localStorage). Never sent to the server.
 * The user can turn saving off and clear the list at any time.
 */
export function RecentSearches({ currentQuery }: { currentQuery: string }) {
  const [items, setItems] = useState<string[]>([]);
  const [enabled, setEnabled] = useState(true);

  useEffect(() => {
    try {
      const on = localStorage.getItem(OPT_KEY) !== "off";
      setEnabled(on);
      const list = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      if (Array.isArray(list)) setItems(list.filter((x) => typeof x === "string").slice(0, MAX));
    } catch {
      /* storage unavailable: show nothing */
    }
  }, []);

  // Record the current query when it is a real search and saving is enabled.
  useEffect(() => {
    const q = currentQuery.trim();
    if (!q) return;
    try {
      if (localStorage.getItem(OPT_KEY) === "off") return;
      const prev: string[] = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      const next = [q, ...prev.filter((x) => x.toLowerCase() !== q.toLowerCase())].slice(0, MAX);
      localStorage.setItem(KEY, JSON.stringify(next));
      setItems(next);
    } catch {
      /* ignore */
    }
  }, [currentQuery]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem(OPT_KEY, next ? "on" : "off");
      if (!next) {
        localStorage.removeItem(KEY);
        setItems([]);
      }
    } catch {
      /* ignore */
    }
  };

  const clear = () => {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setItems([]);
  };

  const removeOne = (q: string) => {
    const next = items.filter((x) => x !== q);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setItems(next);
  };

  return (
    <section aria-labelledby="recent-searches-title" className="mt-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id="recent-searches-title" className="flex items-center gap-2 text-sm font-bold text-ink-800">
          <History className="h-4 w-4 text-ink-400" aria-hidden /> Recent searches
        </h2>
        <div className="flex items-center gap-3 text-xs font-semibold">
          {items.length > 0 && enabled ? (
            <button type="button" onClick={clear} className="text-brand-700 hover:underline">
              Clear all
            </button>
          ) : null}
          <button type="button" onClick={toggle} aria-pressed={enabled} className="text-ink-500 hover:text-ink-800">
            {enabled ? "Turn off saving" : "Turn on saving"}
          </button>
        </div>
      </div>
      {!enabled ? (
        <p className="mt-2 text-xs text-ink-400">Saving is off. Searches are not stored on this device.</p>
      ) : items.length === 0 ? (
        <p className="mt-2 text-xs text-ink-400">Your recent searches on this device appear here.</p>
      ) : (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((q) => (
            <li key={q} className="flex items-center rounded-full bg-ink-50 pl-3 pr-1 text-xs font-semibold text-ink-700">
              <Link href={`${ROUTES.search}?q=${encodeURIComponent(q)}`} className="py-1.5 hover:text-brand-700">
                {q}
              </Link>
              <button
                type="button"
                onClick={() => removeOne(q)}
                aria-label={`Remove ${q} from recent searches`}
                className="ml-1 rounded-full p-1 text-ink-400 hover:bg-white hover:text-ink-800"
              >
                <X className="h-3 w-3" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
