import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { returnStatusAction } from "../actions";
export default async function Page(){
 await requirePermission("orders:view");
 const rets=await q("returns"); const retailers=await q("retailer_profiles"); const rname=(id:unknown)=>s(retailers.find(r=>r.id===id)?.business_name);
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Returns</h1><p className="text-sm text-ink-500">Approve → inspect → complete restocks inventory.</p></div>
 {rets.length===0?<EmptyNote>No return requests yet.</EmptyNote>:
 <TableWrap><thead><tr><Th>Retailer</Th><Th>Reason</Th><Th>Status</Th><Th>Review</Th></tr></thead><tbody>
 {rets.map(r=><tr key={r.id} className="border-t border-ink-100"><Td>{rname(r.retailer_id)}</Td><Td>{s(r.reason)}</Td><Td><StatusPill value={s(r.status)}/></Td>
 <Td><form action={returnStatusAction} className="flex flex-wrap gap-1.5"><input type="hidden" name="return_id" value={r.id}/>
 <select name="status" className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs">{["approved","rejected","inspected","completed"].map(x=><option key={x} value={x}>{x}</option>)}</select>
 <input name="notes" placeholder="Admin notes" className="h-8 rounded-lg border border-ink-200 px-2 text-xs"/><SmallBtn>Save</SmallBtn></form></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
