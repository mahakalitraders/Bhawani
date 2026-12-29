import Link from "next/link";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { saveProductRequestAction } from "@/app/actions/orders";
import { ROUTES } from "@/lib/constants";
import { StatusPill } from "@/components/admin/ui";
export const dynamic="force-dynamic";
export default async function Page({searchParams}:{searchParams:Promise<{saved?:string;error?:string}>}){
 const params=await searchParams; const profile=await getCurrentProfile();
 if(!profile) return <div className="mx-auto max-w-2xl px-4 py-12 text-center"><h1 className="font-display text-2xl font-extrabold">Sign in</h1><Link href={ROUTES.login} className="mt-3 inline-block font-bold text-brand-600">Sign in</Link></div>;
 const retailer=await getRetailerForUser(profile.id) as Record<string,unknown>|null;
 const supabase=await createSupabaseServerClient();
 let list: Array<Record<string,unknown>>=[];
 if(supabase&&retailer) list=((await supabase.from("product_requests").select("*").eq("retailer_id",retailer.id).order("created_at",{ascending:false})).data??[]) as Array<Record<string,unknown>>;
 const inputCls="mt-1 h-11 w-full rounded-xl border border-ink-200 bg-ink-50 px-3.5 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100";
 return <div className="mx-auto max-w-3xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Product requests</h1><p className="mt-1 text-sm text-ink-500">Can’t find a product? Tell us — the owner reviews every request.</p>
 {params.saved?<p className="mt-4 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">Request submitted.</p>:null}{params.error?<p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{params.error}</p>:null}
 <form action={saveProductRequestAction} className="mt-6 space-y-3 rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
  <div><label className="text-sm font-semibold">Product name</label><input name="product_name" required className={inputCls}/></div>
  <div className="grid gap-3 sm:grid-cols-2"><div><label className="text-sm font-semibold">Brand (optional)</label><input name="brand_name" className={inputCls}/></div><div><label className="text-sm font-semibold">Expected qty</label><input name="requested_qty" type="number" className={inputCls}/></div></div>
  <div><label className="text-sm font-semibold">Details</label><input name="description" className={inputCls}/></div>
  <button className="h-11 rounded-full bg-brand-600 px-6 text-sm font-bold text-white hover:bg-brand-700">Submit request</button></form>
 <ul className="mt-6 space-y-2">{list.map(r=><li key={String(r.id)} className="rounded-xl bg-white px-4 py-3 text-sm shadow-card"><b>{String(r.product_name)}</b> · <StatusPill value={String(r.status)}/><div className="text-xs text-ink-400">{String(r.created_at)}</div></li>)}</ul>
 </div>;
}
