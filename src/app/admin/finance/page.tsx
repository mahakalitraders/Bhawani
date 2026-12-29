import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { saveCreditAction } from "../actions";
export default async function Page(){
 await requirePermission("finance:view");
 const credits=await q("credit_accounts"); const retailers=await q("retailer_profiles"); const rname=(id:unknown)=>s(retailers.find(r=>r.id===id)?.business_name);
 const outstanding=credits.reduce((a,c)=>a+Number(c.credit_used||0),0);
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Finance &amp; Credit</h1><p className="text-sm text-ink-500">Outstanding credit (admin-controlled): <b>{formatINR(outstanding)}</b>. Credit orders are blocked server-side beyond limits.</p></div>
 <AdminCard title="Set retailer credit"><form action={saveCreditAction} className="grid gap-3 sm:grid-cols-3">
  <Field label="Retailer"><select name="retailer_id" required className={inputCls}>{retailers.map(r=><option key={r.id} value={r.id}>{s(r.business_name)}</option>)}</select></Field>
  <Field label="Credit limit ₹"><input name="credit_limit" type="number" step="0.01" required className={inputCls}/></Field>
  <Field label="Due days"><input name="due_days" type="number" defaultValue={0} className={inputCls}/></Field>
  <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_enabled"/> Credit enabled</label>
  <div className="pt-2"><SubmitBtn>Save credit terms</SubmitBtn></div></form></AdminCard>
 {credits.length===0?<EmptyNote>No credit accounts yet. COD remains the default for all retailers.</EmptyNote>:
 <TableWrap><thead><tr><Th>Retailer</Th><Th>Limit</Th><Th>Used</Th><Th>Available</Th><Th>Due days</Th><Th>Enabled</Th></tr></thead><tbody>
 {credits.map(c=><tr key={c.id} className="border-t border-ink-100"><Td>{rname(c.retailer_id)}</Td><Td>{formatINR(Number(c.credit_limit||0))}</Td><Td>{formatINR(Number(c.credit_used||0))}</Td><Td>{formatINR(Math.max(0,Number(c.credit_limit||0)-Number(c.credit_used||0)))}</Td><Td>{s(c.due_days)}</Td><Td><StatusPill value={c.is_enabled?"active":"inactive"}/></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
