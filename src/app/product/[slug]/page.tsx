import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getProductDetail, getRelatedProducts } from "@/lib/data/storefront";
import { BRAND, ROUTES } from "@/lib/constants";
import { discountPercent, formatINR } from "@/lib/utils";
import { MascotImage } from "@/components/mascot/mascot-image";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductCard } from "@/components/product/product-card";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) return { title: "Product not found" };
  return {
    title: detail.product.name,
    description: `${detail.product.name}${detail.product.brandName ? ` by ${detail.product.brandName}` : ""} — wholesale on ${BRAND.name}.`,
  };
}

export default async function ProductPage({ params }: Params) {
  const { slug } = await params;
  const detail = await getProductDetail(slug);
  if (!detail) notFound();
  const { product: p, images, tiers } = detail;
  const discount = discountPercent(p.price, p.mrp);
  const related = await getRelatedProducts(p.categorySlug, p.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 md:py-10">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-500">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li><Link href={ROUTES.home} className="hover:text-brand-700">Home</Link></li>
          {p.categorySlug ? (
            <>
              <li aria-hidden>/</li>
              <li><Link href={ROUTES.category(p.categorySlug)} className="hover:text-brand-700">{p.categoryName}</Link></li>
            </>
          ) : null}
          <li aria-hidden>/</li>
          <li className="truncate text-ink-800" aria-current="page">{p.name}</li>
        </ol>
      </nav>

      <div className="mt-5 grid gap-8 md:grid-cols-2 lg:gap-12">
        {/* Gallery */}
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl border border-ink-100 bg-brand-50">
            <MascotImage
              src={images[0]?.url ?? p.imageUrl ?? null}
              alt={images[0]?.alt ?? p.name}
              sizes="(max-width: 768px) 100vw, 50vw"
              priority
              mascotVariant="holding-basket"
            />
          </div>
          {images.length > 1 ? (
            <ul className="mt-3 flex gap-3 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="More product images">
              {images.slice(1).map((img, i) => (
                <li key={`${img.url}-${i}`} className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-ink-100 bg-white">
                  <MascotImage src={img.url} alt={img.alt ?? `${p.name} view ${i + 2}`} sizes="80px" mascotVariant="holding-parcel" />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        {/* Info */}
        <div>
          {p.brandName ? <p className="text-xs font-bold uppercase tracking-wide text-ink-400">{p.brandName}</p> : null}
          <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight text-ink-900 sm:text-3xl">{p.name}</h1>
          <p className="mt-2 text-sm text-ink-500">
            {[p.packSize, detail.sku ? `SKU ${detail.sku}` : null, detail.hsnCode ? `HSN ${detail.hsnCode}` : null]
              .filter(Boolean)
              .join(" · ")}
          </p>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="font-display text-3xl font-extrabold text-ink-900">{formatINR(p.price)}</span>
            <span className="text-sm font-medium text-ink-500">
              ex-GST{p.gstRate != null ? ` · GST ${p.gstRate}% at checkout` : ""}
            </span>
          </div>
          {p.mrp ? (
            <p className="mt-1 text-sm text-ink-500">
              MRP <span className="line-through">{formatINR(p.mrp)}</span>
              {discount ? <span className="ml-2 font-bold text-emerald-700">{discount}% off MRP</span> : null}
            </p>
          ) : null}

          {tiers.length > 0 ? (
            <div className="mt-5">
              <h2 className="text-sm font-bold text-ink-800">Quantity price tiers</h2>
              <table className="mt-2 w-full max-w-sm overflow-hidden rounded-xl border border-ink-100 text-sm">
                <thead className="bg-ink-50 text-left text-xs uppercase tracking-wide text-ink-500">
                  <tr>
                    <th scope="col" className="px-3 py-2 font-bold">Quantity</th>
                    <th scope="col" className="px-3 py-2 text-right font-bold">Unit price</th>
                  </tr>
                </thead>
                <tbody>
                  {tiers.map((t) => (
                    <tr key={`${t.minQty}-${t.maxQty ?? "x"}`} className="border-t border-ink-100">
                      <td className="px-3 py-2">{t.maxQty ? `${t.minQty}–${t.maxQty}` : `${t.minQty}+`}</td>
                      <td className="px-3 py-2 text-right font-semibold">{formatINR(t.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}

          <div className="mt-6">
            <PurchasePanel product={p} />
          </div>

          {p.description ? (
            <section className="mt-8" aria-labelledby="pd-about">
              <h2 id="pd-about" className="font-display text-base font-bold text-ink-900">About this product</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-ink-600">{p.description}</p>
            </section>
          ) : null}

          <dl className="mt-8 grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl bg-brand-50/50 p-4 text-sm">
            {p.unit ? (<><dt className="text-ink-500">Unit</dt><dd className="font-semibold text-ink-900">{p.unit}</dd></>) : null}
            {p.packSize ? (<><dt className="text-ink-500">Pack size</dt><dd className="font-semibold text-ink-900">{p.packSize}</dd></>) : null}
            <dt className="text-ink-500">Minimum order</dt><dd className="font-semibold text-ink-900">{p.moq}</dd>
            {p.maxOrderQty ? (<><dt className="text-ink-500">Maximum per order</dt><dd className="font-semibold text-ink-900">{p.maxOrderQty}</dd></>) : null}
            <dt className="text-ink-500">Payment</dt><dd className="font-semibold text-ink-900">Cash on Delivery</dd>
          </dl>
        </div>
      </div>

      {/* Related */}
      <section className="mt-12" aria-labelledby="pd-related">
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 id="pd-related" className="font-display text-xl font-extrabold text-ink-900">Related products</h2>
          {p.categorySlug ? (
            <Link href={ROUTES.category(p.categorySlug)} className="text-sm font-semibold text-brand-600 hover:text-brand-700">
              View category
            </Link>
          ) : null}
        </div>
        {related.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500">
            No related products are published in this category yet.
          </p>
        ) : (
          <div className="flex snap-x gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {related.map((r) => (
              <ProductCard key={r.id} product={r} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

