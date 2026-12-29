"use client";

import { useMemo, useState } from "react";
import { Heart, Minus, Plus, ShoppingCart } from "lucide-react";
import type { Product } from "@/types/domain";
import { useCart } from "@/components/cart/cart-provider";
import { useToast } from "@/components/toast/toast-provider";
import { Button } from "@/components/ui/button";
import { clampQuantity, quantityBounds } from "@/lib/catalogue-query";
import { setProductWishlisted } from "@/lib/wishlist-client";
import { cn, formatINR } from "@/lib/utils";

/**
 * Quantity selector + add to cart + wishlist for the product page.
 * Limits (MOQ, stock, per-order cap) come from the server-provided product row.
 * The cart re-verifies price, MOQ and stock at checkout, so this is UX only.
 */
export function PurchasePanel({ product }: { product: Product }) {
  const { items, addItem, updateQuantity } = useCart();
  const { toast } = useToast();
  const bounds = useMemo(
    () => quantityBounds({ moq: product.moq, maxOrderQty: product.maxOrderQty, stock: product.stock }),
    [product.moq, product.maxOrderQty, product.stock],
  );
  const [qty, setQty] = useState(bounds.min);
  const [wishlisted, setWishlisted] = useState(false);
  const inCart = items.find((i) => i.productId === product.id);
  const orderable = bounds.max > 0;

  const set = (next: number) => setQty(clampQuantity(next, bounds));

  const add = () => {
    if (!orderable) return;
    if (inCart) updateQuantity(product.id, qty);
    else
      addItem({
        productId: product.id,
        name: product.name,
        packSize: product.packSize,
        imageUrl: product.imageUrl,
        unitPrice: product.price,
        quantity: qty,
        moq: product.moq,
      });
    toast(`${inCart ? "Updated" : "Added"} ${product.name} (${qty}) in cart`);
  };

  const toggleWishlist = async () => {
    const next = !wishlisted;
    setWishlisted(next);
    const ok = await setProductWishlisted(product.id, next);
    if (!ok) {
      setWishlisted(!next);
      toast(next ? "Sign in as an approved retailer to save products." : "Could not update wishlist. Try again.");
    }
  };

  let stockNote: string;
  if (product.stock <= 0) stockNote = "Out of stock";
  else if (!orderable) stockNote = `Only ${product.stock} available, below the MOQ of ${bounds.min}`;
  else if (bounds.max < product.stock) stockNote = `Up to ${bounds.max} per order`;
  else stockNote = `${product.stock} in stock`;

  return (
    <div className="rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
      <p className="text-sm font-semibold text-ink-700">
        MOQ <b>{product.moq}</b>
        {product.unit ? <span className="text-ink-400"> · per {product.unit}</span> : null}
      </p>
      <p
        className={cn("mt-1 text-sm font-semibold", orderable ? "text-emerald-700" : "text-red-600")}
        aria-live="polite"
      >
        {stockNote}
      </p>

      {orderable ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex h-11 items-center rounded-full border border-ink-200 bg-white" role="group" aria-label="Quantity">
            <button
              type="button"
              aria-label="Decrease quantity"
              disabled={qty <= bounds.min}
              onClick={() => set(qty - bounds.step)}
              className="flex h-full w-11 items-center justify-center rounded-l-full text-ink-700 hover:bg-brand-50 disabled:text-ink-300"
            >
              <Minus className="h-4 w-4" aria-hidden />
            </button>
            <label htmlFor="pp-qty" className="sr-only">
              Quantity (minimum {bounds.min}, maximum {bounds.max})
            </label>
            <input
              id="pp-qty"
              type="number"
              inputMode="numeric"
              min={bounds.min}
              max={bounds.max}
              step={bounds.step}
              value={qty}
              onChange={(e) => setQty(Number(e.target.value))}
              onBlur={() => set(qty)}
              className="h-full w-16 border-x border-ink-200 bg-transparent text-center text-base font-extrabold text-ink-900 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Increase quantity"
              disabled={qty >= bounds.max}
              onClick={() => set(qty + bounds.step)}
              className="flex h-full w-11 items-center justify-center rounded-r-full text-ink-700 hover:bg-brand-50 disabled:text-ink-300"
            >
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <p className="text-sm text-ink-500">
            Total ex-GST <b className="text-ink-900">{formatINR(qty * product.price)}</b>
          </p>
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={add} disabled={!orderable} className="min-w-40 flex-1" size="lg">
          <ShoppingCart className="h-5 w-5" aria-hidden />
          {inCart ? "Update cart" : "Add to cart"}
        </Button>
        <button
          type="button"
          onClick={toggleWishlist}
          aria-pressed={wishlisted}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "flex h-12 items-center justify-center gap-2 rounded-full border px-5 text-sm font-bold transition",
            wishlisted ? "border-red-200 bg-red-50 text-red-600" : "border-ink-200 text-ink-700 hover:border-brand-300",
          )}
        >
          <Heart className={cn("h-5 w-5", wishlisted && "fill-current")} aria-hidden />
          <span>{wishlisted ? "Wishlisted" : "Wishlist"}</span>
        </button>
      </div>
      {inCart ? (
        <p className="mt-3 text-xs text-ink-500">
          Already in your cart: {inCart.quantity}. Prices and stock are re-verified at checkout.
        </p>
      ) : (
        <p className="mt-3 text-xs text-ink-400">Prices, GST and stock are re-verified at checkout.</p>
      )}
    </div>
  );
}
