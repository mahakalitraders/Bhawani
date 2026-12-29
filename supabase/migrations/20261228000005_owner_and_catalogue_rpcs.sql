-- Maharani Mart — Completion migration part 2 of 3 (canonical; applied live as 20261228000005)
-- NOTE: claim_first_owner() in this file was superseded by token-gated version in 0007.
-- ─── Fix handle_new_user: capture phone + create pending retailer ────────────
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_mobile text := coalesce(new.raw_user_meta_data ->> 'mobile', new.raw_user_meta_data ->> 'phone');
  v_biz text := nullif(new.raw_user_meta_data ->> 'business_name','');
  v_retailer uuid;
begin
  insert into public.profiles (id, email, full_name, phone)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name',
    case when v_mobile ~ '^[6-9][0-9]{9}$' then v_mobile else nullif(v_mobile,'') end)
  on conflict (id) do update set
    email = excluded.email,
    full_name = coalesce(public.profiles.full_name, excluded.full_name),
    phone = coalesce(public.profiles.phone, excluded.phone);
  if v_biz is not null and v_mobile is not null then
    insert into public.retailer_profiles (user_id, business_name, owner_name, mobile, gstin, business_type, status)
    values (new.id, v_biz, coalesce(new.raw_user_meta_data ->> 'full_name','Retailer'), v_mobile,
      nullif(new.raw_user_meta_data ->> 'gstin',''), nullif(new.raw_user_meta_data ->> 'business_type',''), 'pending')
    on conflict (user_id) do nothing
    returning id into v_retailer;
    if v_retailer is not null and nullif(new.raw_user_meta_data ->> 'address_line1','') is not null then
      insert into public.retailer_addresses (retailer_id, line1, line2, city, district, state, pincode, is_default)
      values (v_retailer, new.raw_user_meta_data ->> 'address_line1', nullif(new.raw_user_meta_data ->> 'address_line2',''),
        coalesce(nullif(new.raw_user_meta_data ->> 'city',''), 'Gaya'),
        coalesce(nullif(new.raw_user_meta_data ->> 'district',''), 'Gaya'),
        coalesce(nullif(new.raw_user_meta_data ->> 'state',''), 'Bihar'),
        case when coalesce(new.raw_user_meta_data ->> 'pincode','') ~ '^[0-9]{6}$' then new.raw_user_meta_data ->> 'pincode' else '823001' end, true);
    end if;
  end if;
  return new;
end; $$;

-- ─── One-time owner bootstrap (only when NO owner exists, caller must match) ─
create or replace function public.claim_first_owner()
returns boolean language plpgsql security definer set search_path = public as $$
declare v_email text := (select email from auth.users where id = auth.uid());
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if exists (select 1 from public.profiles where is_owner = true and is_active = true) then
    raise exception 'Owner already exists';
  end if;
  update public.profiles set is_owner = true where id = auth.uid() and email = v_email;
  if not found then raise exception 'Profile not found'; end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'owner.bootstrap', 'profiles', auth.uid(), jsonb_build_object('email', v_email));
  return true;
end; $$;
revoke all on function public.claim_first_owner() from public;
grant execute on function public.claim_first_owner() to authenticated;

-- ─── Additional policies needed for audited admin workflows ──────────────────
create policy "audit_logs_insert_auth" on public.audit_logs for insert with check (auth.uid() is not null and (actor_id is null or actor_id = auth.uid()));
create policy "notifications_insert_admin" on public.notifications for insert with check (public.has_permission('orders:update') or public.has_permission('retailers:approve') or public.is_owner());
create policy "stock_movements_insert_staff" on public.stock_movements for insert with check (public.has_permission('inventory:adjust'));
create policy "order_history_insert_staff" on public.order_status_history for insert with check (public.has_permission('orders:update'));
create policy "product_requests_update_admin" on public.product_requests for update using (public.has_permission('products:view'));
create policy "collections_retailer_insert" on public.collections for insert with check (retailer_id = public.current_retailer_id());
create policy "invoices_insert_finance" on public.invoices for insert with check (public.has_permission('finance:manage'));
create policy "invoice_items_insert_finance" on public.invoice_items for insert with check (public.has_permission('finance:manage'));
create policy "orders_insert_system" on public.orders for insert with check (retailer_id = public.current_retailer_id() and public.is_approved_retailer());
create policy "order_items_insert_system" on public.order_items for insert with check (exists (select 1 from public.orders o where o.id = order_id and o.retailer_id = public.current_retailer_id()));

-- ─── Catalogue RPC (published only; price + stock for storefront) ─────────────
create or replace function public.get_catalogue(p_search text default null, p_category_slug text default null, p_warehouse_id uuid default null)
returns table (id uuid, name text, slug text, sku text, description text, unit text, pack_size text, hsn_code text, gst_rate numeric, mrp numeric, price numeric, moq int, max_order_qty int, is_featured boolean, image_url text, brand_name text, category_name text, category_slug text, stock int)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.slug, p.sku, p.description, p.unit, p.pack_size, p.hsn_code, p.gst_rate, p.mrp,
    coalesce(
      (select rp.unit_price from public.retailer_prices rp where rp.product_id=p.id and rp.retailer_id=public.current_retailer_id() and (rp.valid_from is null or rp.valid_from<=now()) and (rp.valid_to is null or rp.valid_to>=now()) limit 1),
      (select pp.unit_price from public.product_prices pp where pp.product_id=p.id and pp.min_qty<=greatest(p.moq,1) order by pp.min_qty desc limit 1),
      p.wholesale_price) as price,
    p.moq, p.max_order_qty, p.is_featured,
    (select pi.url from public.product_images pi where pi.product_id=p.id order by pi.is_primary desc, pi.sort_order limit 1),
    b.name, c.name, c.slug,
    coalesce((select sum(i.quantity_available)::int from public.inventory i where i.product_id=p.id and (p_warehouse_id is null or i.warehouse_id=p_warehouse_id)),0)
  from public.products p
  left join public.brands b on b.id=p.brand_id
  left join public.categories c on c.id=p.category_id
  where p.status='published' and (p_category_slug is null or c.slug=p_category_slug)
    and (p_search is null or p_search='' or p.name ilike '%'||p_search||'%' or p.sku ilike '%'||p_search||'%' or b.name ilike '%'||p_search||'%' or p.search_keywords is not null and exists (select 1 from unnest(p.search_keywords) k where k ilike '%'||p_search||'%'))
  order by p.is_featured desc, p.created_at desc;
$$;
revoke all on function public.get_catalogue(text,text,uuid) from public;
grant execute on function public.get_catalogue(text,text,uuid) to anon, authenticated;
