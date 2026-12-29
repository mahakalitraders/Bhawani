import { ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BRAND } from "@/lib/constants";
import { getCurrentProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/utils";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata = { title: "Admin Dashboard" };

export default async function AdminDashboardPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const profile = await getCurrentProfile();
  const { error } = await searchParams;
  const supabase = await createSupabaseServerClient();
  let cards = [
    { label: "Approved retailers", value: "—" }, { label: "Pending applications", value: "—" },
    { label: "Published products", value: "—" }, { label: "Pending COD orders", value: "—" },
    { label: "Low-stock alerts", value: "—" }, { label: "Outstanding credit", value: "—" },
  ];
  if (supabase) {
    const [retailers, products, orders, inventory, credits] = await Promise.all([
      supabase.from("retailer_profiles").select("status"),
      supabase.from("products").select("status"),
      supabase.from("orders").select("status"),
      supabase.from("inventory").select("quantity_available,low_stock_threshold"),
      supabase.from("credit_accounts").select("credit_used"),
    ]);
    const rs = (retailers.data ?? []) as Array<{ status: string }>;
    const ps = (products.data ?? []) as Array<{ status: string }>;
    const os = (orders.data ?? []) as Array<{ status: string }>;
    const inv = (inventory.data ?? []) as Array<{ quantity_available: number; low_stock_threshold: number }>;
    const cr = (credits.data ?? []) as Array<{ credit_used: number }>;
    cards = [
      { label: "Approved retailers", value: String(rs.filter((r) => r.status === "approved").length) },
      { label: "Pending applications", value: String(rs.filter((r) => r.status === "pending" || r.status === "under_review").length) },
      { label: "Published products", value: String(ps.filter((p) => p.status === "published").length) },
      { label: "Pending COD orders", value: String(os.filter((o) => o.status === "pending").length) },
      { label: "Low-stock alerts", value: String(inv.filter((i) => i.quantity_available <= i.low_stock_threshold).length) },
      { label: "Outstanding credit", value: formatINR(cr.reduce((a, c) => a + Number(c.credit_used || 0), 0)) },
    ];
  }
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">Owner &amp; Admin Dashboard</h1>
          <p className="mt-1 text-sm text-ink-500">{BRAND.name} ({BRAND.legalName}) — live counts from Supabase (RLS-enforced for your account).</p>
        </div>
        {profile?.is_owner ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
            <ShieldCheck className="h-4 w-4" aria-hidden /> Owner verified
          </span>
        ) : null}
      </div>
      {error === "forbidden" ? <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">You do not have permission for that module. Ask the owner to assign the required role.</p> : null}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-500">{card.label}</p>
            <p className="mt-2 font-display text-2xl font-extrabold text-ink-900">{card.value}</p>
            <p className="mt-1 text-xs text-ink-400">Live database · zero demo data</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/retailers", t: "Review retailers & KYC" },
          { href: "/admin/products", t: "Add products & pricing" },
          { href: "/admin/orders", t: "Manage COD orders" },
        ].map((x) => (
          <Link key={x.href} href={x.href} className="rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm font-bold text-brand-700 hover:bg-brand-100">{x.t} →</Link>
        ))}
      </div>
      <div className="mt-6">
        <EmptyState title="Start with real setup" message="Settings → add company/GSTIN → Departments/Roles → Warehouses → Categories/Brands → Products/Pricing → Inventory. Storefront sections populate automatically once products are published." />
      </div>
    </div>
  );
}
