import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "brand",
  className,
}: {
  children: React.ReactNode;
  tone?: "brand" | "green" | "ink" | "amber";
  className?: string;
}) {
  const tones = {
    brand: "bg-brand-600 text-white",
    green: "bg-emerald-600 text-white",
    ink: "bg-ink-900 text-white",
    amber: "bg-amber-100 text-amber-800 border border-amber-200",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold leading-4",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
