import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, Field, SubmitBtn, inputCls } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];

import { saveSettingsAction } from "../actions";
import { claimFirstOwnerAction } from "@/app/actions/auth";
import { getCurrentProfile } from "@/lib/auth/session";
export default async function Page(){
 await requirePermission("settings:manage");
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("business_settings").select("*"):{data:[]};
 const settings=arr(data); const get=(k:string)=> (settings.find(x=>x.key===k)?.value??{}) as Record<string,unknown>;
 const company=get("company"); const rules=get("rules"); const profile=await getCurrentProfile();
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Business Settings</h1><p className="text-sm text-ink-500">Owner-controlled. Legal values are blank until the owner enters them — never invented.</p></div>
 {!profile?.is_owner? <AdminCard title="First-owner bootstrap"><p className="text-sm text-ink-500">If no owner exists yet, the signed-in verified account can claim ownership once. The database rejects this after an owner exists.</p>
  <form action={claimFirstOwnerAction} className="mt-3 flex flex-wrap items-end gap-2"><Field label="One-time bootstrap token"><input name="bootstrap_token" type="password" required minLength={16} autoComplete="off" className={inputCls}/></Field><SubmitBtn>Claim first owner (one-time)</SubmitBtn></form>
  <p className="mt-2 text-xs text-ink-400">Owner setup (once, in Supabase SQL Editor): choose a long random token, store only its hash — <code>insert into public.business_settings(key,value) values(&apos;owner_bootstrap_token_hash&apos;, jsonb_build_object(&apos;sha256&apos;, encode(digest(&apos;&lt;TOKEN&gt;&apos;,&apos;sha256&apos;),&apos;hex&apos;))) on conflict(key) do update set value=excluded.value;</code> — then enter the token above. Never share the token in chat/code.</p></AdminCard>:null}
 <AdminCard title="Company & billing (Maa Kali Enterprises)"><form action={saveSettingsAction} className="grid gap-3 sm:grid-cols-2">
  <Field label="Legal company name"><input name="legal_name" defaultValue={s(company.legal_name)==="—"?"Maa Kali Enterprises":s(company.legal_name)} className={inputCls}/></Field>
  <Field label="Customer brand"><input name="brand_name" defaultValue="Maharani Mart" className={inputCls}/></Field>
  <Field label="Registered address"><input name="address" defaultValue={s(company.address)==="—"?"":s(company.address)} placeholder="Owner to complete" className={inputCls}/></Field>
  <Field label="GSTIN"><input name="gstin" defaultValue={s(company.gstin)==="—"?"":s(company.gstin)} placeholder="Owner to complete" className={inputCls}/></Field>
  <Field label="Contact email"><input name="contact_email" defaultValue={s(company.contact_email)==="—"?"":s(company.contact_email)} className={inputCls}/></Field>
  <Field label="Contact phone"><input name="contact_phone" defaultValue={s(company.contact_phone)==="—"?"":s(company.contact_phone)} className={inputCls}/></Field>
  <Field label="Support hours"><input name="support_hours" defaultValue={s(company.support_hours)==="—"?"":s(company.support_hours)} className={inputCls}/></Field>
  <div className="grid gap-3 sm:grid-cols-2"><Field label="Minimum order value ₹"><input name="min_order_value" type="number" step="0.01" defaultValue={s(rules.min_order_value)==="—"?"":s(rules.min_order_value)} className={inputCls}/></Field>
  <Field label="Delivery charge ₹"><input name="delivery_charge" type="number" step="0.01" defaultValue={s(rules.delivery_charge)==="—"?"":s(rules.delivery_charge)} className={inputCls}/></Field></div>
  <Field label="Policy notes"><input name="notes" defaultValue={s(rules.notes)==="—"?"":s(rules.notes)} className={inputCls}/></Field>
  <div><SubmitBtn>Save settings</SubmitBtn></div></form></AdminCard></div>;
}
