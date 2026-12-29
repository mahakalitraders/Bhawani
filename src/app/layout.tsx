import type { Metadata, Viewport } from "next";
import { BRAND } from "@/lib/constants";
import { CartProvider } from "@/components/cart/cart-provider";
import { ToastProvider } from "@/components/toast/toast-provider";
import { Header } from "@/components/storefront/header";
import { Footer } from "@/components/storefront/footer";
import { BottomNav } from "@/components/storefront/bottom-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${BRAND.name} — Wholesale FMCG & Cosmetics`,
    template: `%s · ${BRAND.name}`,
  },
  description: `${BRAND.tagline}. B2B wholesale marketplace by ${BRAND.legalName} for retailers in ${BRAND.market}, ${BRAND.country}.`,
  applicationName: BRAND.name,
};

export const viewport: Viewport = {
  themeColor: "#EA580C",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col font-sans">
        <ToastProvider>
          <CartProvider>
            <Header />
            <main className="flex-1 pb-20 sm:pb-0">{children}</main>
            <Footer />
            <BottomNav />
          </CartProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
