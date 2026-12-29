"use client";

import Link from "next/link";
import { Heart, ShoppingCart, UserRound } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { useCart } from "@/components/cart/cart-provider";
import { Logo } from "./logo";
import { LocationSelector } from "./location-selector";
import { SearchBar } from "./search-bar";

function CartButton() {
  const { count, badgePulse } = useCart();
  return (
    <Link
      href={ROUTES.cart}
      className="relative flex items-center gap-2 rounded-full bg-brand-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-700"
      aria-label={`Cart, ${count} items`}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 ? (
        <span
          key={badgePulse}
          className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 animate-cart-pop items-center justify-center rounded-full bg-ink-900 px-1.5 text-xs font-extrabold text-white"
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink-100 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-5">
        <Logo />

        <div className="hidden md:block">
          <LocationSelector />
        </div>

        <div className="hidden flex-1 sm:block">
          <SearchBar />
        </div>

        <nav className="ml-auto flex items-center gap-1.5 sm:gap-2" aria-label="Account">
          <Link
            href={ROUTES.wishlist}
            className="hidden h-11 w-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700 sm:flex"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" aria-hidden />
          </Link>
          <Link
            href={ROUTES.account}
            className="flex h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-brand-50 hover:text-brand-700"
          >
            <UserRound className="h-5 w-5" aria-hidden />
            <span className="hidden lg:inline">Account</span>
          </Link>
          <CartButton />
        </nav>
      </div>

      {/* Mobile search row */}
      <div className="px-4 pb-3 sm:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
