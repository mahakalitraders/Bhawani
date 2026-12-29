"use client";

import Link from "next/link";
import { Bell, Heart, Menu, MoreVertical, ShoppingCart, UserRound, LayoutGrid, PackageCheck, LifeBuoy, MapPin } from "lucide-react";
import { ROUTES, BRAND } from "@/lib/constants";
import { useCart } from "@/components/cart/cart-provider";
import { Logo } from "./logo";
import { SearchBar } from "./search-bar";

function CartButton() {
  const { count, badgePulse } = useCart();
  return (
    <Link
      href={ROUTES.cart}
      className="relative flex h-11 items-center gap-2 rounded-full bg-brand-600 px-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-700 sm:px-4"
      aria-label={`Cart, ${count} items`}
    >
      <ShoppingCart className="h-5 w-5" aria-hidden />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 ? (
        <span key={badgePulse} className="absolute -right-1.5 -top-1.5 flex h-6 min-w-6 animate-cart-pop items-center justify-center rounded-full bg-ink-900 px-1.5 text-xs font-extrabold text-white ring-2 ring-white">
          {count}
        </span>
      ) : null}
    </Link>
  );
}

function NotificationBell({ unread }: { unread: number }) {
  return (
    <Link
      href={ROUTES.notifications}
      className="relative flex h-11 w-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
      aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
    >
      <Bell className="h-5 w-5" aria-hidden />
      {unread > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-extrabold text-white ring-2 ring-white">
          {unread > 99 ? "99+" : unread}
        </span>
      ) : null}
    </Link>
  );
}

const MENU_LINKS = [
  { href: ROUTES.categories, label: "Shop by category", icon: LayoutGrid },
  { href: ROUTES.orders, label: "My orders", icon: PackageCheck },
  { href: ROUTES.wishlist, label: "Wishlist", icon: Heart },
  { href: ROUTES.account, label: "Account", icon: UserRound },
  { href: ROUTES.help, label: "Help & support", icon: LifeBuoy },
];

function MenuDisclosure({ label, icon, align = "left" }: { label: string; icon: "menu" | "more"; align?: "left" | "right" }) {
  const Icon = icon === "menu" ? Menu : MoreVertical;
  return (
    <details className="group relative">
      <summary
        aria-label={label}
        className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full text-ink-800 transition-colors hover:bg-brand-50 hover:text-brand-700 [&::-webkit-details-marker]:hidden"
      >
        <Icon className="h-5 w-5" aria-hidden />
      </summary>
      <ul className={`absolute top-12 z-50 w-56 overflow-hidden rounded-2xl border border-ink-100 bg-white py-2 shadow-pop ${align === "right" ? "right-0" : "left-0"}`}>
        {MENU_LINKS.map(({ href, label: l, icon: LinkIcon }) => (
          <li key={href}>
            <Link href={href} className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-ink-800 hover:bg-brand-50 hover:text-brand-700">
              <LinkIcon className="h-4 w-4 text-brand-600" aria-hidden />
              {l}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

/**
 * Storefront header, styled after the approved reference: orange-accented
 * lockup, delivery location, wide search pill, orange cart button.
 */
export function Header({ unreadCount = 0 }: { unreadCount?: number }) {
  return (
    <header className="sticky top-0 z-50 border-b border-brand-100/70 bg-white/95 shadow-[0_1px_0_rgb(255_247_237)] backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:gap-4 sm:px-4 sm:py-3">
        <MenuDisclosure label="Open menu" icon="menu" />

        <div className="flex min-w-0 flex-1 justify-center md:flex-none md:justify-start">
          <Logo />
        </div>

        <Link href={ROUTES.account} className="hidden shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-left hover:bg-brand-50 md:flex" aria-label={`Delivery location: ${BRAND.market}`}>
          <MapPin className="h-4 w-4 text-brand-600" aria-hidden />
          <span className="leading-tight">
            <span className="block text-[10px] font-semibold uppercase tracking-wide text-ink-400">Deliver to</span>
            <span className="block text-sm font-bold text-ink-900">{BRAND.market}</span>
          </span>
        </Link>

        <div className="hidden flex-1 lg:block">
          <SearchBar />
        </div>

        <nav className="flex shrink-0 items-center gap-0.5 sm:gap-1.5" aria-label="Account and actions">
          <NotificationBell unread={unreadCount} />
          <Link href={ROUTES.wishlist} className="hidden h-11 w-11 items-center justify-center rounded-full text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700 sm:flex" aria-label="Wishlist">
            <Heart className="h-5 w-5" aria-hidden />
          </Link>
          <Link href={ROUTES.account} className="hidden h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold text-ink-800 transition-colors hover:bg-brand-50 hover:text-brand-700 md:flex">
            <UserRound className="h-5 w-5" aria-hidden />
            <span className="hidden lg:inline">Account</span>
          </Link>
          <CartButton />
          <MenuDisclosure label="More options" icon="more" align="right" />
        </nav>
      </div>
      <div className="px-3 pb-3 lg:hidden">
        <SearchBar />
      </div>
    </header>
  );
}
