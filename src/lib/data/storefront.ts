import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Announcement, Banner, Brand, Category, OfferHighlight, Product, ProductSectionKey } from "@/types/domain";

type Row = Record<string, unknown>;
const str = (v: unknown) => (typeof v === "string" ? v : v == null ? null : String(v));
const num = (v: unknown) => (typeof v === "number" ? v : Number(v ?? 0));

function mapProduct(r: Row): Product {
  return {
    id: String(r.id), name: String(r.name ?? ""), slug: String(r.slug ?? ""),
    brandName: str(r.brand_name), packSize: str(r.pack_size), imageUrl: str(r.image_url),
    price: num(r.price), mrp: r.mrp == null ? null : num(r.mrp),
    moq: num(r.moq) || 1, stock: num(r.stock), isActive: true,
  };
}

async function catalogue(search?: string, categorySlug?: string): Promise<Product[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data, error } = await supabase.rpc("get_catalogue", {
    p_search: search?.trim() ? search.trim() : null,
    p_category_slug: categorySlug ?? null,
  });
  if (error || !data) return [];
  return (data as Row[]).map(mapProduct);
}

export async function getBanners(): Promise<Banner[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const now = new Date().toISOString();
  const { data } = await supabase.from("banners").select("*").eq("is_active", true)
    .or(`starts_at.is.null,starts_at.lte.${now}`).order("sort_order");
  return ((data ?? []) as Row[]).filter((b) => !b.ends_at || String(b.ends_at) >= now).map((b) => ({
    id: String(b.id), title: String(b.title ?? ""), subtitle: str(b.subtitle), imageUrl: str(b.image_url),
    linkUrl: str(b.link_url), ctaLabel: str(b.cta_label), sortOrder: num(b.sort_order),
    autoplayMs: num(b.autoplay_ms) || 5000, startsAt: str(b.starts_at), endsAt: str(b.ends_at),
  }));
}

export async function getAnnouncements(): Promise<Announcement[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const now = new Date().toISOString();
  const { data } = await supabase.from("promotions").select("*").eq("is_active", true).eq("promotion_type", "announcement")
    .or(`starts_at.is.null,starts_at.lte.${now}`).order("priority", { ascending: false });
  return ((data ?? []) as Row[]).filter((p) => !p.ends_at || String(p.ends_at) >= now).map((p) => ({
    id: String(p.id), message: String(p.detail ?? p.title ?? ""), linkUrl: str(p.link_url), sortOrder: num(p.priority),
  }));
}

export async function getOfferHighlights(): Promise<OfferHighlight[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const now = new Date().toISOString();
  const { data } = await supabase.from("promotions").select("*").eq("is_active", true).in("promotion_type", ["offer_ticker", "flash_deal", "wholesale_deal"])
    .or(`starts_at.is.null,starts_at.lte.${now}`).order("priority", { ascending: false });
  return ((data ?? []) as Row[]).filter((p) => !p.ends_at || String(p.ends_at) >= now).map((p) => ({
    id: String(p.id), label: String(p.title ?? ""), detail: str(p.detail), linkUrl: str(p.link_url),
  }));
}

export async function getCategories(): Promise<Category[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("categories").select("*").eq("is_active", true).order("sort_order").order("name");
  return ((data ?? []) as Row[]).map((c) => ({
    id: String(c.id), name: String(c.name ?? ""), slug: String(c.slug ?? ""),
    imageUrl: str(c.image_url), sortOrder: num(c.sort_order),
  }));
}

export async function getBrands(): Promise<Brand[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase.from("brands").select("*").eq("is_active", true).order("name");
  return ((data ?? []) as Row[]).map((b) => ({
    id: String(b.id), name: String(b.name ?? ""), slug: String(b.slug ?? ""),
    logoUrl: str(b.logo_url),
  }));
}

/** Unread notification count for the signed-in user (RLS-scoped). 0 when anonymous. */
export async function getUnreadNotificationCount(): Promise<number> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return 0;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return 0;
  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);
  if (error) return 0;
  return count ?? 0;
}

export async function getProducts(section: ProductSectionKey): Promise<Product[]> {
  const all = await catalogue();
  if (section === "cosmetics") return all.filter((p) => /cosmet|personal|beauty|care/i.test(p.name + " " + (p.brandName ?? "")));
  if (section === "fmcg") return all.filter((p) => !/cosmet|personal|beauty/i.test(p.name));
  return all.slice(0, 12);
}

export async function searchProducts(query: string): Promise<Product[]> {
  return catalogue(query);
}

export async function getProductsByCategory(slug: string): Promise<Product[]> {
  return catalogue(undefined, slug);
}

export async function getProductBySlug(slug: string) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data } = await supabase.rpc("get_catalogue", { p_search: null, p_category_slug: null });
  const rows = ((data ?? []) as Row[]).filter((r) => r.slug === slug);
  return rows[0] ?? null;
}

export async function getSearchSuggestions(query: string): Promise<string[]> {
  if (!query.trim()) return [];
  const products = await catalogue(query);
  return products.slice(0, 6).map((p) => p.name);
}

export interface PromotionBanner {
  id: string;
  title: string;
  detail: string | null;
  linkUrl: string | null;
  discountPercent: number | null;
}

/** Admin-configured promotional banner (brand/category/product/retailer promotions). Null when none active. */
export async function getPromotionBanner(): Promise<PromotionBanner | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const now = new Date().toISOString();
  const { data } = await supabase
    .from("promotions")
    .select("*")
    .eq("is_active", true)
    .in("promotion_type", ["brand", "category", "product", "retailer"])
    .or(`starts_at.is.null,starts_at.lte.${now}`)
    .order("priority", { ascending: false })
    .limit(5);
  const row = ((data ?? []) as Row[]).find((p) => !p.ends_at || String(p.ends_at) >= now);
  if (!row) return null;
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    detail: str(row.detail),
    linkUrl: str(row.link_url),
    discountPercent: row.discount_percent == null ? null : num(row.discount_percent),
  };
}
