import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap } from "@/components/admin/ui";

import { deleteBrandAction } from "../actions";
import { BrandForm } from "@/components/admin/brand-form";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v);
export default async function Page(){
 await requirePermission("products:view");
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("brands").select("*").order("name"):{data:[]};
 const list=(data??[]) as Row[];
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Brands</h1><p className="text-sm text-ink-500">Manage brands shown in the catalogue.</p></div>
  <AdminCard title="Add brand"><BrandForm/></AdminCard>
  {list.length===0?<EmptyNote>No brands yet.</EmptyNote>:<TableWrap><thead><tr><Th>Brand</Th><Th>Slug</Th><Th>Status</Th><Th>Actions</Th></tr></thead><tbody>
  {list.map(b=><tr key={b.id} className="border-t border-ink-100"><Td>{s(b.name)}</Td><Td>{s(b.slug)}</Td><Td><StatusPill value={b.is_active?"active":"inactive"}/></Td><Td><form action={deleteBrandAction}><input type="hidden" name="id" value={b.id}/><SmallBtn tone="danger">Deactivate</SmallBtn></form></Td></tr>)}
  </tbody></TableWrap>}</div>;
}
