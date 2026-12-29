import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BRAND, ROUTES } from "@/lib/constants";
import { Logo } from "./logo";

/**
 * Footer — company information and policies.
 * Contact details are admin-managed (Phase 9 settings). Nothing fake is shown:
 * only the verified business identity from the brief.
 */
export function Footer() {
  return (
    <footer className="mt-12 border-t border-ink-100 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-ink-500">
            {BRAND.tagline}. Serving retailers across {BRAND.market}, {BRAND.country}.
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-ink-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden />
            Legal entity: {BRAND.legalName}
          </p>
        </div>

        <nav aria-label="Shop">
          <h3 className="font-display text-sm font-bold text-ink-900">Shop</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li><Link className="hover:text-brand-700" href={ROUTES.categories}>Categories</Link></li>
            <li><Link className="hover:text-brand-700" href={ROUTES.search}>Search products</Link></li>
            <li><Link className="hover:text-brand-700" href={ROUTES.cart}>Cart</Link></li>
            <li><Link className="hover:text-brand-700" href={ROUTES.orders}>Order history</Link></li>
          </ul>
        </nav>

        <nav aria-label="Retailers">
          <h3 className="font-display text-sm font-bold text-ink-900">Retailers</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li><Link className="hover:text-brand-700" href={ROUTES.register}>Register your shop</Link></li>
            <li><Link className="hover:text-brand-700" href={ROUTES.login}>Sign in</Link></li>
            <li><Link className="hover:text-brand-700" href={ROUTES.account}>My account</Link></li>
          </ul>
        </nav>

        <nav aria-label="Policies">
          <h3 className="font-display text-sm font-bold text-ink-900">Policies</h3>
          <ul className="mt-3 space-y-2 text-sm text-ink-600">
            <li><Link className="hover:text-brand-700" href="/policies/terms">Terms of service</Link></li>
            <li><Link className="hover:text-brand-700" href="/policies/privacy">Privacy policy</Link></li>
            <li><Link className="hover:text-brand-700" href="/policies/returns">Returns &amp; refunds</Link></li>
            <li><Link className="hover:text-brand-700" href="/policies/shipping">Shipping &amp; delivery</Link></li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-ink-100">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {BRAND.legalName}. All rights reserved.</p>
          <p>Maharani Mart · {BRAND.market}, {BRAND.country}</p>
        </div>
      </div>
    </footer>
  );
}
