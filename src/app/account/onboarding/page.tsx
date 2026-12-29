import Link from "next/link";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ROUTES } from "@/lib/constants";
import { StatusPill } from "@/components/admin/ui";
import { uploadKycAction } from "@/app/actions/orders";
export const dynamic="force-dynamic";
export default async function Page(){
 const profile=await getCurrentProfile();
 if(!profile) return <div className="mx-auto max-w-2xl px-4 py-12 text-center"><h1 className="font-display text-2xl font-extrabold">Sign in first</h1><p className="mt-2 text-sm text-ink-500">Verify your email, sign in, then complete onboarding.</p><Link href={ROUTES.login} className="mt-4 inline-block font-bold text-brand-600">Sign in</Link></div>;
 const retailer=await getRetailerForUser(profile.id) as Record<string,unknown>|null;
 const supabase=await createSupabaseServerClient();
 let kyc: Array<Record<string,unknown>>=[]; let addrs: Array<Record<string,unknown>>=[];
 if(supabase&&retailer){ kyc=((await supabase.from("retailer_kyc").select("*").eq("retailer_id",retailer.id)).data??[]) as Array<Record<string,unknown>>; addrs=((await supabase.from("retailer_addresses").select("*").eq("retailer_id",retailer.id)).data??[]) as Array<Record<string,unknown>>; }
 return <div className="mx-auto max-w-3xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Retailer onboarding</h1>
 <p className="mt-1 text-sm text-ink-500">Registration → Email verification → Business details → KYC → Admin approval → Ordering.</p>
 <div className="mt-6 rounded-3xl border border-ink-100 bg-white p-6 shadow-card">
  {retailer? <>
   <p className="text-sm"><b>{String(retailer.business_name)}</b> · {String(retailer.owner_name)} · {String(retailer.mobile)}</p>
   <p className="mt-2 text-sm">Status <StatusPill value={String(retailer.status)}/>{retailer.rejection_reason?` — ${String(retailer.rejection_reason)}`:null}</p>
   <h2 className="mt-5 font-bold">Shop addresses</h2>
   {addrs.length===0?<p className="text-sm text-ink-500">No address on file — contact support or re-register with address details.</p>:<ul className="mt-2 space-y-1 text-sm">{addrs.map(a=><li key={String(a.id)}>{String(a.line1)}, {String(a.city)}, {String(a.district)}, {String(a.state)} — {String(a.pincode)}</li>)}</ul>}
   <h2 className="mt-5 font-bold">KYC documents</h2>
   {kyc.length===0?<p className="text-sm text-ink-500">No KYC uploaded yet. Uploads go to the private KYC bucket via the form below (after sign-in).</p>:<ul className="mt-2 space-y-1 text-sm">{kyc.map(k=><li key={String(k.id)}>{String(k.document_type)} · <StatusPill value={String(k.status)}/></li>)}</ul>}
  </>:<p className="text-sm text-ink-600">No retailer application found for this account. <Link className="font-bold text-brand-600" href={ROUTES.register}>Register your shop</Link> — your pending application is created automatically with the address/GSTIN you provide.</p>}
  <form action={uploadKycAction} className="mt-5 flex flex-wrap items-end gap-2 rounded-2xl bg-ink-50 p-4">
   <label className="text-sm"><span className="mb-1 block text-xs font-bold uppercase text-ink-400">Document type</span><input name="document_type" placeholder="e.g. GST certificate, Shop act, PAN" className="h-10 rounded-xl border border-ink-200 bg-white px-3"/></label>
   <label className="text-sm"><span className="mb-1 block text-xs font-bold uppercase text-ink-400">File (JPG/PNG/WebP/PDF, ≤10MB)</span><input name="file" type="file" accept="image/jpeg,image/png,image/webp,application/pdf" required className="h-10 rounded-xl border border-ink-200 bg-white px-3 py-1.5"/></label>
   <button className="h-10 rounded-full bg-brand-600 px-5 text-sm font-bold text-white hover:bg-brand-700">Upload to private KYC storage</button>
  </form>
  <p className="mt-5 text-xs text-ink-400">KYC file uploads: use the secure upload on this page once your retailer record exists — files are stored under your user folder in the private <code>kyc-documents</code> bucket and only authorised staff can view them. For Vercel preview without service storage config, contact Maa Kali Enterprises support via Help.</p>
  <div className="mt-4 flex gap-2"><Link href={ROUTES.account} className="font-semibold text-brand-600">Back to account</Link><Link href={ROUTES.help} className="font-semibold text-brand-600">Help</Link></div>
 </div></div>;
}
