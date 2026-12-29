import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { assignRoleAction, saveRoleAction } from "../actions";
export default async function Page(){
 await requirePermission("staff:manage");
 const roles=await q("roles","name"); const perms=await q("permissions","key"); const profiles=await q("profiles");
 const supabase=await createSupabaseServerClient(); const ur= supabase?arr((await supabase.from("user_roles").select("*")).data):[];
 const roleName=(id:unknown)=> s(roles.find(r=>r.id===id)?.name);
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Roles &amp; Permissions</h1><p className="text-sm text-ink-500">Owner bypasses all checks. Staff cannot modify their own roles (server-enforced).</p></div>
 <AdminCard title="Create / replace role permissions"><form action={saveRoleAction} className="grid gap-3">
  <div className="grid gap-3 sm:grid-cols-2"><Field label="Role name (existing name updates it)"><input name="name" required className={inputCls}/></Field>
  <Field label="Existing role id (optional)"><input name="id" placeholder="leave blank for new" className={inputCls}/></Field></div>
  <Field label="Description"><input name="description" className={inputCls}/></Field>
  <div><span className={"mb-1 block text-xs font-semibold uppercase text-ink-500"}>Permissions</span>
   <div className="grid gap-1.5 sm:grid-cols-3">{perms.map(p=><label key={p.id} className="flex items-center gap-2 rounded-lg bg-ink-50 px-2 py-1.5 text-sm"><input type="checkbox" name="permission_ids" value={p.id}/>{s(p.key)}</label>)}</div>
   {perms.length===0?<p className="text-sm text-ink-500">Permission catalogue not seeded yet (run migration 4).</p>:null}</div>
  <div><SubmitBtn>Save role</SubmitBtn></div></form></AdminCard>
 <AdminCard title="Assign / revoke role"><form action={assignRoleAction} className="flex flex-wrap items-end gap-3">
  <Field label="User"><select name="user_id" required className={inputCls}>{profiles.map(p=><option key={p.id} value={p.id}>{s(p.email)}</option>)}</select></Field>
  <Field label="Role"><select name="role_id" required className={inputCls}>{roles.map(r=><option key={r.id} value={r.id}>{s(r.name)}</option>)}</select></Field>
  <Field label="Action"><select name="action_kind" className={inputCls}><option value="assign">Assign</option><option value="revoke">Revoke</option></select></Field>
  <SubmitBtn>Apply</SubmitBtn></form>
  <ul className="mt-4 space-y-1 text-sm">{ur.map(x=><li key={x.user_id+"-"+x.role_id} className="rounded-lg bg-ink-50 px-3 py-2">{s(x.user_id)} → <b>{roleName(x.role_id)}</b></li>)}</ul>
  {ur.length===0?<p className="mt-3 text-sm text-ink-500">No role assignments yet.</p>:null}
  <p className="mt-3 text-xs text-ink-400">Roles: {roles.map(r=>s(r.name)).join(", ")||"none (seed migration 4)"}</p></AdminCard></div>;
}
