"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Percent, Store, Wallet, ShoppingCart } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

/**
 * Mobile bottom navigation: Home · Offers · Brands · Wallet · Cart.
 * Every destination is a real route or in-page anchor. The cart badge is the
 * real local cart count. "Wallet" opens the account hub (no separate wallet
 * module exists yet — see report).
 */
export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  const items = [
    { href: ROUTES.home, label: "Home", icon: Home, match: pathname === "/" },
    { href: `${ROUTES.search}?filter=offers`, label: "Offers", icon: Percent, match: pathname.startsWith("/search") },
    { href: "/brands", label: "Brands", icon: Store, match: pathname.startsWith("/brands") },
    { href: ROUTES.account, label: "Wallet", icon: Wallet, match: pathname.startsWith("/account") },
    { href: ROUTES.cart, label: "Cart", icon: ShoppingCart, match: pathname.startsWith("/cart"), badge: count },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-100 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map(({ href, label, icon: Icon, match, badge }) => (
          <li key={label}>
            <Link
              href={href}
              aria-current={match ? "page" : undefined}
              aria-label={badge ? `${label}, ${badge} items` : label}
              className={cn(
                "relative flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold",
                match ? "text-brand-600" : "text-ink-500",
              )}
            >
              <span className="relative">
                <Icon className="h-5 w-5" aria-hidden />
                {badge ? (
                  <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-extrabold text-white">
                    {badge}
                  </span>
                ) : null}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
