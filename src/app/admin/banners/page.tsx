import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { saveBannerAction, deleteBannerAction } from "../actions";
export default async function Page(){
 await requirePermission("content:manage");
 const list=await q("banners","sort_order");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Banners</h1><p className="text-sm text-ink-500">Homepage carousel. Autoplay 2–15s, pauses on hover/reduced motion.</p></div>
 <AdminCard title="Add banner"><form action={saveBannerAction} className="grid gap-3 sm:grid-cols-3">
  <Field label="Title"><input name="title" required className={inputCls}/></Field>
  <Field label="Subtitle"><input name="subtitle" className={inputCls}/></Field>
  <Field label="Image URL"><input name="image_url" className={inputCls}/></Field>
  <Field label="Link URL"><input name="link_url" className={inputCls}/></Field>
  <Field label="CTA label"><input name="cta_label" className={inputCls}/></Field>
  <div className="grid grid-cols-2 gap-2"><Field label="Sort"><input name="sort_order" type="number" defaultValue={0} className={inputCls}/></Field>
  <Field label="Autoplay ms"><input name="autoplay_ms" type="number" defaultValue={5000} min={2000} max={15000} className={inputCls}/></Field></div>
  <Field label="Starts at"><input name="starts_at" type="datetime-local" className={inputCls}/></Field>
  <Field label="Ends at"><input name="ends_at" type="datetime-local" className={inputCls}/></Field>
  <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
  <div className="pt-2"><SubmitBtn>Save banner</SubmitBtn></div></form></AdminCard>
 {list.length===0?<EmptyNote>No banners yet.</EmptyNote>:<TableWrap><thead><tr><Th>Title</Th><Th>Window</Th><Th>Active</Th><Th>Actions</Th></tr></thead><tbody>
 {list.map(b=><tr key={b.id} className="border-t border-ink-100"><Td>{s(b.title)}</Td><Td className="text-xs">{s(b.starts_at)} → {s(b.ends_at)}</Td><Td><StatusPill value={b.is_active?"active":"inactive"}/></Td><Td><form action={deleteBannerAction}><input type="hidden" name="id" value={b.id}/><SmallBtn tone="danger">Deactivate</SmallBtn></form></Td></tr>)}
 </tbody></TableWrap>}</div>;
}
