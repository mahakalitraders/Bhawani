-- Maharani Mart — catalogue scalability (WRITTEN FOR REVIEW — NOT APPLIED TO PRODUCTION)
-- Adds indexes for filtered/sorted browsing and a paginated catalogue RPC that returns
-- a total count in one round-trip. Additive only: existing get_catalogue() is untouched.
-- Apply only after explicit owner approval and a verified backup.

create extension if not exists pg_trgm;

create index if not exists products_status_category_idx on public.products (status, category_id);
create index if not exists products_status_brand_idx on public.products (status, brand_id);
create index if not exists products_status_created_idx on public.products (status, is_featured desc, created_at desc);
create index if not exists products_name_trgm_idx on public.products using gin (name gin_trgm_ops);
create index if not exists products_sku_trgm_idx on public.products using gin (sku gin_trgm_ops);
create index if not exists brands_name_trgm_idx on public.brands using gin (name gin_trgm_ops);
create index if not exists inventory_product_idx on public.inventory (product_id);

create or replace function public.get_catalogue_page(
  p_search text default null,
  p_category_slug text default null,
  p_brand_slug text default null,
  p_in_stock_only boolean default false,
  p_sort text default 'featured',
  p_limit int default 24,
  p_offset int default 0
)
returns table (
  id uuid, name text, slug text, sku text, unit text, pack_size text, gst_rate numeric, mrp numeric,
  price numeric, moq int, max_order_qty int, is_featured boolean, image_url text,
  brand_name text, category_name text, category_slug text, stock int, total_count bigint
)
language sql stable security definer set search_path = public as $$
  with base as (
    select p.*, b.name as brand_name, c.name as category_name, c.slug as category_slug,
      coalesce((select sum(i.quantity_available)::int from public.inventory i where i.product_id = p.id), 0) as stock_total
    from public.products p
    left join public.brands b on b.id = p.brand_id
    left join public.categories c on c.id = p.category_id
    where p.status = 'published'
      and (p_category_slug is null or c.slug = p_category_slug)
      and (p_brand_slug is null or b.slug = p_brand_slug)
      and (p_search is null or p_search = '' or p.name ilike '%' || p_search || '%'
           or p.sku ilike '%' || p_search || '%' or b.name ilike '%' || p_search || '%')
  ),
  filtered as (
    select * from base where (not p_in_stock_only or stock_total > 0)
  )
  select f.id, f.name, f.slug, f.sku, f.unit, f.pack_size, f.gst_rate, f.mrp,
    coalesce(
      (select rp.unit_price from public.retailer_prices rp
        where rp.product_id = f.id and rp.retailer_id = public.current_retailer_id()
          and (rp.valid_from is null or rp.valid_from <= now()) and (rp.valid_to is null or rp.valid_to >= now())
        limit 1),
      (select pp.unit_price from public.product_prices pp
        where pp.product_id = f.id and pp.min_qty <= greatest(f.moq, 1)
        order by pp.min_qty desc limit 1),
      f.wholesale_price) as price,
    f.moq, f.max_order_qty, f.is_featured,
    (select pi.url from public.product_images pi where pi.product_id = f.id order by pi.is_primary desc, pi.sort_order limit 1) as image_url,
    f.brand_name, f.category_name, f.category_slug, f.stock_total as stock,
    count(*) over () as total_count
  from filtered f
  order by
    case when p_sort = 'name' then f.name end asc,
    case when p_sort = 'price-asc' then f.wholesale_price end asc,
    case when p_sort = 'price-desc' then f.wholesale_price end desc,
    f.is_featured desc, f.created_at desc
  limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0);
$$;

revoke all on function public.get_catalogue_page(text, text, text, boolean, text, int, int) from public;
grant execute on function public.get_catalogue_page(text, text, text, boolean, text, int, int) to anon, authenticated;
