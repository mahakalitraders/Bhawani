import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { orderStatusAction } from "../actions";
export default async function Page({searchParams}:{searchParams:Promise<{q?:string}>}){
 await requirePermission("orders:view");
 const {q:term}=await searchParams; const query=(term??"").trim().toLowerCase();
 const orders=await q("orders"); const filtered=query?orders.filter(o=>(s(o.order_number)+s(o.status)).toLowerCase().includes(query)):orders;
 const retailers=await q("retailer_profiles"); const rname=(id:unknown)=>s(retailers.find(r=>r.id===id)?.business_name);
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Orders (COD)</h1><p className="text-sm text-ink-500">Server-priced COD/Credit orders. Cancelling releases reserved stock.</p></div>
 <form className="flex gap-2"><input name="q" defaultValue={term??""} placeholder="Search order number / status" className={inputCls}/><SubmitBtn>Search</SubmitBtn></form>
 {filtered.length===0?<EmptyNote>No orders found. Orders appear here after an approved retailer checks out.</EmptyNote>:
 <TableWrap><thead><tr><Th>Order</Th><Th>Retailer</Th><Th>Total</Th><Th>Payment</Th><Th>Status</Th><Th>Update</Th></tr></thead><tbody>
 {filtered.map(o=><tr key={o.id} className="border-t border-ink-100 align-top"><Td><b>{s(o.order_number)}</b><div className="text-xs text-ink-400">{s(o.created_at)}</div></Td><Td>{rname(o.retailer_id)}</Td><Td>{formatINR(Number(o.grand_total||0))}<div className="text-xs text-ink-400">Tax {formatINR(Number(o.tax_total||0))}</div></Td><Td>{s(o.payment_mode)}</Td><Td><StatusPill value={s(o.status)}/></Td>
 <Td><form action={orderStatusAction} className="flex flex-wrap gap-1.5"><input type="hidden" name="order_id" value={o.id}/>
  <select name="to_status" className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs">{["pending","confirmed","processing","packed","dispatched","out_for_delivery","delivered","cancelled"].map(x=><option key={x} value={x}>{x}</option>)}</select>
  <input name="notes" placeholder="Note" className="h-8 rounded-lg border border-ink-200 px-2 text-xs"/><SmallBtn>Update</SmallBtn></form></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
