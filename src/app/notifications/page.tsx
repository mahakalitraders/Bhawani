import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { markNotificationReadAction } from "@/app/actions/orders";
import { ROUTES } from "@/lib/constants";
export const dynamic="force-dynamic";
export default async function Page(){
 const profile=await getCurrentProfile();
 if(!profile) return <div className="mx-auto max-w-2xl px-4 py-12 text-center"><h1 className="font-display text-2xl font-extrabold">Sign in</h1><Link href={ROUTES.login} className="mt-3 inline-block font-bold text-brand-600">Sign in to view notifications</Link></div>;
 const supabase=await createSupabaseServerClient();
 const {data}= supabase?await supabase.from("notifications").select("*").eq("user_id",profile.id).order("created_at",{ascending:false}):{data:[]};
 const list=(data??[]) as Array<Record<string,unknown>>;
 return <div className="mx-auto max-w-3xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Notifications</h1>
 {list.length===0?<p className="mt-6 rounded-2xl border border-dashed border-brand-200 bg-brand-50/60 px-5 py-8 text-center text-sm text-ink-500">No notifications yet. Order, approval and invoice updates will appear here.</p>:
 <ul className="mt-6 space-y-3">{list.map(n=><li key={String(n.id)} className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card"><div className="flex justify-between gap-3"><b className="text-sm">{String(n.title)}</b>{!n.is_read?<form action={markNotificationReadAction}><input type="hidden" name="id" value={String(n.id)}/><button className="text-xs font-bold text-brand-600">Mark read</button></form>:<span className="text-xs text-ink-400">Read</span>}</div><p className="mt-1 text-sm text-ink-600">{String(n.body)}</p><p className="text-xs text-ink-400">{String(n.created_at)}</p></li>)}</ul>}
 </div>;
}
