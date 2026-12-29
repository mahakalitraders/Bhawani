import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, Truck } from "lucide-react";
import { BRAND, ROUTES } from "@/lib/constants";
import {
  getAnnouncements,
  getBanners,
  getBrands,
  getCategories,
  getOfferHighlights,
  getProducts,
  getPromotionBanner,
} from "@/lib/data/storefront";
import { AnnouncementStrip } from "@/components/storefront/announcement-strip";
import { BannerCarousel } from "@/components/storefront/banner-carousel";
import { OfferTicker } from "@/components/storefront/offer-ticker";
import { ShortcutCategories } from "@/components/storefront/shortcut-categories";
import { TopBrands } from "@/components/storefront/top-brands";
import { CategoryStrip } from "@/components/storefront/category-strip";
import { ProductRow } from "@/components/storefront/product-row";
import { PromoBanner } from "@/components/storefront/promo-banner";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    announcements,
    banners,
    offers,
    categories,
    brands,
    promo,
    trending,
    bestSelling,
    newArrivals,
    wholesaleDeals,
    retailerOffers,
    cosmetics,
    fmcg,
    frequentlyPurchased,
    recommended,
  ] = await Promise.all([
    getAnnouncements(),
    getBanners(),
    getOfferHighlights(),
    getCategories(),
    getBrands(),
    getPromotionBanner(),
    getProducts("trending"),
    getProducts("bestSelling"),
    getProducts("newArrivals"),
    getProducts("wholesaleDeals"),
    getProducts("retailerOffers"),
    getProducts("cosmetics"),
    getProducts("fmcg"),
    getProducts("frequentlyPurchased"),
    getProducts("recommended"),
  ]);

  const hasBanners = banners.length > 0;

  return (
    <div>
      {/* 1. Running announcement strip (hidden when empty) */}
      <AnnouncementStrip announcements={announcements} />

      {/* 2. Hero banner carousel — admin-managed (fallback is a B2B intro, no offers) */}
      {hasBanners ? (
        <BannerCarousel banners={banners} />
      ) : (
        <section className="mx-auto max-w-7xl px-4 pt-4">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-brand-800 px-6 py-10 text-white shadow-lift sm:px-10 sm:py-14">
            <div className="relative z-10 max-w-2xl">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
                <Store className="h-3.5 w-3.5" aria-hidden />
                {BRAND.legalName} · {BRAND.market}
              </p>
              <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
                Welcome to Maharani Mart
              </h1>
              <p className="mt-3 max-w-xl text-sm text-brand-100 sm:text-base">
                Wholesale FMCG &amp; cosmetics for your shop. Register your retail store to unlock wholesale
                pricing, MOQ deals and reliable Cash on Delivery across {BRAND.market}.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={ROUTES.register}>
                  <Button size="lg" className="bg-white text-brand-700 hover:bg-brand-50 active:bg-brand-100">
                    Register your shop
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Button>
                </Link>
                <Link href={ROUTES.login}>
                  <Button
                    variant="outline"
                    size="lg"
                    className="border-white/40 bg-transparent text-white hover:border-white hover:bg-white/10 hover:text-white"
                  >
                    Retailer sign in
                  </Button>
                </Link>
              </div>
            </div>
            <div className="mt-8 grid gap-3 border-t border-white/15 pt-6 text-xs sm:grid-cols-3 sm:text-sm">
              <div className="flex items-center gap-2 text-brand-50">
                <ShieldCheck className="h-4 w-4 shrink-0 text-brand-200" aria-hidden />
                KYC-verified wholesale buyers
              </div>
              <div className="flex items-center gap-2 text-brand-50">
                <Truck className="h-4 w-4 shrink-0 text-brand-200" aria-hidden />
                Cash on Delivery (COD) only
              </div>
              <div className="flex items-center gap-2 text-brand-50">
                <Store className="h-4 w-4 shrink-0 text-brand-200" aria-hidden />
                Admin-verified pricing &amp; stock
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Admin-configured offer ticker (hidden when empty) */}
      <OfferTicker offers={offers} />

      {/* 4. Circular shortcut categories (real DB categories + navigation shortcuts) */}
      <ShortcutCategories categories={categories} />

      {/* 5. Top brands — admin-controlled */}
      <TopBrands brands={brands} />

      {/* 6. Recommended for your store */}
      <ProductRow
        title="Recommended for your store"
        subtitle="Picks for your wholesale store"
        products={recommended}
        href={ROUTES.search}
      />

      {/* 7. Promotional banner — admin-configured promotions only */}
      <PromoBanner promo={promo} />

      {/* Further merchandising sections (admin-published) */}
      <CategoryStrip categories={categories} />
      <ProductRow
        title="Trending products"
        subtitle="Popular picks among retailers in your area"
        products={trending}
        href={`${ROUTES.search}?sort=trending`}
      />
      <ProductRow
        title="Best-selling products"
        subtitle="Fast-moving wholesale essentials"
        products={bestSelling}
        href={`${ROUTES.search}?sort=best-selling`}
      />
      <ProductRow
        title="New arrivals"
        subtitle="Recently added to the wholesale catalogue"
        products={newArrivals}
        href={`${ROUTES.search}?sort=newest`}
      />
      <ProductRow
        title="Wholesale deals"
        subtitle="Bulk pricing and slab offers"
        products={wholesaleDeals}
        href={`${ROUTES.search}?filter=deals`}
      />
      <ProductRow
        title="Special retailer offers"
        subtitle="Exclusive schemes for approved retailers"
        products={retailerOffers}
        href={`${ROUTES.search}?filter=offers`}
      />
      <ProductRow
        title="Cosmetics & personal care"
        subtitle="Beauty, skincare and grooming ranges"
        products={cosmetics}
        href={`${ROUTES.categories}/cosmetics`}
      />
      <ProductRow
        title="FMCG & grocery"
        subtitle="Daily staples and packaged goods"
        products={fmcg}
        href={`${ROUTES.categories}/fmcg`}
      />
      <ProductRow
        title="Frequently purchased"
        subtitle="Reorder your regular stock quickly"
        products={frequentlyPurchased}
        href={ROUTES.orders}
      />
    </div>
  );
}
