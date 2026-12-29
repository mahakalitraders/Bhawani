/**
 * Client-side wishlist persistence through Supabase (RLS: own rows only).
 * Returns false when the user is not a signed-in approved retailer or the write fails,
 * so callers can roll back optimistic UI.
 */
export async function setProductWishlisted(productId: string, next: boolean): Promise<boolean> {
  try {
    const { createSupabaseBrowserClient } = await import("@/lib/supabase/browser");
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return false;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return false;
    const { data: retailer } = await supabase.from("retailer_profiles").select("id").eq("user_id", user.id).maybeSingle();
    if (!retailer) return false;
    const rid = (retailer as { id: string }).id;
    const { data: wl } = await supabase.from("wishlists").select("id").eq("retailer_id", rid).maybeSingle();
    let wid = (wl as { id: string } | null)?.id;
    if (!wid) {
      const { data: created } = await supabase.from("wishlists").insert({ retailer_id: rid }).select("id").single();
      wid = (created as { id: string } | null)?.id;
    }
    if (!wid) return false;
    if (next) {
      const { error } = await supabase.from("wishlist_items").insert({ wishlist_id: wid, product_id: productId });
      return !error;
    }
    const { error } = await supabase.from("wishlist_items").delete().eq("wishlist_id", wid).eq("product_id", productId);
    return !error;
  } catch {
    return false;
  }
}
