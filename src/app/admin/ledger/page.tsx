import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { addLedgerAction, recordCollectionAction, reviewCollectionAction } from "../actions";
export default async function Page(){
 await requirePermission("finance:view");
 const ledger=await q("ledger_entries"); const cols=await q("collections"); const retailers=await q("retailer_profiles"); const orders=await q("orders");
 const rname=(id:unknown)=>s(retailers.find(r=>r.id===id)?.business_name);
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Ledger &amp; Collections</h1><p className="text-sm text-ink-500">Offline/COD collections are recorded here and approved by finance. Balances are never client-editable.</p></div>
 <div className="grid gap-6 lg:grid-cols-2">
 <AdminCard title="Add ledger entry"><form action={addLedgerAction} className="grid gap-3">
  <Field label="Retailer"><select name="retailer_id" required className={inputCls}>{retailers.map(r=><option key={r.id} value={r.id}>{s(r.business_name)}</option>)}</select></Field>
  <Field label="Type"><select name="entry_type" className={inputCls}>{["opening","invoice_debit","payment_credit","adjustment","return_credit"].map(x=><option key={x} value={x}>{x}</option>)}</select></Field>
  <Field label="Amount ₹"><input name="amount" type="number" step="0.01" required className={inputCls}/></Field>
  <Field label="Description"><input name="description" className={inputCls}/></Field>
  <div><SubmitBtn>Add entry</SubmitBtn></div></form></AdminCard>
 <AdminCard title="Record collection"><form action={recordCollectionAction} className="grid gap-3">
  <Field label="Retailer"><select name="retailer_id" required className={inputCls}>{retailers.map(r=><option key={r.id} value={r.id}>{s(r.business_name)}</option>)}</select></Field>
  <Field label="Order (optional)"><select name="order_id" className={inputCls}><option value="">—</option>{orders.map(o=><option key={o.id} value={o.id}>{s(o.order_number)}</option>)}</select></Field>
  <div className="grid gap-3 sm:grid-cols-2"><Field label="Amount ₹"><input name="amount" type="number" step="0.01" required className={inputCls}/></Field>
  <Field label="Type"><select name="collection_type" className={inputCls}><option value="COD">COD</option><option value="CREDIT">Credit payment</option></select></Field></div>
  <div className="grid gap-3 sm:grid-cols-2"><Field label="Method"><select name="method" className={inputCls}><option>Cash</option><option>UPI (offline)</option><option>Bank transfer (offline)</option><option>Cheque</option></select></Field>
  <Field label="Reference"><input name="reference_number" className={inputCls}/></Field></div>
  <div><SubmitBtn>Record (pending approval)</SubmitBtn></div></form></AdminCard></div>
 <AdminCard title="Collections queue">
  {cols.length===0?<p className="text-sm text-ink-500">No collections recorded yet.</p>:
  <div className="space-y-2">{cols.map(c=><form key={c.id} action={reviewCollectionAction} className="flex flex-wrap items-center gap-2 rounded-xl bg-ink-50 px-3 py-2 text-sm">
   <input type="hidden" name="collection_id" value={c.id}/><span><b>{rname(c.retailer_id)}</b> · {formatINR(Number(c.amount||0))} · {s(c.collection_type)} · {s(c.method)} · <StatusPill value={s(c.status)}/></span>
   <select name="status" className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs"><option value="approved">Approve</option><option value="rejected">Reject</option></select><SmallBtn>Review</SmallBtn></form>)}
  </div>}</AdminCard>
 {ledger.length===0?<EmptyNote>No ledger entries yet.</EmptyNote>:
 <TableWrap><thead><tr><Th>Retailer</Th><Th>Type</Th><Th>Amount</Th><Th>Description</Th><Th>Date</Th></tr></thead><tbody>
 {ledger.map(l=><tr key={l.id} className="border-t border-ink-100"><Td>{rname(l.retailer_id)}</Td><Td>{s(l.entry_type)}</Td><Td>{formatINR(Number(l.amount||0))}</Td><Td>{s(l.description)}</Td><Td className="text-xs">{s(l.created_at)}</Td></tr>)}
 </tbody></TableWrap>}</div>;
}
