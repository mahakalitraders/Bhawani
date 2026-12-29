import Link from "next/link";
import { MaharaniMascot, type MascotVariant } from "./maharani-mascot";
import { Button } from "@/components/ui/button";

export type EmptyVariant =
  | "cart"
  | "wishlist"
  | "search"
  | "notifications"
  | "orders"
  | "category"
  | "products"
  | "generic";

const EMPTY_COPY: Record<EmptyVariant, { mascot: MascotVariant; title: string; message: string }> = {
  cart: {
    mascot: "holding-basket",
    title: "Your cart is empty",
    message: "Add published wholesale products to place a Cash on Delivery order.",
  },
  wishlist: {
    mascot: "waving",
    title: "No saved products yet",
    message: "Tap the heart on any product to save it here for later.",
  },
  search: {
    mascot: "searching",
    title: "No matching products",
    message: "Try a different product, brand or SKU. If it isn’t listed, request it from your account.",
  },
  notifications: {
    mascot: "waving",
    title: "No notifications yet",
    message: "Order, approval and invoice updates will appear here.",
  },
  orders: {
    mascot: "holding-parcel",
    title: "No orders yet",
    message: "Approved retailers can place wholesale COD orders. They’ll show up here.",
  },
  category: {
    mascot: "holding-basket",
    title: "No products in this category",
    message: "Our team is listing wholesale products for this category. Check back soon.",
  },
  products: {
    mascot: "holding-basket",
    title: "No products here yet",
    message: "This section fills automatically once our team lists products.",
  },
  generic: {
    mascot: "waving",
    title: "Nothing here yet",
    message: "We’re setting things up. Please check back soon.",
  },
};

export function MascotEmptyState({
  variant = "generic",
  title,
  message,
  ctaLabel,
  ctaHref,
}: {
  variant?: EmptyVariant;
  title?: string;
  message?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const copy = EMPTY_COPY[variant];
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-brand-200 bg-brand-50/60 px-6 py-10 text-center">
      <div className="h-28 w-28">
        <MaharaniMascot variant={copy.mascot} />
      </div>
      <h3 className="mt-2 font-display text-base font-bold text-ink-900">{title ?? copy.title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-500">{message ?? copy.message}</p>
      {ctaLabel && ctaHref ? (
        <Link href={ctaHref} className="mt-4">
          <Button variant="secondary" size="sm">
            {ctaLabel}
          </Button>
        </Link>
      ) : null}
    </div>
  );
}

export function MascotErrorState({
  title = "Something went wrong",
  message = "We couldn’t complete that. Please try again.",
  onRetry,
  retryLabel = "Try again",
}: {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-red-200 bg-red-50/60 px-6 py-10 text-center">
      <div className="h-28 w-28">
        <MaharaniMascot variant="sad" />
      </div>
      <h3 className="mt-2 font-display text-base font-bold text-ink-900">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-ink-600">{message}</p>
      {onRetry ? (
        <Button variant="primary" size="sm" className="mt-4" onClick={onRetry}>
          {retryLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function MascotSuccessState({
  title = "Success!",
  message,
  ctaLabel,
  ctaHref,
}: {
  title?: string;
  message?: string;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-emerald-200 bg-emerald-50/60 px-6 py-10 text-center">
      <div className="h-28 w-28">
        <MaharaniMascot variant="celebrating" />
      </div>
      <h3 className="mt-2 font-display text-base font-bold text-emerald-900">{title}</h3>
      {message ? <p className="mt-1 max-w-md text-sm text-emerald-700">{message}</p> : null}
      {ctaLabel && ctaHref ? (
        <Link href={ctaHref} className="mt-4">
          <Button size="sm">{ctaLabel}</Button>
        </Link>
      ) : null}
    </div>
  );
}
