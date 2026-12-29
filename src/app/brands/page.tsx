import Link from "next/link";
import type { Metadata } from "next";
import { getBrands } from "@/lib/data/storefront";
import { MascotImage } from "@/components/mascot/mascot-image";
import { MascotEmptyState } from "@/components/mascot";
import { ROUTES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Brands" };

export default async function BrandsPage() {
  const brands = await getBrands();
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <nav aria-label="Breadcrumb" className="text-xs font-semibold text-ink-500">
        <ol className="flex items-center gap-1.5">
          <li><Link href={ROUTES.home} className="hover:text-brand-700">Home</Link></li>
          <li aria-hidden>/</li>
          <li className="text-ink-800" aria-current="page">Brands</li>
        </ol>
      </nav>
      <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">Top brands</h1>
      <p className="mt-1 text-sm text-ink-500">Brands stocked for wholesale on Maharani Mart.</p>

      <div className="mt-6">
        {brands.length === 0 ? (
          <MascotEmptyState variant="products" title="Brands coming soon" message="Brands appear here once our team activates them in the catalogue." />
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
            {brands.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/brands/${b.slug}`}
                  className="flex h-28 flex-col items-center justify-center overflow-hidden rounded-2xl border border-ink-100 bg-white p-4 shadow-card transition hover:border-brand-300"
                  aria-label={`Shop ${b.name}`}
                >
                  {b.logoUrl ? (
                    <span className="relative block h-full w-full">
                      <MascotImage src={b.logoUrl} alt={`${b.name} logo`} className="absolute inset-0 bg-transparent" imgClassName="object-contain" sizes="200px" />
                    </span>
                  ) : (
                    <span className="font-display text-base font-extrabold text-ink-800">{b.name}</span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
