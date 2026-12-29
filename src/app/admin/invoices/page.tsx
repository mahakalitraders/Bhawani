import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { generateInvoiceAction } from "../actions";
export default async function Page(){
 await requirePermission("finance:view");
 const invs=await q("invoices"); const orders=await q("orders"); const retailers=await q("retailer_profiles");
 const rname=(id:unknown)=>s(retailers.find(r=>r.id===id)?.business_name); const onum=(id:unknown)=>s(orders.find(o=>o.id===id)?.order_number);
 const payable=orders.filter(o=>!invs.some(i=>i.order_id===o.id && i.status==="issued"));
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">GST Invoices</h1><p className="text-sm text-ink-500">FY-sequential numbering, CGST/SGST for Bihar else IGST. Company GSTIN/address come from Business Settings — never invented.</p></div>
 <AdminCard title="Generate invoice for order"><form action={generateInvoiceAction} className="flex flex-wrap items-end gap-3">
  <Field label="Order without invoice"><select name="order_id" required className={inputCls}>{payable.map(o=><option key={o.id} value={o.id}>{s(o.order_number)} · {rname(o.retailer_id)} · {formatINR(Number(o.grand_total||0))}</option>)}</select></Field>
  <SubmitBtn>Generate GST invoice</SubmitBtn></form>{payable.length===0?<p className="mt-2 text-sm text-ink-500">No payable orders awaiting invoices.</p>:null}</AdminCard>
 {invs.length===0?<EmptyNote>No invoices issued yet.</EmptyNote>:
 <TableWrap><thead><tr><Th>Invoice</Th><Th>Order</Th><Th>Retailer</Th><Th>Taxable</Th><Th>CGST/SGST/IGST</Th><Th>Total</Th><Th>Status</Th></tr></thead><tbody>
 {invs.map(i=><tr key={i.id} className="border-t border-ink-100"><Td><b>{s(i.invoice_number)}</b><div className="text-xs text-ink-400">{s(i.financial_year)} · {s(i.invoice_date)}</div></Td><Td>{onum(i.order_id)}</Td><Td>{rname(i.retailer_id)}</Td><Td>{formatINR(Number(i.taxable_value||0))}</Td><Td>{formatINR(Number(i.cgst||0))} / {formatINR(Number(i.sgst||0))} / {formatINR(Number(i.igst||0))}</Td><Td>{formatINR(Number(i.grand_total||0))}</Td><Td><StatusPill value={s(i.status)}/> <a className="ml-2 font-bold text-brand-600" href={`/api/invoices/${i.id}/pdf`} target="_blank" rel="noreferrer">PDF</a></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
