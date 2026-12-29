import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, StatusPill, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";

import { saveWarehouseAction } from "../actions";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v);
export default async function Page(){
 await requirePermission("inventory:view");
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("warehouses").select("*").order("name"):{data:[]};
 const list=(data??[]) as Row[];
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Warehouses</h1><p className="text-sm text-ink-500">Depots serving Gaya District & Bihar service areas.</p></div>
  <AdminCard title="Add warehouse"><form action={saveWarehouseAction} className="grid gap-3 sm:grid-cols-3">
   <Field label="Name"><input name="name" required className={inputCls}/></Field>
   <Field label="Code"><input name="code" required placeholder="e.g. GAYA-01" className={inputCls}/></Field>
   <Field label="District"><input name="district" defaultValue="Gaya" className={inputCls}/></Field>
   <Field label="State"><input name="state" defaultValue="Bihar" className={inputCls}/></Field>
   <Field label="PIN"><input name="pincode" pattern="[0-9]{6}" className={inputCls}/></Field>
   <Field label="Address"><input name="address" className={inputCls}/></Field>
   <label className="flex items-center gap-2 text-sm pt-6"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
   <div className="pt-6"><SubmitBtn>Save warehouse</SubmitBtn></div></form></AdminCard>
  {list.length===0?<EmptyNote>No warehouses yet. Create your depot before adding inventory.</EmptyNote>:<TableWrap><thead><tr><Th>Name</Th><Th>Code</Th><Th>District / State</Th><Th>Active</Th></tr></thead><tbody>
  {list.map(x=><tr key={x.id} className="border-t border-ink-100"><Td>{s(x.name)}</Td><Td>{s(x.code)}</Td><Td>{s(x.district)} · {s(x.state)} {s(x.pincode)}</Td><Td><StatusPill value={x.is_active?"active":"inactive"}/></Td></tr>)}
  </tbody></TableWrap>}</div>;
}
