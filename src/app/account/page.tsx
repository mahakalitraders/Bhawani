import Link from "next/link";
import { ShieldCheck, UserRound } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { signOutAction } from "@/app/actions/auth";
import { formatINR } from "@/lib/utils";
import { StatusPill } from "@/components/admin/ui";

export const metadata = { title: "Account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const profile = await getCurrentProfile();
  if (!profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">My account</h1>
        <div className="mt-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-card sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600"><UserRound className="h-6 w-6" aria-hidden /></div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink-900">Sign in to access wholesale features</h2>
          <p className="mt-1 text-sm text-ink-500">Three secure methods: Email + Password, Mobile + Password (same account, no SMS OTP), or Email OTP.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href={ROUTES.login}><Button>Sign in</Button></Link>
            <Link href={ROUTES.register}><Button variant="secondary">Register as a retailer</Button></Link>
          </div>
          <p className="mt-6 flex items-center gap-2 text-xs font-medium text-ink-500"><ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden /> Retailers cannot place wholesale orders until KYC is approved by an administrator.</p>
        </div>
      </div>
    );
  }

  const retailer = await getRetailerForUser(profile.id) as Record<string, unknown> | null;
  const supabase = await createSupabaseServerClient();
  let credit: Record<string, unknown> | null = null;
  let unread = 0;
  if (supabase && retailer) {
    const c = await supabase.from("credit_accounts").select("*").eq("retailer_id", retailer.id).maybeSingle();
    credit = (c.data as Record<string, unknown>) ?? null;
  }
  if (supabase) {
    const n = await supabase.from("notifications").select("id", { count: "exact" }).eq("user_id", profile.id).eq("is_read", false);
    unread = n.count ?? 0;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold sm:text-3xl">My account</h1>
        <form action={signOutAction}><Button variant="outline" size="sm" type="submit">Sign out</Button></form>
      </div>
      <div className="mt-6 space-y-4 rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
        <p className="text-sm text-ink-600"><b>{profile.full_name ?? "Retailer"}</b> · {profile.email}{profile.is_owner ? " · Owner" : ""}</p>
        {retailer ? (
          <>
            <p className="text-sm text-ink-600">Shop: <b>{String(retailer.business_name)}</b> · Mobile {String(retailer.mobile)} · Status <StatusPill value={String(retailer.status)} /></p>
            {retailer.status !== "approved" ? <p className="rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Your application is <b>{String(retailer.status)}</b>. Ordering unlocks after approval. <Link className="font-bold underline" href="/account/onboarding">View onboarding</Link></p> : <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Approved retailer — you can place COD orders.</p>}
            {credit ? <p className="text-sm text-ink-600">Credit: limit {formatINR(Number(credit.credit_limit || 0))} · used {formatINR(Number(credit.credit_used || 0))} · {credit.is_enabled ? "enabled" : "disabled by admin"}</p> : <p className="text-sm text-ink-500">Credit is disabled by default (COD only). Admin enables credit per retailer.</p>}
          </>
        ) : <p className="text-sm text-ink-500">No retailer application yet. <Link className="font-bold text-brand-600" href="/account/onboarding">Complete onboarding</Link></p>}
        <div className="flex flex-wrap gap-2 pt-2">
          <Link href={ROUTES.orders}><Button variant="secondary" size="sm">My orders</Button></Link>
          <Link href={ROUTES.notifications}><Button variant="secondary" size="sm">Notifications{unread ? ` (${unread} unread)` : ""}</Button></Link>
          <Link href={ROUTES.requests}><Button variant="secondary" size="sm">Product requests</Button></Link>
          <Link href={ROUTES.cart}><Button variant="secondary" size="sm">Cart</Button></Link>
          {profile.is_owner ? <Link href="/admin"><Button size="sm">Open ERP</Button></Link> : null}
        </div>
      </div>
    </div>
  );
}
