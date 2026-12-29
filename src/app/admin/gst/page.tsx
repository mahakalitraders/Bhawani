import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { EmptyNote, Th, Td, TableWrap } from "@/components/admin/ui";
import { formatINR } from "@/lib/utils";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

export default async function Page(){
 await requirePermission("reports:view");
 const invs=await q("invoices");
 const taxable=invs.reduce((a,i)=>a+Number(i.taxable_value||0),0);
 const cgst=invs.reduce((a,i)=>a+Number(i.cgst||0),0); const sgst=invs.reduce((a,i)=>a+Number(i.sgst||0),0); const igst=invs.reduce((a,i)=>a+Number(i.igst||0),0);
 const byRate=new Map<string,number>(); for(const i of invs){ byRate.set(s(i.financial_year), (byRate.get(s(i.financial_year))??0)+Number(i.grand_total||0)); }
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">GST Reports</h1><p className="text-sm text-ink-500">Totals computed live from issued invoices. Export via your accountant’s tooling from this data.</p></div>
 <div className="grid gap-4 sm:grid-cols-4">{[["Taxable value",taxable],["CGST",cgst],["SGST",sgst],["IGST",igst]].map(([l,v])=><div key={l as string} className="rounded-2xl border border-ink-100 bg-white p-5 shadow-card"><p className="text-xs font-bold uppercase text-ink-400">{l}</p><p className="mt-1 font-display text-xl font-extrabold">{formatINR(Number(v))}</p></div>)}</div>
 {invs.length===0?<EmptyNote>No issued invoices — GST totals will appear after invoicing.</EmptyNote>:
 <TableWrap><thead><tr><Th>Invoice</Th><Th>FY</Th><Th>Taxable</Th><Th>CGST</Th><Th>SGST</Th><Th>IGST</Th><Th>Total</Th></tr></thead><tbody>
 {invs.map(i=><tr key={i.id} className="border-t border-ink-100"><Td>{s(i.invoice_number)}</Td><Td>{s(i.financial_year)}</Td><Td>{formatINR(Number(i.taxable_value||0))}</Td><Td>{formatINR(Number(i.cgst||0))}</Td><Td>{formatINR(Number(i.sgst||0))}</Td><Td>{formatINR(Number(i.igst||0))}</Td><Td>{formatINR(Number(i.grand_total||0))}</Td></tr>)}
 </tbody></TableWrap>}</div>;
}
