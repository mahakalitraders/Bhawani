"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Minus, Package, Plus } from "lucide-react";
import { useState } from "react";
import type { Product } from "@/types/domain";
import { ROUTES } from "@/lib/constants";
import { discountPercent, formatINR } from "@/lib/utils";
import { useCart } from "@/components/cart/cart-provider";
import { useToast } from "@/components/toast/toast-provider";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Product card — Blinkit-style: image, brand, pack, wholesale price, MRP,
 * discount badge, MOQ, stock state and an animated Add / stepper control.
 *
 * Phase 1: cart is local-only. Phase 7 enforces MOQ + stock server-side.
 */
export function ProductCard({ product }: { product: Product }) {
  const { addItem, updateQuantity, items } = useCart();
  const { toast } = useToast();
  const [wishlisted, setWishlisted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const inCart = items.find((i) => i.productId === product.id);
  const qty = inCart?.quantity ?? 0;
  const discount = discountPercent(product.price, product.mrp);
  const outOfStock = product.stock <= 0;

  const toggleWishlist = async () => {
    const next = !wishlisted;
    setWishlisted(next);
    try {
      const { createSupabaseBrowserClient } = await import("@/lib/supabase/browser");
      const supabase = createSupabaseBrowserClient();
      if (!supabase) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: retailer } = await supabase.from("retailer_profiles").select("id").eq("user_id", user.id).maybeSingle();
      if (!retailer) return;
      const rid = (retailer as { id: string }).id;
      const { data: wl } = await supabase.from("wishlists").select("id").eq("retailer_id", rid).maybeSingle();
      let wid = (wl as { id: string } | null)?.id;
      if (!wid) {
        const { data: created } = await supabase.from("wishlists").insert({ retailer_id: rid }).select("id").single();
        wid = (created as { id: string } | null)?.id;
      }
      if (!wid) return;
      if (next) await supabase.from("wishlist_items").insert({ wishlist_id: wid, product_id: product.id });
      else await supabase.from("wishlist_items").delete().eq("wishlist_id", wid).eq("product_id", product.id);
    } catch { /* keep local state */ }
  };

  const add = () => {
    addItem({
      productId: product.id,
      name: product.name,
      packSize: product.packSize,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      quantity: Math.max(1, product.moq),
      moq: product.moq,
    });
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 600);
    toast(`Added ${product.name} to cart`);
  };

  return (
    <article className="group relative flex w-40 shrink-0 snap-start flex-col rounded-2xl border border-ink-100 bg-white p-3 shadow-card transition-shadow hover:shadow-lift sm:w-44">
      <div className="relative aspect-square overflow-hidden rounded-xl bg-ink-50">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="176px"
            loading="lazy"
          />
        ) : (
          <span className="flex h-full items-center justify-center">
            <Package className="h-10 w-10 text-ink-200" aria-hidden />
          </span>
        )}
        {discount ? (
          <Badge tone="green" className="absolute left-2 top-2">
            {discount}% OFF
          </Badge>
        ) : null}
        <button
          type="button"
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          onClick={toggleWishlist}
          className={cn(
            "absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition",
            wishlisted ? "text-red-500" : "text-ink-400 hover:text-red-500",
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} aria-hidden />
        </button>
      </div>

      <Link href={ROUTES.product(product.slug)} className="mt-3">
        {product.brandName ? (
          <p className="truncate text-[11px] font-bold uppercase tracking-wide text-ink-400">
            {product.brandName}
          </p>
        ) : null}
        <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-snug text-ink-900">
          {product.name}
        </h3>
        {product.packSize ? (
          <p className="mt-0.5 truncate text-xs text-ink-500">{product.packSize}</p>
        ) : null}
      </Link>

      <div className="mt-2 flex items-baseline gap-1.5">
        <span className="text-base font-extrabold text-ink-900">{formatINR(product.price)}</span>
        {product.mrp ? (
          <span className="text-xs font-medium text-ink-400 line-through">{formatINR(product.mrp)}</span>
        ) : null}
      </div>
      <p className="text-[11px] font-medium text-ink-500">
        MOQ {product.moq}
        {outOfStock ? (
          <span className="ml-1 font-bold text-red-600">· Out of stock</span>
        ) : (
          <span className="ml-1 text-emerald-600">· In stock</span>
        )}
      </p>

      <div className="mt-3">
        {outOfStock ? (
          <button
            type="button"
            disabled
            className="h-9 w-full rounded-full bg-ink-100 text-sm font-bold text-ink-400"
          >
            Notify me
          </button>
        ) : qty === 0 ? (
          <button
            type="button"
            onClick={add}
            className={cn(
              "h-9 w-full rounded-full text-sm font-bold transition-all",
              justAdded
                ? "scale-95 bg-emerald-600 text-white"
                : "bg-brand-600 text-white hover:bg-brand-700 active:scale-95",
            )}
          >
            {justAdded ? "Added ✓" : "ADD"}
          </button>
        ) : (
          <div className="flex h-9 items-center justify-between rounded-full bg-brand-600 text-white">
            <button
              type="button"
              aria-label="Decrease quantity"
              onClick={() => updateQuantity(product.id, qty - 1)}
              className="flex h-full w-10 items-center justify-center rounded-l-full hover:bg-brand-700"
            >
              <Minus className="h-4 w-4" aria-hidden />
            </button>
            <span key={qty} className="animate-scale-in text-sm font-extrabold">
              {qty}
            </span>
            <button
              type="button"
              aria-label="Increase quantity"
              onClick={() => updateQuantity(product.id, qty + 1)}
              className="flex h-full w-10 items-center justify-center rounded-r-full hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
