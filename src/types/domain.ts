/**
 * Domain types for Maharani Mart.
 *
 * These mirror the planned Supabase schema (Phase 2). Phase 1 ships the
 * storefront shell against these types with empty data — no fake content.
 * Phase 2 will generate `src/types/database.ts` from the live schema and
 * replace the data-layer stubs in `src/lib/data/*`.
 */

export interface Banner {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  ctaLabel?: string | null;
  sortOrder: number;
  autoplayMs: number;
  startsAt?: string | null;
  endsAt?: string | null;
}

export interface Announcement {
  id: string;
  message: string;
  linkUrl?: string | null;
  sortOrder: number;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  imageUrl?: string | null;
  sortOrder: number;
}

export interface Brand {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  brandName?: string | null;
  packSize?: string | null;
  imageUrl?: string | null;
  /** Wholesale price (₹). Server-verified in Phase 7. */
  price: number;
  mrp?: number | null;
  moq: number;
  /** Per-order cap from the catalogue (null = no cap). */
  maxOrderQty?: number | null;
  stock: number;
  isActive: boolean;
  categoryName?: string | null;
  categorySlug?: string | null;
  unit?: string | null;
  gstRate?: number | null;
  description?: string | null;
}

export interface ProductPriceTier {
  minQty: number;
  maxQty: number | null;
  unitPrice: number;
}

export interface ProductImage {
  url: string;
  alt: string | null;
}

export interface OfferHighlight {
  id: string;
  label: string;
  detail?: string | null;
  linkUrl?: string | null;
}

export interface CartItem {
  productId: string;
  name: string;
  packSize?: string | null;
  imageUrl?: string | null;
  unitPrice: number;
  quantity: number;
  moq: number;
}

export type ProductSectionKey =
  | "trending"
  | "bestSelling"
  | "newArrivals"
  | "wholesaleDeals"
  | "retailerOffers"
  | "cosmetics"
  | "fmcg"
  | "frequentlyPurchased"
  | "recommended";
