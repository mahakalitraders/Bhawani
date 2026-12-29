import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { EmptyNote, Th, Td, TableWrap } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

export default async function Page(){
 await requirePermission("audit:view");
 const list=await q("audit_logs");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Audit Logs</h1><p className="text-sm text-ink-500">Sensitive ERP actions recorded server-side.</p></div>
 {list.length===0?<EmptyNote>No audit events yet. Actions in this ERP write audit rows automatically.</EmptyNote>:
 <TableWrap><thead><tr><Th>When</Th><Th>Actor</Th><Th>Action</Th><Th>Entity</Th><Th>Metadata</Th></tr></thead><tbody>
 {list.map(a=><tr key={a.id} className="border-t border-ink-100"><Td className="text-xs">{s(a.created_at)}</Td><Td className="text-xs">{s(a.actor_id)}</Td><Td><b>{s(a.action)}</b></Td><Td>{s(a.entity_type)}<div className="text-xs text-ink-400">{s(a.entity_id)}</div></Td><Td className="max-w-xs truncate text-xs">{JSON.stringify(a.metadata)}</Td></tr>)}
 </tbody></TableWrap>}</div>;
}
