import Link from "next/link";
import {
  BarChart3,
  Bell,
  Boxes,
  Building2,
  ClipboardList,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Megaphone,
  Package,
  ReceiptIndianRupee,
  RotateCcw,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Tag,
  Users,
  Wallet,
} from "lucide-react";
import { BRAND } from "@/lib/constants";
import { redirect } from "next/navigation";
import { getCurrentProfile, getPermissionKeysSafe } from "@/lib/auth/session";
import { env } from "@/lib/env";

const ADMIN_MODULES = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/retailers", label: "Retailers & KYC", icon: Store },
  { href: "/admin/staff", label: "Staff & Departments", icon: Users },
  { href: "/admin/roles", label: "Roles & Permissions", icon: ShieldCheck },
  { href: "/admin/categories", label: "Categories", icon: Layers },
  { href: "/admin/brands", label: "Brands", icon: Tag },
  { href: "/admin/products", label: "Products & Pricing", icon: Package },
  { href: "/admin/warehouses", label: "Warehouses", icon: Building2 },
  { href: "/admin/inventory", label: "Inventory & Batches", icon: Boxes },
  { href: "/admin/orders", label: "Orders (COD)", icon: ShoppingBag },
  { href: "/admin/returns", label: "Returns", icon: RotateCcw },
  { href: "/admin/invoices", label: "GST Invoices", icon: FileText },
  { href: "/admin/finance", label: "Finance & Credit", icon: Wallet },
  { href: "/admin/ledger", label: "Ledger & Collections", icon: ReceiptIndianRupee },
  { href: "/admin/gst", label: "GST Reports", icon: FileSpreadsheet },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/promotions", label: "Promotions", icon: Megaphone },
  { href: "/admin/notifications", label: "Notifications", icon: Bell },
  { href: "/admin/requests", label: "Product Requests", icon: FolderKanban },
  { href: "/admin/reports", label: "Analytics & Reports", icon: BarChart3 },
  { href: "/admin/audit", label: "Audit Logs", icon: ClipboardList },
  { href: "/admin/settings", label: "Business Settings", icon: Settings },
] as const;

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (env.isSupabaseConfigured) {
    const profile = await getCurrentProfile();
    if (!profile) redirect("/login?next=/admin");
    if (!profile.is_owner) {
      const keys = await getPermissionKeysSafe(profile.id);
      if (keys.length === 0) {
        return (
          <div className="mx-auto max-w-2xl px-4 py-16 text-center">
            <h1 className="font-display text-2xl font-extrabold text-ink-900">Staff access required</h1>
            <p className="mt-2 text-sm text-ink-500">This ERP is for the owner and authorised staff only. Retailer accounts access the storefront, cart and orders under <a className="font-bold text-brand-600" href="/account">My Account</a>.</p>
          </div>
        );
      }
    }
  }
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row">
      <aside className="border-b border-ink-100 bg-white lg:min-h-[calc(100vh-4rem)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="px-4 py-4">
          <p className="font-display text-sm font-extrabold uppercase tracking-wider text-brand-700">
            {BRAND.name} ERP
          </p>
          <p className="text-xs text-ink-500">{BRAND.legalName}</p>
        </div>
        <nav
          aria-label="Admin modules"
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-x-visible"
        >
          {ADMIN_MODULES.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-700 transition-colors hover:bg-brand-50 hover:text-brand-700"
            >
              <Icon className="h-4 w-4 shrink-0 text-ink-400" aria-hidden />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">{children}</div>
    </div>
  );
}
