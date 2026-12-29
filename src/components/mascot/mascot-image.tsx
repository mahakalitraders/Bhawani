"use client";

import Image from "next/image";
import { useState } from "react";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { MaharaniMascot, type MascotVariant } from "./maharani-mascot";

/**
 * Product / brand image that shows a lightweight Maharani-themed placeholder
 * while the real image loads, then cross-fades it in. Broken or missing images
 * are handled gracefully (never a broken-image icon) using a mascot fallback.
 *
 * Prevents layout shift: the placeholder and the image occupy the same box.
 */
export function MascotImage({
  src,
  alt,
  fill = true,
  sizes,
  className,
  imgClassName,
  mascotVariant = "holding-basket",
  priority,
}: {
  src: string | null | undefined;
  alt: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
  imgClassName?: string;
  mascotVariant?: MascotVariant;
  priority?: boolean;
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(!src);

  const Placeholder = (
    <div className="absolute inset-0 flex items-center justify-center bg-brand-50/70" aria-hidden>
      <MaharaniMascot variant={mascotVariant} animate={false} className="h-1/2 w-1/2 max-h-20 max-w-20 opacity-80" />
    </div>
  );

  if (errored) {
    return (
      <div className={cn("relative flex items-center justify-center bg-brand-50", className)}>
        <div className="flex h-1/2 w-1/2 max-h-20 max-w-20 items-center justify-center rounded-full bg-white shadow-card">
          <Package className="h-7 w-7 text-brand-300" aria-hidden />
        </div>
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-brand-50", className)}>
      {!loaded ? Placeholder : null}
      <Image
        src={src as string}
        alt={alt}
        fill={fill}
        sizes={sizes}
        priority={priority}
        onLoad={() => setLoaded(true)}
        onError={() => setErrored(true)}
        className={cn(
          "object-cover transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0",
          imgClassName,
        )}
      />
    </div>
  );
}
