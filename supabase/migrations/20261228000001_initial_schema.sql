-- Maharani Mart (Maa Kali Enterprises) — Phase 2 Initial Schema
-- Target: Supabase PostgreSQL 17 (ap-south-1)
-- Policy: ZERO DEMO/SAMPLE BUSINESS DATA. Schema, constraints, indexes, triggers only.

create extension if not exists pgcrypto;

-- ─── Utility: updated_at trigger ──────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── 1. Profiles & RBAC ───────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  phone text,
  is_owner boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table if not exists public.departments (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  module text not null,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table if not exists public.staff_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  department_id uuid references public.departments(id) on delete set null,
  employee_code text unique,
  designation text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── 2. Retailers & KYC ───────────────────────────────────────────────────────
do $$ begin
  create type public.retailer_status as enum ('pending', 'under_review', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;

create table if not exists public.retailer_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null,
  owner_name text not null,
  business_type text,
  gstin text,
  mobile text not null,
  status public.retailer_status not null default 'pending',
  rejection_reason text,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_retailer_profiles_updated_at
  before update on public.retailer_profiles
  for each row execute function public.set_updated_at();

create table if not exists public.retailer_addresses (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete cascade,
  label text not null default 'Shop',
  line1 text not null,
  line2 text,
  city text not null,
  district text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[0-9]{6}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.retailer_kyc (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete cascade,
  document_type text not null,
  storage_path text not null,
  status text not null default 'pending' check (status in ('pending', 'verified', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── 3. Catalogue & Pricing ───────────────────────────────────────────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid references public.categories(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  show_on_home boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.brands (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete set null,
  brand_id uuid references public.brands(id) on delete set null,
  name text not null,
  slug text not null unique,
  sku text not null unique,
  barcode text,
  description text,
  unit text not null default 'pcs',
  pack_size text,
  case_size integer,
  hsn_code text,
  gst_rate numeric(5,2) not null default 0 check (gst_rate >= 0 and gst_rate <= 28),
  mrp numeric(12,2) check (mrp is null or mrp >= 0),
  wholesale_price numeric(12,2) not null check (wholesale_price >= 0),
  moq integer not null default 1 check (moq >= 1),
  max_order_qty integer,
  search_keywords text[],
  status text not null default 'draft' check (status in ('draft', 'published', 'unpublished', 'archived')),
  is_featured boolean not null default false,
  track_expiry boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_brand on public.products(brand_id);
create index if not exists idx_products_status on public.products(status);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url text not null,
  alt_text text,
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.product_prices (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  min_qty integer not null check (min_qty >= 1),
  max_qty integer check (max_qty is null or max_qty >= min_qty),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.retailer_prices (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  unit_price numeric(12,2) not null check (unit_price >= 0),
  valid_from timestamptz,
  valid_to timestamptz,
  created_at timestamptz not null default now(),
  unique (retailer_id, product_id)
);

-- ─── 4. Warehouses & Inventory ────────────────────────────────────────────────
create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  address text,
  district text,
  state text,
  pincode text check (pincode is null or pincode ~ '^[0-9]{6}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.inventory (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  quantity_available integer not null default 0 check (quantity_available >= 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0),
  quantity_damaged integer not null default 0 check (quantity_damaged >= 0),
  low_stock_threshold integer not null default 0 check (low_stock_threshold >= 0),
  updated_at timestamptz not null default now(),
  unique (warehouse_id, product_id)
);

create table if not exists public.inventory_batches (
  id uuid primary key default gen_random_uuid(),
  inventory_id uuid not null references public.inventory(id) on delete cascade,
  batch_number text not null,
  manufactured_on date,
  expires_on date,
  quantity integer not null default 0 check (quantity >= 0),
  created_at timestamptz not null default now()
);

create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  movement_type text not null check (movement_type in ('opening','inward','outward','adjustment','transfer_in','transfer_out','reserve','release','damage','return')),
  quantity integer not null,
  reference_type text,
  reference_id uuid,
  reason text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_stock_movements_prod on public.stock_movements(product_id, created_at desc);

-- ─── 5. Carts & Wishlists ─────────────────────────────────────────────────────
create table if not exists public.carts (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null unique references public.retailer_profiles(id) on delete cascade,
  updated_at timestamptz not null default now()
);

create table if not exists public.cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references public.carts(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  quantity integer not null check (quantity >= 1),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (cart_id, product_id)
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null unique references public.retailer_profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.wishlist_items (
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);

-- ─── 6. Orders, Invoices & Returns (COD only) ─────────────────────────────────
do $$ begin
  create type public.order_status as enum (
    'pending','confirmed','processing','packed','dispatched',
    'out_for_delivery','delivered','cancelled','return_requested','returned'
  );
exception when duplicate_object then null; end $$;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  retailer_id uuid not null references public.retailer_profiles(id) on delete restrict,
  status public.order_status not null default 'pending',
  payment_mode text not null default 'COD' check (payment_mode in ('COD', 'CREDIT')),
  shipping_address jsonb not null,
  subtotal numeric(14,2) not null default 0,
  tax_total numeric(14,2) not null default 0,
  delivery_charge numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null default 0,
  idempotency_key text unique,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_retailer on public.orders(retailer_id, created_at desc);
create index if not exists idx_orders_status on public.orders(status);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete restrict,
  product_name text not null,
  sku text not null,
  hsn_code text,
  quantity integer not null check (quantity >= 1),
  unit_price numeric(12,2) not null,
  gst_rate numeric(5,2) not null default 0,
  tax_amount numeric(12,2) not null default 0,
  line_total numeric(14,2) not null
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  order_id uuid not null unique references public.orders(id) on delete restrict,
  retailer_id uuid not null references public.retailer_profiles(id) on delete restrict,
  invoice_date date not null default current_date,
  financial_year text not null,
  billing_snapshot jsonb not null,
  taxable_value numeric(14,2) not null,
  cgst numeric(14,2) not null default 0,
  sgst numeric(14,2) not null default 0,
  igst numeric(14,2) not null default 0,
  grand_total numeric(14,2) not null,
  status text not null default 'issued' check (status in ('draft','issued','cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.invoice_items (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices(id) on delete cascade,
  product_name text not null,
  sku text not null,
  hsn_code text,
  quantity integer not null,
  unit_price numeric(12,2) not null,
  gst_rate numeric(5,2) not null,
  taxable_value numeric(14,2) not null,
  tax_amount numeric(14,2) not null,
  line_total numeric(14,2) not null
);

create table if not exists public.returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  retailer_id uuid not null references public.retailer_profiles(id) on delete restrict,
  reason text not null,
  status text not null default 'requested' check (status in ('requested','approved','rejected','inspected','completed')),
  admin_notes text,
  reviewed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.return_items (
  id uuid primary key default gen_random_uuid(),
  return_id uuid not null references public.returns(id) on delete cascade,
  order_item_id uuid not null references public.order_items(id) on delete restrict,
  quantity integer not null check (quantity >= 1),
  condition text
);

-- ─── 7. Credit, Ledger & Collections ──────────────────────────────────────────
create table if not exists public.credit_accounts (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null unique references public.retailer_profiles(id) on delete cascade,
  credit_limit numeric(14,2) not null default 0 check (credit_limit >= 0),
  credit_used numeric(14,2) not null default 0 check (credit_used >= 0),
  is_enabled boolean not null default false,
  due_days integer not null default 0 check (due_days >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete restrict,
  entry_type text not null check (entry_type in ('opening','invoice_debit','payment_credit','adjustment','return_credit')),
  amount numeric(14,2) not null,
  reference_type text,
  reference_id uuid,
  description text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_ledger_retailer on public.ledger_entries(retailer_id, created_at desc);

create table if not exists public.collections (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete restrict,
  order_id uuid references public.orders(id) on delete set null,
  amount numeric(14,2) not null check (amount > 0),
  collection_type text not null check (collection_type in ('COD','CREDIT')),
  method text not null,
  reference_number text,
  collected_by uuid references public.profiles(id) on delete set null,
  collected_at timestamptz not null default now(),
  notes text,
  status text not null default 'pending' check (status in ('pending','approved','rejected'))
);

-- ─── 8. Content, Promotions, Notifications & Requests ─────────────────────────
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text,
  image_url text,
  link_url text,
  cta_label text,
  sort_order integer not null default 0,
  autoplay_ms integer not null default 5000 check (autoplay_ms >= 2000 and autoplay_ms <= 15000),
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  promotion_type text not null check (promotion_type in ('announcement','offer_ticker','flash_deal','wholesale_deal','category','brand','product','retailer')),
  detail text,
  link_url text,
  discount_percent numeric(5,2) check (discount_percent is null or (discount_percent >= 0 and discount_percent <= 100)),
  target_id uuid,
  priority integer not null default 0,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  body text not null,
  type text not null default 'info',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, is_read, created_at desc);

create table if not exists public.product_requests (
  id uuid primary key default gen_random_uuid(),
  retailer_id uuid not null references public.retailer_profiles(id) on delete cascade,
  product_name text not null,
  brand_name text,
  requested_qty integer,
  description text,
  status text not null default 'pending' check (status in ('pending','under_review','approved','rejected')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.business_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);

-- Auto-create profile row on Supabase Auth signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
