import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Package } from "lucide-react";
import { getProductBySlug } from "@/lib/data/storefront";
import { formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getProductBySlug(slug);
  if (!p) notFound();
  const price = Number(p.price ?? 0); const mrp = p.mrp == null ? null : Number(p.mrp); const stock = Number(p.stock ?? 0);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link href={ROUTES.categories} className="text-sm font-semibold text-brand-600">← All categories</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-3xl bg-brand-50">
          {p.image_url ? <Image src={String(p.image_url)} alt={String(p.name)} fill className="object-cover" sizes="(max-width:768px) 100vw, 50vw" /> : <span className="flex h-full items-center justify-center"><Package className="h-16 w-16 text-brand-300" /></span>}
        </div>
        <div>
          {p.brand_name ? <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{String(p.brand_name)}</p> : null}
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink-900 sm:text-3xl">{String(p.name)}</h1>
          <p className="mt-1 text-sm text-ink-500">{String(p.pack_size ?? "")} · SKU {String(p.sku)} · HSN {String(p.hsn_code ?? "—")}</p>
          <p className="mt-4 font-display text-3xl font-extrabold text-ink-900">{formatINR(price)} <span className="text-sm font-medium text-ink-400">ex-GST · GST {String(p.gst_rate)}% calculated at checkout</span></p>
          {mrp ? <p className="text-sm text-ink-400">MRP <span className="line-through">{formatINR(mrp)}</span></p> : null}
          <p className="mt-3 text-sm text-ink-600">Minimum order quantity: <b>{String(p.moq)}</b> · Status: {stock > 0 ? <b className="text-emerald-600">In stock ({stock} available)</b> : <b className="text-red-600">Out of stock</b>}</p>
          {p.description ? <p className="mt-4 text-sm leading-6 text-ink-600">{String(p.description)}</p> : null}
          <p className="mt-4 text-xs text-ink-400">Category: {String(p.category_name ?? "—")} · Unit: {String(p.unit)} · Cash on Delivery · Delivered across Gaya District service areas.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Link href={ROUTES.search}><Button>Browse more products</Button></Link><Link href={ROUTES.cart}><Button variant="secondary">Go to cart</Button></Link></div>
        </div>
      </div>
    </div>
  );
}
