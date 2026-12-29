-- Maharani Mart — Phase 2 Row Level Security (RLS) & Helper Functions
-- Principle: deny by default, grant least privilege. Never use service-role as a shortcut.

-- ─── Helper functions (SECURITY DEFINER, read-only) ───────────────────────────
create or replace function public.is_owner()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(
    (select is_owner from public.profiles where id = auth.uid() and is_active = true),
    false
  );
$$;

create or replace function public.has_permission(perm_key text)
returns boolean
language sql stable security definer set search_path = public
as $$
  select public.is_owner() or exists (
    select 1
    from public.user_roles ur
    join public.role_permissions rp on rp.role_id = ur.role_id
    join public.permissions p on p.id = rp.permission_id
    where ur.user_id = auth.uid()
      and p.key = perm_key
  );
$$;

create or replace function public.current_retailer_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select id from public.retailer_profiles where user_id = auth.uid() limit 1;
$$;

create or replace function public.is_approved_retailer()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.retailer_profiles
    where user_id = auth.uid() and status = 'approved'
  );
$$;

-- ─── Enable RLS on EVERY table ────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.departments enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_roles enable row level security;
alter table public.staff_profiles enable row level security;
alter table public.retailer_profiles enable row level security;
alter table public.retailer_addresses enable row level security;
alter table public.retailer_kyc enable row level security;
alter table public.categories enable row level security;
alter table public.brands enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.product_prices enable row level security;
alter table public.retailer_prices enable row level security;
alter table public.warehouses enable row level security;
alter table public.inventory enable row level security;
alter table public.inventory_batches enable row level security;
alter table public.stock_movements enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlists enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;
alter table public.returns enable row level security;
alter table public.return_items enable row level security;
alter table public.credit_accounts enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.collections enable row level security;
alter table public.banners enable row level security;
alter table public.promotions enable row level security;
alter table public.notifications enable row level security;
alter table public.product_requests enable row level security;
alter table public.business_settings enable row level security;
alter table public.audit_logs enable row level security;

-- ─── Profiles ─────────────────────────────────────────────────────────────────
create policy "profiles_select_self_or_staff" on public.profiles
  for select using (id = auth.uid() or public.has_permission('staff:view') or public.has_permission('retailers:view'));

create policy "profiles_update_self_limited" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid() and is_owner = (select is_owner from public.profiles where id = auth.uid()));

-- ─── RBAC (owner / staff:manage) ─────────────────────────────────────────────
create policy "departments_owner" on public.departments for all using (public.has_permission('staff:manage'));
create policy "roles_owner" on public.roles for all using (public.has_permission('staff:manage'));
create policy "permissions_read" on public.permissions for select using (auth.uid() is not null);
create policy "role_permissions_owner" on public.role_permissions for all using (public.is_owner());
create policy "user_roles_owner" on public.user_roles for all using (public.is_owner());
create policy "staff_profiles_manage" on public.staff_profiles for all using (public.has_permission('staff:manage'));
create policy "staff_profiles_self_read" on public.staff_profiles for select using (user_id = auth.uid());

-- ─── Retailers & KYC ──────────────────────────────────────────────────────────
create policy "retailers_select_own_or_admin" on public.retailer_profiles
  for select using (user_id = auth.uid() or public.has_permission('retailers:view'));

create policy "retailers_insert_self" on public.retailer_profiles
  for insert with check (user_id = auth.uid() and status = 'pending');

create policy "retailers_update_admin" on public.retailer_profiles
  for update using (public.has_permission('retailers:approve'));

create policy "retailer_addresses_own" on public.retailer_addresses
  for all using (retailer_id = public.current_retailer_id() or public.has_permission('retailers:view'));

create policy "retailer_kyc_own_or_admin" on public.retailer_kyc
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('kyc:view'));

create policy "retailer_kyc_insert_own" on public.retailer_kyc
  for insert with check (retailer_id = public.current_retailer_id());

-- ─── Public catalogue (read-only for published/active) ────────────────────────
create policy "categories_public_read" on public.categories
  for select using (is_active = true or public.has_permission('products:view'));
create policy "categories_admin_write" on public.categories
  for all using (public.has_permission('products:edit'));

create policy "brands_public_read" on public.brands
  for select using (is_active = true or public.has_permission('products:view'));
create policy "brands_admin_write" on public.brands
  for all using (public.has_permission('products:edit'));

create policy "products_public_read" on public.products
  for select using (status = 'published' or public.has_permission('products:view'));
create policy "products_admin_write" on public.products
  for all using (public.has_permission('products:edit'));

create policy "product_images_public_read" on public.product_images
  for select using (true);
create policy "product_images_admin_write" on public.product_images
  for all using (public.has_permission('products:edit'));

