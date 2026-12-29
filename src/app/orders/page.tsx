import { Package } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/constants";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { formatINR } from "@/lib/utils";
import { requestReturnAction } from "@/app/actions/orders";
import { StatusPill } from "@/components/admin/ui";

export const metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

type Row = { id: string; [k: string]: unknown };
export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ placed?: string; returned?: string; error?: string }> }) {
  const params = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile) {
    return <div className="mx-auto max-w-5xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Order history</h1><div className="mt-6"><EmptyState icon={Package} title="Sign in to view orders" message="Your COD orders and invoices appear here after sign-in." ctaLabel="Sign in" ctaHref={ROUTES.login} /></div></div>;
  }
  const retailer = await getRetailerForUser(profile.id) as Row | null;
  const supabase = await createSupabaseServerClient();
  let orders: Row[] = [];
  let invoices: Row[] = [];
  if (supabase && retailer) {
    const o = await supabase.from("orders").select("*").eq("retailer_id", retailer.id).order("created_at", { ascending: false });
    orders = (o.data ?? []) as Row[];
    const inv = await supabase.from("invoices").select("*").eq("retailer_id", retailer.id).order("created_at", { ascending: false });
    invoices = (inv.data ?? []) as Row[];
  }
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">Order history</h1>
      <p className="mt-1 text-sm text-ink-500">COD orders, status tracking, GST invoices &amp; returns for your shop.</p>
      {params.placed ? <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">Order placed successfully. Track it below — pay in cash on delivery.</p> : null}
      {params.returned ? <p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">Return request submitted. Our team will review it.</p> : null}
      {params.error ? <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{params.error}</p> : null}
      {retailer && retailer.status !== "approved" ? <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">Your retailer status is <b>{String(retailer.status)}</b>. Wholesale ordering unlocks after admin approval. <a className="underline" href="/account/onboarding">Complete onboarding</a></p> : null}

      <div className="mt-6 space-y-4">
        {orders.length === 0 ? <EmptyState icon={Package} title="No orders yet" message="Browse the catalogue and place a COD order from your cart." ctaLabel="Browse products" ctaHref={ROUTES.search} /> :
          orders.map((o) => (
            <article key={o.id} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><h2 className="font-bold text-ink-900">{String(o.order_number)}</h2><p className="text-xs text-ink-400">{String(o.created_at)} · {String(o.payment_mode)}</p></div>
                <StatusPill value={String(o.status)} />
              </div>
              <p className="mt-2 text-sm text-ink-600">Total <b>{formatINR(Number(o.grand_total || 0))}</b> (incl. GST {formatINR(Number(o.tax_total || 0))}) · {o.payment_mode === "COD" ? "Pay cash on delivery" : "Credit purchase"}</p>
              <form action={requestReturnAction} className="mt-3 flex flex-wrap gap-2">
                <input type="hidden" name="order_id" value={String(o.id)} />
                <input name="reason" required placeholder="Return reason (damaged, wrong item…)" className="h-9 min-w-[220px] flex-1 rounded-full border border-ink-200 bg-ink-50 px-3 text-sm" />
                <button type="submit" className="h-9 rounded-full bg-brand-50 px-4 text-sm font-bold text-brand-700 hover:bg-brand-100">Request return</button>
              </form>
            </article>
          ))}
      </div>

      {invoices.length > 0 ? (
        <section className="mt-8">
          <h2 className="font-display text-lg font-bold text-ink-900">GST invoices</h2>
          <ul className="mt-3 space-y-2">
            {invoices.map((i) => <li key={i.id} className="rounded-xl bg-white px-4 py-3 text-sm shadow-card"><b>{String(i.invoice_number)}</b> · {formatINR(Number(i.grand_total || 0))} · CGST {formatINR(Number(i.cgst || 0))} · SGST {formatINR(Number(i.sgst || 0))} · IGST {formatINR(Number(i.igst || 0))} · <span className="text-ink-400">{String(i.invoice_date)}</span> · <a className="font-bold text-brand-600" href={`/api/invoices/${i.id}/pdf`} target="_blank" rel="noreferrer">Download PDF</a></li>)}
          </ul>
          <p className="mt-2 text-xs text-ink-400">PDF invoice generation is available from the admin invoice record; billing details come from owner-configured Business Settings.</p>
        </section>
      ) : null}
    </div>
  );
}
