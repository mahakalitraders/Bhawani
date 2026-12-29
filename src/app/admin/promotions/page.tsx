import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { savePromotionAction, deletePromotionAction } from "../actions";
export default async function Page(){
 await requirePermission("content:manage");
 const list=await q("promotions");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Promotions</h1><p className="text-sm text-ink-500">Announcements (strip), offer ticker, flash &amp; wholesale deals.</p></div>
 <AdminCard title="Add promotion"><form action={savePromotionAction} className="grid gap-3 sm:grid-cols-3">
  <Field label="Title"><input name="title" required className={inputCls}/></Field>
  <Field label="Type"><select name="promotion_type" className={inputCls}>{["announcement","offer_ticker","flash_deal","wholesale_deal","category","brand","product","retailer"].map(x=><option key={x} value={x}>{x}</option>)}</select></Field>
  <Field label="Discount %"><input name="discount_percent" type="number" step="0.01" className={inputCls}/></Field>
  <Field label="Detail / message"><input name="detail" className={inputCls}/></Field>
  <Field label="Link URL"><input name="link_url" className={inputCls}/></Field>
  <Field label="Priority"><input name="priority" type="number" defaultValue={0} className={inputCls}/></Field>
  <Field label="Starts at"><input name="starts_at" type="datetime-local" className={inputCls}/></Field>
  <Field label="Ends at"><input name="ends_at" type="datetime-local" className={inputCls}/></Field>
  <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
  <div><SubmitBtn>Save promotion</SubmitBtn></div></form></AdminCard>
 {list.length===0?<EmptyNote>No promotions yet.</EmptyNote>:<TableWrap><thead><tr><Th>Title</Th><Th>Type</Th><Th>Detail</Th><Th>Active</Th><Th>Actions</Th></tr></thead><tbody>
 {list.map(p=><tr key={p.id} className="border-t border-ink-100"><Td>{s(p.title)}</Td><Td>{s(p.promotion_type)}</Td><Td>{s(p.detail)}</Td><Td><StatusPill value={p.is_active?"active":"inactive"}/></Td><Td><form action={deletePromotionAction}><input type="hidden" name="id" value={p.id}/><SmallBtn tone="danger">Deactivate</SmallBtn></form></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
