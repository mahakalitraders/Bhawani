import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";

import { saveBrandAction, deleteBrandAction } from "../actions";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v);
export default async function Page(){
 await requirePermission("products:view");
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("brands").select("*").order("name"):{data:[]};
 const list=(data??[]) as Row[];
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Brands</h1><p className="text-sm text-ink-500">Manage brands shown in the catalogue.</p></div>
  <AdminCard title="Add brand"><form action={saveBrandAction} className="grid gap-3 sm:grid-cols-3">
   <Field label="Brand name"><input name="name" required className={inputCls}/></Field>
   <Field label="Slug (auto)"><input name="slug" className={inputCls}/></Field>
   <Field label="Logo URL"><input name="logo_url" className={inputCls}/></Field>
   <Field label="Description"><input name="description" className={inputCls}/></Field>
   <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
   <div className="pt-6"><SubmitBtn>Save brand</SubmitBtn></div></form></AdminCard>
  {list.length===0?<EmptyNote>No brands yet.</EmptyNote>:<TableWrap><thead><tr><Th>Brand</Th><Th>Slug</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>
  {list.map(b=><tr key={b.id} className="border-t border-ink-100"><Td>{s(b.name)}</Td><Td>{s(b.slug)}</Td><Td><StatusPill value={b.is_active?"active":"inactive"}/></Td><Td><form action={deleteBrandAction}><input type="hidden" name="id" value={b.id}/><SmallBtn tone="danger">Deactivate</SmallBtn></form></Td></tr>)}
  </tbody></TableWrap>}</div>;
}
