import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { adjustInventoryAction } from "../actions";
export default async function Page(){
 await requirePermission("inventory:view");
 const warehouses=await q("warehouses","name"); const products=await q("products","name"); const inv=await q("inventory"); const batches=await q("inventory_batches"); const moves=await q("stock_movements");
 const prodName=(id:unknown)=>s(products.find(p=>p.id===id)?.name); const whName=(id:unknown)=>s(warehouses.find(p=>p.id===id)?.name);
 const low=inv.filter(x=>Number(x.quantity_available)<=Number(x.low_stock_threshold||0));
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Inventory &amp; Batches</h1><p className="text-sm text-ink-500">Adjustments are audited as stock movements. Negative stock is blocked server-side.</p></div>
 <AdminCard title="Adjust stock"><form action={adjustInventoryAction} className="grid gap-3 sm:grid-cols-3">
  <Field label="Warehouse"><select name="warehouse_id" required className={inputCls}>{warehouses.map(x=><option key={x.id} value={x.id}>{s(x.name)}</option>)}</select></Field>
  <Field label="Product"><select name="product_id" required className={inputCls}>{products.map(x=><option key={x.id} value={x.id}>{s(x.name)} ({s(x.sku)})</option>)}</select></Field>
  <Field label="Mode"><select name="mode" className={inputCls}><option value="adjust">Add/subtract delta</option><option value="set">Set absolute quantity</option></select></Field>
  <Field label="Delta (+/-)"><input name="delta" type="number" defaultValue={0} className={inputCls}/></Field>
  <Field label="Absolute quantity (set mode)"><input name="quantity" type="number" defaultValue={0} className={inputCls}/></Field>
  <Field label="Low-stock threshold"><input name="low_stock_threshold" type="number" defaultValue={0} className={inputCls}/></Field>
  <Field label="Batch number (optional)"><input name="batch_number" className={inputCls}/></Field>
  <Field label="Batch qty"><input name="batch_quantity" type="number" className={inputCls}/></Field>
  <Field label="Expiry date"><input name="expires_on" type="date" className={inputCls}/></Field>
  <Field label="Reason"><input name="reason" placeholder="Opening stock / purchase / correction" className={inputCls}/></Field>
  <div className="pt-6"><SubmitBtn>Apply adjustment</SubmitBtn></div></form></AdminCard>
 {low.length>0?<EmptyNote>Low-stock alerts ({low.length}): {low.map(x=>prodName(x.product_id)).join(", ")}</EmptyNote>:null}
 {inv.length===0?<EmptyNote>No inventory rows yet. Add opening stock above (warehouse + product required).</EmptyNote>:
 <TableWrap><thead><tr><Th>Product</Th><Th>Warehouse</Th><Th>Available</Th><Th>Reserved</Th><Th>Threshold</Th></tr></thead><tbody>
 {inv.map(x=><tr key={x.id} className="border-t border-ink-100"><Td>{prodName(x.product_id)}</Td><Td>{whName(x.warehouse_id)}</Td><Td>{s(x.quantity_available)}</Td><Td>{s(x.quantity_reserved)}</Td><Td>{s(x.low_stock_threshold)}</Td></tr>)}
 </tbody></TableWrap>}
 <AdminCard title="Batches & recent movements"><p className="text-sm">Batches: {batches.length} · Movements: {moves.length}</p>
 <ul className="mt-2 space-y-1 text-sm">{moves.slice(0,20).map(m=><li key={m.id} className="rounded-lg bg-ink-50 px-3 py-1.5">{s(m.movement_type)} · {prodName(m.product_id)} · qty {s(m.quantity)} · {s(m.reason)} · {s(m.created_at)}</li>)}</ul>
 {batches.length>0?<ul className="mt-2 space-y-1 text-sm">{batches.slice(0,20).map(b=><li key={b.id} className="rounded-lg bg-ink-50 px-3 py-1.5">Batch {s(b.batch_number)} · qty {s(b.quantity)} · expires {s(b.expires_on)}</li>)}</ul>:null}</AdminCard></div>;
}
