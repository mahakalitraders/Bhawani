import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";

import { saveCategoryAction, deleteCategoryAction } from "../actions";
type Row={id:string;[k:string]:unknown};
const s=(v:unknown)=>v==null?"—":String(v);
export default async function Page(){
 await requirePermission("products:view");
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("categories").select("*").order("sort_order").order("name"):{data:[]};
 const list=(data??[]) as Row[];
 return <div className="space-y-6">
  <div><h1 className="font-display text-2xl font-extrabold">Categories</h1><p className="text-sm text-ink-500">Create, organise (parent) and activate/deactivate categories.</p></div>
  <AdminCard title="Add / edit category">
   <form action={saveCategoryAction} className="grid gap-3 sm:grid-cols-3">
    <Field label="Name"><input name="name" required className={inputCls}/></Field>
    <Field label="Slug (auto if blank)"><input name="slug" className={inputCls}/></Field>
    <Field label="Parent category"><select name="parent_id" className={inputCls}><option value="">None (top level)</option>{list.map(c=><option key={c.id} value={c.id}>{s(c.name)}</option>)}</select></Field>
    <Field label="Image URL"><input name="image_url" className={inputCls}/></Field>
    <Field label="Sort order"><input name="sort_order" type="number" defaultValue={0} className={inputCls}/></Field>
    <Field label="Show on home"><select name="show_on_home" className={inputCls}><option value="">No</option><option value="on">Yes</option></select></Field>
    <Field label="Description"><input name="description" className={inputCls}/></Field>
    <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
    <div className="pt-6"><SubmitBtn>Save category</SubmitBtn></div>
   </form></AdminCard>
  {list.length===0?<EmptyNote>No categories yet. Add your first real category above.</EmptyNote>:
  <TableWrap><thead><tr><Th>Name</Th><Th>Slug</Th><Th>Active</Th><Th>Home</Th><Th>Actions</Th></tr></thead><tbody>
   {list.map(c=><tr key={c.id} className="border-t border-ink-100"><Td>{s(c.name)}</Td><Td>{s(c.slug)}</Td><Td><StatusPill value={c.is_active?"active":"inactive"}/></Td><Td>{c.show_on_home?"Yes":"—"}</Td>
   <Td><div className="flex gap-2">
    <form action={saveCategoryAction}><input type="hidden" name="id" value={c.id}/><input type="hidden" name="name" value={s(c.name)}/><input type="hidden" name="slug" value={s(c.slug)}/><SmallBtn>Save</SmallBtn></form>
    <form action={deleteCategoryAction}><input type="hidden" name="id" value={c.id}/><SmallBtn tone="danger">Deactivate</SmallBtn></form>
   </div></Td></tr>)}
  </tbody></TableWrap>}
 </div>;
}
