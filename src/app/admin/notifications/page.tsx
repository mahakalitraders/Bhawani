import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, EmptyNote, Th, Td, TableWrap, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { sendNotificationAction } from "../actions";
export default async function Page(){
 await requirePermission("orders:update");
 const list=await q("notifications"); const profiles=await q("profiles");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Notifications</h1><p className="text-sm text-ink-500">In-app notifications only — WhatsApp is not required for ordering or operations.</p></div>
 <AdminCard title="Send notification"><form action={sendNotificationAction} className="grid gap-3 sm:grid-cols-2">
  <Field label="Recipient user"><select name="user_id" required className={inputCls}>{profiles.map(p=><option key={p.id} value={p.id}>{s(p.email)}</option>)}</select></Field>
  <Field label="Title"><input name="title" required className={inputCls}/></Field>
  <Field label="Type"><select name="type" className={inputCls}>{["info","order","retailer","invoice","return","credit","inventory"].map(x=><option key={x} value={x}>{x}</option>)}</select></Field>
  <Field label="Message"><input name="body" required className={inputCls}/></Field>
  <div><SubmitBtn>Send</SubmitBtn></div></form></AdminCard>
 {list.length===0?<EmptyNote>No notifications sent yet.</EmptyNote>:<TableWrap><thead><tr><Th>To</Th><Th>Title</Th><Th>Body</Th><Th>Read</Th><Th>When</Th></tr></thead><tbody>
 {list.map(n=><tr key={n.id} className="border-t border-ink-100"><Td className="text-xs">{s(n.user_id)}</Td><Td>{s(n.title)}</Td><Td>{s(n.body)}</Td><Td>{n.is_read?"Yes":"No"}</Td><Td className="text-xs">{s(n.created_at)}</Td></tr>)}
 </tbody></TableWrap>}</div>;
}
