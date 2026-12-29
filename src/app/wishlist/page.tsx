import { Heart } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { ROUTES } from "@/lib/constants";
import { getCurrentProfile, getRetailerForUser } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { searchProducts } from "@/lib/data/storefront";
import { ProductCard } from "@/components/product/product-card";
export const dynamic="force-dynamic";
export default async function WishlistPage(){
 const profile=await getCurrentProfile();
 let products: Awaited<ReturnType<typeof searchProducts>>=[];
 if(profile){
   const retailer=await getRetailerForUser(profile.id) as {id:string}|null;
   const supabase=await createSupabaseServerClient();
   if(supabase&&retailer){
     const {data: wl}=await supabase.from("wishlists").select("id").eq("retailer_id",retailer.id).maybeSingle();
     const wid=(wl as {id:string}|null)?.id;
     if(wid){
       const {data: items}=await supabase.from("wishlist_items").select("product_id").eq("wishlist_id",wid);
       const ids=new Set(((items??[]) as Array<{product_id:string}>).map(i=>i.product_id));
       if(ids.size) products=(await searchProducts("")).filter(p=>ids.has(p.id));
       // searchProducts("") returns catalogue filter by empty? get_catalogue with empty search returns all; ids filter narrows.
     }
   }
 }
 return <div className="mx-auto max-w-5xl px-4 py-8"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">Wishlist</h1>
 {products.length===0?<div className="mt-6"><EmptyState icon={Heart} title="No saved items yet" message={profile?"Tap the heart on a product to save it here for quick reordering.":"Sign in, then tap the heart on any product to save it here."} ctaLabel="Browse products" ctaHref={ROUTES.search}/></div>:
 <div className="mt-6 flex flex-wrap gap-4">{products.map(p=><ProductCard key={p.id} product={p}/>)}</div>}
 </div>;
}
