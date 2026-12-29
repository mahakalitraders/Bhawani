import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function AdminCard({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-ink-100 bg-white p-5 shadow-card", className)}>
      {title ? <h2 className="mb-4 font-display text-base font-bold text-ink-900">{title}</h2> : null}
      {children}
    </section>
  );
}
export const inputCls = "h-10 w-full rounded-xl border border-ink-200 bg-ink-50 px-3 text-sm text-ink-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100";
export const labelCls = "mb-1 block text-xs font-semibold uppercase tracking-wide text-ink-500";
export function Field({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return <label className={cn("block", className)}><span className={labelCls}>{label}</span>{children}</label>;
}
export function SubmitBtn({ children }: { children: ReactNode }) {
  return <button type="submit" className="inline-flex h-10 items-center justify-center rounded-full bg-brand-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-700 active:scale-[.98]">{children}</button>;
}
export function SmallBtn({ children, tone = "brand" }: { children: ReactNode; tone?: "brand" | "ghost" | "danger" }) {
  const cls = tone === "danger" ? "bg-red-50 text-red-700 hover:bg-red-100" : tone === "ghost" ? "bg-ink-50 text-ink-700 hover:bg-ink-100" : "bg-brand-50 text-brand-700 hover:bg-brand-100";
  return <button type="submit" className={`inline-flex h-8 items-center rounded-full px-3 text-xs font-bold ${cls}`}>{children}</button>;
}
export function StatusPill({ value }: { value?: string | null }) {
  const v = (value ?? "").toLowerCase();
  const ok = ["approved", "published", "delivered", "issued", "completed", "verified", "active"].includes(v);
  const bad = ["rejected", "suspended", "cancelled", "archived", "inactive"].includes(v);
  return <span className={cn("inline-flex rounded-full px-2 py-0.5 text-[11px] font-bold", ok ? "bg-emerald-50 text-emerald-700" : bad ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-800")}>{value ?? "—"}</span>;
}
export function EmptyNote({ children }: { children: ReactNode }) {
  return <div className="rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 px-5 py-8 text-center text-sm text-ink-500">{children}</div>;
}
export function Th({ children }: { children: ReactNode }) { return <th className="px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wide text-ink-400">{children}</th>; }
export function Td({ children, className }: { children: ReactNode; className?: string }) { return <td className={cn("px-3 py-2.5 text-sm text-ink-800", className)}>{children}</td>; }
export function TableWrap({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl border border-ink-100 bg-white shadow-card"><table className="w-full min-w-[640px]">{children}</table></div>;
}
