"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "mm:recently-viewed";
const MAX_ITEMS = 12;

/**
 * Recently-viewed product ids — real user data in localStorage (not fake).
 * Phase 6 resolves these ids against the catalogue server-side.
 */
export function useRecentlyViewed() {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIds(JSON.parse(raw) as string[]);
    } catch {
      /* storage unavailable — ignore */
    }
  }, []);

  const record = useCallback((productId: string) => {
    setIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, MAX_ITEMS);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  return { ids, record };
}
