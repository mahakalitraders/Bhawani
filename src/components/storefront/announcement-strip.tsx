"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import type { Announcement } from "@/types/domain";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

/**
 * Running announcement strip — admin-controlled messages (Phase 6).
 * Auto-rotates; pauses on hover, focus, and when reduced motion is requested.
 * Renders nothing when the admin has published no announcements.
 */
export function AnnouncementStrip({ announcements }: { announcements: Announcement[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (announcements.length <= 1 || paused || reducedMotion) return;
    const t = window.setInterval(() => {
      setIndex((i) => (i + 1) % announcements.length);
    }, 4000);
    return () => window.clearInterval(t);
  }, [announcements.length, paused, reducedMotion]);

  if (announcements.length === 0) return null;

  const current = announcements[index % announcements.length];

  return (
    <div
      className="bg-ink-900 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-2 px-4 text-[13px]">
        <Megaphone className="h-3.5 w-3.5 shrink-0 text-brand-400" aria-hidden />
        <p key={current.id} className="animate-ticker-fade truncate font-medium">
          {current.message}
        </p>
      </div>
    </div>
  );
}