create policy "product_prices_approved_read" on public.product_prices
  for select using (public.is_approved_retailer() or public.has_permission('products:view'));
create policy "product_prices_admin_write" on public.product_prices
  for all using (public.has_permission('products:edit'));

create policy "retailer_prices_own_read" on public.retailer_prices
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('products:view'));
create policy "retailer_prices_admin_write" on public.retailer_prices
  for all using (public.has_permission('products:edit'));

-- ─── Banners & Promotions (active & in-window public read) ────────────────────
create policy "banners_public_read" on public.banners
  for select using (
    (is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at >= now()))
    or public.has_permission('content:manage')
  );
create policy "banners_admin_write" on public.banners
  for all using (public.has_permission('content:manage'));

create policy "promotions_public_read" on public.promotions
  for select using (
    (is_active = true
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at >= now()))
    or public.has_permission('content:manage')
  );
create policy "promotions_admin_write" on public.promotions
  for all using (public.has_permission('content:manage'));

-- ─── Inventory & Warehouses (staff/admin only) ────────────────────────────────
create policy "warehouses_staff" on public.warehouses for all using (public.has_permission('inventory:view'));
create policy "inventory_staff_read" on public.inventory for select using (public.has_permission('inventory:view'));
create policy "inventory_staff_write" on public.inventory for all using (public.has_permission('inventory:adjust'));
create policy "inventory_batches_staff" on public.inventory_batches for all using (public.has_permission('inventory:adjust'));
create policy "stock_movements_staff_read" on public.stock_movements for select using (public.has_permission('inventory:view'));

-- ─── Carts & Wishlists (approved retailers, own only) ─────────────────────────
create policy "carts_own" on public.carts
  for all using (retailer_id = public.current_retailer_id() and public.is_approved_retailer());
create policy "cart_items_own" on public.cart_items
  for all using (exists (
    select 1 from public.carts c where c.id = cart_id and c.retailer_id = public.current_retailer_id()
  ) and public.is_approved_retailer());

create policy "wishlists_own" on public.wishlists
  for all using (retailer_id = public.current_retailer_id());
create policy "wishlist_items_own" on public.wishlist_items
  for all using (exists (
    select 1 from public.wishlists w where w.id = wishlist_id and w.retailer_id = public.current_retailer_id()
  ));

-- ─── Orders, Invoices & Returns ───────────────────────────────────────────────
create policy "orders_own_read" on public.orders
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('orders:view'));
create policy "orders_admin_update" on public.orders
  for update using (public.has_permission('orders:update'));

create policy "order_items_read" on public.order_items
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.retailer_id = public.current_retailer_id() or public.has_permission('orders:view'))
  ));

create policy "order_status_history_read" on public.order_status_history
  for select using (exists (
    select 1 from public.orders o
    where o.id = order_id and (o.retailer_id = public.current_retailer_id() or public.has_permission('orders:view'))
  ));

create policy "invoices_read" on public.invoices
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('finance:view'));
create policy "invoice_items_read" on public.invoice_items
  for select using (exists (
    select 1 from public.invoices i
    where i.id = invoice_id and (i.retailer_id = public.current_retailer_id() or public.has_permission('finance:view'))
  ));

create policy "returns_own_or_admin" on public.returns
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('orders:view'));
create policy "returns_insert_own" on public.returns
  for insert with check (retailer_id = public.current_retailer_id());
create policy "return_items_read" on public.return_items
  for select using (exists (
    select 1 from public.returns r
    where r.id = return_id and (r.retailer_id = public.current_retailer_id() or public.has_permission('orders:view'))
  ));

-- ─── Finance, Credit & Ledger ─────────────────────────────────────────────────
create policy "credit_own_read" on public.credit_accounts
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('finance:view'));
create policy "credit_admin_write" on public.credit_accounts
  for all using (public.has_permission('finance:manage'));

create policy "ledger_own_read" on public.ledger_entries
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('finance:view'));
create policy "collections_admin" on public.collections
  for all using (public.has_permission('finance:manage'));

-- ─── Notifications, Product Requests, Settings & Audit Logs ───────────────────
create policy "notifications_own" on public.notifications
  for select using (user_id = auth.uid());
create policy "notifications_mark_read" on public.notifications
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "product_requests_own_or_admin" on public.product_requests
  for select using (retailer_id = public.current_retailer_id() or public.has_permission('products:view'));
create policy "product_requests_insert_own" on public.product_requests
  for insert with check (retailer_id = public.current_retailer_id());

create policy "settings_owner_read" on public.business_settings
  for select using (public.has_permission('settings:manage') or public.is_owner());
create policy "settings_owner_write" on public.business_settings
  for all using (public.is_owner());

create policy "audit_logs_read" on public.audit_logs
  for select using (public.is_owner() or public.has_permission('audit:view'));
