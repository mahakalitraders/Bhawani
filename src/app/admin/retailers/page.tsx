import { createSupabaseServerClient } from "@/lib/supabase/server";
import { requirePermission } from "@/lib/auth/permissions";
import { AdminCard, SmallBtn, StatusPill, EmptyNote, Th, Td, TableWrap } from "@/components/admin/ui";
type Row={id:string;[k:string]:unknown}; const s=(v:unknown)=>v==null?"—":String(v); const arr=(d:unknown)=> (Array.isArray(d)?d:[]) as Row[];
async function q(table:string, order="created_at"){ const supabase=await createSupabaseServerClient(); if(!supabase) return [] as Row[]; const {data}=await supabase.from(table).select("*").order(order as never,{ascending:false}); return arr(data); }

import { retailerStatusAction, kycReviewAction } from "../actions";
export default async function Page(){
 await requirePermission("retailers:view");
 const list=await q("retailer_profiles");
 const kyc=await q("retailer_kyc");
 const addrs=await q("retailer_addresses");
 return <div className="space-y-6"><div><h1 className="font-display text-2xl font-extrabold">Retailers &amp; KYC</h1><p className="text-sm text-ink-500">Approve / reject / suspend / reactivate. KYC files stay in private storage.</p></div>
 {list.length===0?<EmptyNote>No retailer applications yet. Retailers appear here after registration + email verification.</EmptyNote>:
 <TableWrap><thead><tr><Th>Business</Th><Th>Owner</Th><Th>Mobile</Th><Th>GSTIN</Th><Th>Status</Th><Th>Review</Th></tr></thead><tbody>
 {list.map(r=><tr key={r.id} className="border-t border-ink-100 align-top"><Td><b>{s(r.business_name)}</b><div className="text-xs text-ink-400">{s(r.business_type)}</div></Td><Td>{s(r.owner_name)}</Td><Td>{s(r.mobile)}</Td><Td>{s(r.gstin)}</Td><Td><StatusPill value={s(r.status)}/>{r.rejection_reason?<div className="text-xs text-red-600">{s(r.rejection_reason)}</div>:null}</Td>
 <Td><form action={retailerStatusAction} className="flex flex-wrap gap-1.5"><input type="hidden" name="retailer_id" value={r.id}/>
  <select name="status" className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs"><option value="approved">Approve</option><option value="under_review">Under review</option><option value="rejected">Reject</option><option value="suspended">Suspend</option><option value="pending">Reset to pending (reactivate)</option></select>
  <input name="reason" placeholder="Reason (reject/suspend)" className="h-8 rounded-lg border border-ink-200 px-2 text-xs"/>
  <SmallBtn>Apply</SmallBtn></form></Td></tr>)}
 </tbody></TableWrap>}
 <AdminCard title="KYC documents">
  {kyc.length===0?<p className="text-sm text-ink-500">No KYC documents uploaded yet.</p>:
  <div className="space-y-2">{kyc.map(k=><form key={k.id} action={kycReviewAction} className="flex flex-wrap items-center gap-2 rounded-xl bg-ink-50 px-3 py-2 text-sm">
   <input type="hidden" name="kyc_id" value={k.id}/><span><b>{s(k.document_type)}</b> · {s(k.storage_path)} · <StatusPill value={s(k.status)}/></span>
   <select name="status" className="h-8 rounded-lg border border-ink-200 bg-white px-2 text-xs"><option value="verified">Verify</option><option value="rejected">Reject</option><option value="pending">Pending</option></select>
   <input name="notes" placeholder="Notes" className="h-8 rounded-lg border border-ink-200 px-2 text-xs"/><SmallBtn>Save</SmallBtn></form>)}
  </div>}
  <p className="mt-3 text-xs text-ink-400">Addresses on file: {addrs.length}. Open signed URLs for KYC files are generated server-side only for authorised staff (private bucket).</p>
 </AdminCard></div>;
}
