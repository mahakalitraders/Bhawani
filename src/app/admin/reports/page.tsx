import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

export default async function Page(){
 await requirePermission("reports:view");
 const [orders, retailers, products, invs, credits, rets] = await Promise.all([q("orders"),q("retailer_profiles"),q("products"),q("invoices"),q("credit_accounts"),q("returns")]);
 const revenue=invs.reduce((a,i)=>a+Number(i.grand_total||0),0);
 const outstanding=credits.reduce((a,c)=>a+Number(c.credit_used||0),0);
 const byStatus: Record<string,number>={}; for(const o of orders){ byStatus[s(o.status)]=(byStatus[s(o.status)]??0)+1; }
 const cards=[["Total orders",orders.length],["Approved retailers",retailers.filter(r=>r.status==="approved").length],["Pending retailers",retailers.filter(r=>r.status==="pending").length],["Published products",products.filter(p=>p.status==="published").length],["Invoices issued",invs.length],["Invoiced revenue",formatINR(revenue)],["Outstanding credit",formatINR(outstanding)],["Return requests",rets.length]];
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Analytics &amp; Reports</h1><p className="text-sm text-ink-500">Live aggregates — no sample metrics.</p></div>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(([l,v])=><div key={l as string} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><p className="text-xs font-bold uppercase text-ink-400">{l}</p><p className="mt-1 font-display text-2xl font-extrabold">{v}</p></div>)}</div>
 <AdminCard title="Orders by status"><ul className="space-y-1 text-sm">{Object.entries(byStatus).map(([k,v])=><li key={k} className="flex justify-between rounded-lg bg-ink-50 px-3 py-2"><span>{k}</span><b>{v}</b></li>)}{Object.keys(byStatus).length===0?<li className="text-ink-500">No orders yet.</li>:null}</ul></AdminCard></div>;
}
