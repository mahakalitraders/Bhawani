"use client";

import Link from "next/link";
import { useActionState, useMemo, useRef } from "react";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
import { formatINR } from "@/lib/utils";
import { placeOrderAction, type OrderActionState } from "@/app/actions/orders";

const init: OrderActionState = {};
const inputCls = "mt-1 h-10 w-full rounded-xl border border-ink-200 bg-ink-50 px-3 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-100";

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clear } = useCart();
  const [state, action, pending] = useActionState(placeOrderAction, init);
  const idempotencyRef = useRef(crypto.randomUUID());
  const payload = useMemo(() => JSON.stringify(items.map((i) => ({ product_id: i.productId, quantity: i.quantity }))), [items]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">Your cart</h1>
          <p className="mt-1 text-sm text-ink-500">Cash on Delivery (COD) only · Prices, GST, MOQ &amp; stock are re-verified server-side at checkout.</p>
        </div>
        {items.length > 0 ? <Button variant="ghost" size="sm" onClick={clear}>Clear cart</Button> : null}
      </div>

      {items.length === 0 ? (
        <div className="mt-6"><EmptyState icon={ShoppingCart} title="Your cart is empty" message="Add published wholesale products to place a COD order." ctaLabel="Browse storefront" ctaHref={ROUTES.home} /></div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-3">
          <ul className="space-y-3 lg:col-span-2">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white p-4 shadow-card">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-ink-900">{item.name}</p>
                  {item.packSize ? <p className="text-xs text-ink-500">{item.packSize}</p> : null}
                  <p className="mt-1 text-sm font-bold text-ink-900">{formatINR(item.unitPrice)} <span className="text-xs font-medium text-ink-400">· MOQ {item.moq} · indicative ex-GST</span></p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex h-9 items-center rounded-full bg-brand-600 text-white">
                    <button type="button" aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.quantity - 1)} className="flex h-full w-9 items-center justify-center rounded-l-full hover:bg-brand-700"><Minus className="h-4 w-4" /></button>
                    <span className="min-w-7 text-center text-sm font-bold">{item.quantity}</span>
                    <button type="button" aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.quantity + 1)} className="flex h-full w-10 items-center justify-center rounded-r-full hover:bg-brand-700"><Plus className="h-4 w-4" /></button>
                  </div>
                  <button type="button" aria-label="Remove item" onClick={() => removeItem(item.productId)} className="rounded-full p-2 text-ink-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                </div>
              </li>
            ))}
          </ul>

          <form action={action} className="h-fit rounded-2xl border border-ink-100 bg-white p-5 shadow-card">
            <input type="hidden" name="items" value={payload} />
            <input type="hidden" name="idempotency_key" value={idempotencyRef.current} />
            <h2 className="font-display text-lg font-bold text-ink-900">Checkout — COD</h2>
            <p className="mt-1 text-xs text-ink-500">Estimated subtotal {formatINR(subtotal)} (ex-GST, indicative). Final GST total is calculated on the server.</p>
            <div className="mt-4 space-y-3">
              <div><label htmlFor="line1" className="text-xs font-bold uppercase text-ink-400">Delivery address</label><input id="line1" name="line1" required placeholder="Shop address" className={inputCls} /></div>
              <div className="grid grid-cols-2 gap-2">
                <div><label htmlFor="city" className="text-xs font-bold uppercase text-ink-400">City</label><input id="city" name="city" defaultValue="Gaya" className={inputCls} /></div>
                <div><label htmlFor="district" className="text-xs font-bold uppercase text-ink-400">District</label><input id="district" name="district" defaultValue="Gaya" className={inputCls} /></div>
                <div><label htmlFor="state" className="text-xs font-bold uppercase text-ink-400">State</label><input id="state" name="state" defaultValue="Bihar" className={inputCls} /></div>
                <div><label htmlFor="pincode" className="text-xs font-bold uppercase text-ink-400">PIN</label><input id="pincode" name="pincode" required pattern="[0-9]{6}" placeholder="6-digit PIN" className={inputCls} /></div>
              </div>
              <div><label htmlFor="pm" className="text-xs font-bold uppercase text-ink-400">Payment</label>
                <select id="pm" name="payment_mode" className={inputCls}><option value="COD">Cash on Delivery (COD)</option><option value="CREDIT">Credit (if enabled by admin)</option></select></div>
              <div><label htmlFor="notes" className="text-xs font-bold uppercase text-ink-400">Order notes</label><input id="notes" name="notes" className={inputCls} /></div>
            </div>
            {state.error ? <p className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{state.error}</p> : null}
            <Button type="submit" disabled={pending} className="mt-4 w-full">{pending ? "Placing order…" : "Place COD order"}</Button>
            <p className="mt-2 text-center text-xs text-ink-400">Approved retailers only · Duplicate taps are protected by idempotency.</p>
            <p className="mt-1 text-center text-xs"><Link href={ROUTES.login} className="font-semibold text-brand-600">Sign in</Link> if checkout says your session expired.</p>
          </form>
        </div>
      )}
    </div>
  );
}
