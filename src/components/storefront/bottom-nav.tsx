"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, ShoppingCart, UserRound } from "lucide-react";
import { ROUTES } from "@/lib/constants";
import { useCart } from "@/components/cart/cart-provider";
import { cn } from "@/lib/utils";

/** Mobile bottom navigation (touch-friendly, Capacitor-ready). */
export function BottomNav() {
  const pathname = usePathname();
  const { count } = useCart();

  const items = [
    { href: ROUTES.home, label: "Home", icon: Home, match: pathname === "/" },
    { href: ROUTES.categories, label: "Categories", icon: LayoutGrid, match: pathname.startsWith("/categories") },
    { href: ROUTES.search, label: "Search", icon: Search, match: pathname.startsWith("/search") },
    { href: ROUTES.cart, label: "Cart", icon: ShoppingCart, match: pathname.startsWith("/cart"), badge: count },
    { href: ROUTES.account, label: "Account", icon: UserRound, match: pathname.startsWith("/account") },
  ];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-ink-100 bg-white/95 backdrop-blur-md sm:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ href, label, icon: Icon, match, badge }) => (
          <li key={label}>
            <Link
              href={href}
              aria-current={match ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold",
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
