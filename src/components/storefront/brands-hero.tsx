import { MaharaniMascot } from "@/components/mascot/maharani-mascot";

/** Orange "Our Premium Brands" banner used on the brands listing (brand copy only, no offers). */
export function BrandsHero({ count }: { count: number }) {
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-500 via-brand-600 to-brand-700 px-6 py-7 text-white shadow-lift sm:px-10 sm:py-9">
      <div className="relative z-10 max-w-md">
        <p className="text-xs font-bold uppercase tracking-wider text-amber-200">Maharani Mart</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold leading-tight sm:text-4xl">Our premium brands</h1>
        <p className="mt-2 text-sm text-brand-50">
          {count > 0 ? `${count} brand${count === 1 ? "" : "s"} stocked for wholesale buyers.` : "Trusted brands for your store, stocked wholesale."}
        </p>
      </div>
      <div className="pointer-events-none absolute -bottom-2 right-4 h-36 w-28 sm:right-12 sm:h-44 sm:w-36" aria-hidden>
        <MaharaniMascot variant="welcome" className="h-full w-full" animate={false} />
      </div>
    </section>
  );
}
