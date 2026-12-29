import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, StatusPill, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { saveDepartmentAction, saveStaffAction } from "../actions";
export default async function Page(){
 await requirePermission("staff:view");
 const depts=await q("departments","name"); const staff=await q("staff_profiles"); const profiles=await q("profiles");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Staff &amp; Departments</h1><p className="text-sm text-ink-500">Staff accounts are existing registered users assigned a department. Roles are managed under Roles &amp; Permissions.</p></div>
 <div className="grid gap-6 lg:grid-cols-2">
 <AdminCard title="Departments"><form action={saveDepartmentAction} className="grid gap-3">
   <Field label="Department name"><input name="name" required className={inputCls}/></Field>
   <Field label="Description"><input name="description" className={inputCls}/></Field>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
   <div><SubmitBtn>Add department</SubmitBtn></div></form>
   <ul className="mt-4 space-y-1 text-sm">{depts.map(d=><li key={d.id} className="flex justify-between rounded-lg bg-ink-50 px-3 py-2"><span>{s(d.name)}</span><StatusPill value={d.is_active?"active":"inactive"}/></li>)}</ul>
   {depts.length===0?<p className="mt-3 text-sm text-ink-500">No departments yet.</p>:null}</AdminCard>
 <AdminCard title="Assign staff profile"><form action={saveStaffAction} className="grid gap-3">
   <Field label="Registered user (profile)"><select name="user_id" required className={inputCls}>{profiles.map(p=><option key={p.id} value={p.id}>{s(p.email)} {p.is_owner?"(Owner)":""}</option>)}</select></Field>
   <Field label="Department"><select name="department_id" className={inputCls}><option value="">—</option>{depts.map(d=><option key={d.id} value={d.id}>{s(d.name)}</option>)}</select></Field>
   <Field label="Employee code"><input name="employee_code" className={inputCls}/></Field>
   <Field label="Designation"><input name="designation" className={inputCls}/></Field>
   <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked/> Active</label>
   <div><SubmitBtn>Save staff profile</SubmitBtn></div></form>
   <ul className="mt-4 space-y-1 text-sm">{staff.map(x=><li key={x.id} className="rounded-lg bg-ink-50 px-3 py-2">User {s(x.user_id)} · {s(x.designation)} · <StatusPill value={x.is_active?"active":"inactive"}/></li>)}</ul>
   {staff.length===0?<p className="mt-3 text-sm text-ink-500">No staff profiles yet.</p>:null}</AdminCard></div></div>;
}
