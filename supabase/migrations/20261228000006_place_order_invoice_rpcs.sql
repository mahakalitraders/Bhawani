-- Maharani Mart — Completion migration part 3 of 3 (canonical; applied live as 20261228000006)
-- ─── COD / Credit order placement (transaction-safe, server pricing) ──────────
create or replace function public.place_order(p_items jsonb, p_idempotency_key text, p_notes text default null, p_payment_mode text default 'COD', p_shipping jsonb default '{}'::jsonb, p_warehouse_id uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_retailer uuid := public.current_retailer_id();
  v_order uuid; v_item jsonb; v_pid uuid; v_qty int; v_prod record; v_price numeric; v_tax numeric; v_line numeric;
  v_subtotal numeric := 0; v_tax_total numeric := 0; v_grand numeric; v_wh uuid; v_inv record; v_user uuid := auth.uid();
  v_credit record;
begin
  if v_retailer is null or not public.is_approved_retailer() then raise exception 'Approved retailer account required'; end if;
  if p_idempotency_key is not null and length(trim(p_idempotency_key))>0 then
    select id into v_order from public.orders where idempotency_key = p_idempotency_key and retailer_id = v_retailer;
    if v_order is not null then return v_order; end if;
  end if;
  if p_items is null or jsonb_array_length(p_items)=0 then raise exception 'Cart is empty'; end if;
  if coalesce(p_payment_mode,'COD') not in ('COD','CREDIT') then raise exception 'Invalid payment mode'; end if;

  -- validate + price first (no writes on failure)
  create temp table _order_lines (product_id uuid primary key, quantity int, unit_price numeric, gst_rate numeric, tax_amount numeric, line_total numeric, warehouse_id uuid) on commit drop;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_pid := (v_item->>'product_id')::uuid; v_qty := coalesce((v_item->>'quantity')::int,0);
    if v_qty < 1 then raise exception 'Invalid quantity'; end if;
    select * into v_prod from public.products where id=v_pid and status='published' for update;
    if not found then raise exception 'Product not available: %', v_pid; end if;
    if v_qty < v_prod.moq then raise exception 'Quantity below MOQ for %', v_prod.name; end if;
    if v_prod.max_order_qty is not null and v_qty > v_prod.max_order_qty then raise exception 'Quantity above maximum for %', v_prod.name; end if;
    select unit_price into v_price from public.retailer_prices where retailer_id=v_retailer and product_id=v_pid and (valid_from is null or valid_from<=now()) and (valid_to is null or valid_to>=now()) limit 1;
    if v_price is null then
      select unit_price into v_price from public.product_prices where product_id=v_pid and min_qty<=v_qty and (max_qty is null or max_qty>=v_qty) order by min_qty desc limit 1;
    end if;
    if v_price is null then v_price := v_prod.wholesale_price; end if;
    v_tax := round(v_price * v_qty * v_prod.gst_rate / 100.0, 2);
    v_line := v_price * v_qty + v_tax;
    select * into v_inv from public.inventory where product_id=v_pid and (p_warehouse_id is null or warehouse_id=p_warehouse_id) and quantity_available>=v_qty order by quantity_available desc limit 1 for update;
    if not found then raise exception 'Insufficient stock for %', v_prod.name; end if;
    v_wh := v_inv.warehouse_id;
    insert into _order_lines values (v_pid, v_qty, v_price, v_prod.gst_rate, v_tax, v_line, v_wh);
    v_subtotal := v_subtotal + v_price*v_qty; v_tax_total := v_tax_total + v_tax;
  end loop;
  v_grand := v_subtotal + v_tax_total;

  if p_payment_mode='CREDIT' then
    select * into v_credit from public.credit_accounts where retailer_id=v_retailer for update;
    if not found or not v_credit.is_enabled then raise exception 'Credit is not enabled for this retailer'; end if;
    if v_credit.credit_used + v_grand > v_credit.credit_limit then raise exception 'Credit limit exceeded'; end if;
  end if;

  -- reachable only if all lines valid; lock inventory again in temp order
  for v_item in select * from _order_lines loop
    update public.inventory set quantity_available = quantity_available - v_item.quantity, quantity_reserved = quantity_reserved + v_item.quantity, updated_at=now()
    where warehouse_id=v_item.warehouse_id and product_id=v_item.product_id and quantity_available>=v_item.quantity;
    if not found then raise exception 'Insufficient stock'; end if;
    insert into public.stock_movements (warehouse_id, product_id, movement_type, quantity, reference_type, reason, created_by)
    values (v_item.warehouse_id, v_item.product_id, 'reserve', -v_item.quantity, 'order_reservation', 'Order reservation', v_user);
  end loop;

  insert into public.orders (order_number, retailer_id, status, payment_mode, shipping_address, subtotal, tax_total, delivery_charge, grand_total, idempotency_key, notes)
  values ('', v_retailer, 'pending', p_payment_mode, coalesce(p_shipping,'{}'::jsonb), v_subtotal, v_tax_total, 0, v_grand, nullif(trim(coalesce(p_idempotency_key,'')),'') , p_notes)
  returning id into v_order;
  update public.orders set order_number = 'MM' || to_char(now(),'YYMMDD') || '-' || substr(replace(v_order::text,'-',''),1,8) where id=v_order;

  for v_item in select ol.*, p.name as pname, p.sku, p.hsn_code from _order_lines ol join public.products p on p.id=ol.product_id loop
    insert into public.order_items (order_id, product_id, product_name, sku, hsn_code, quantity, unit_price, gst_rate, tax_amount, line_total)
    values (v_order, v_item.product_id, v_item.pname, v_item.sku, v_item.hsn_code, v_item.quantity, v_item.unit_price, v_item.gst_rate, v_item.tax_amount, v_item.line_total);
  end loop;
  insert into public.order_status_history (order_id, from_status, to_status, changed_by, notes) values (v_order, null, 'pending', v_user, 'Order placed (COD/Credit, server-priced)');
  insert into public.notifications (user_id, title, body, type) values (v_user, 'Order placed', 'Your order '|| (select order_number from public.orders where id=v_order) ||' has been placed. Payment: '||p_payment_mode||'.', 'order');
  if p_payment_mode='CREDIT' then
    update public.credit_accounts set credit_used = credit_used + v_grand, updated_at=now() where retailer_id=v_retailer;
    insert into public.ledger_entries (retailer_id, entry_type, amount, reference_type, reference_id, description, created_by)
    values (v_retailer, 'invoice_debit', v_grand, 'order', v_order, 'Credit order', v_user);
  end if;
  return v_order;
end; $$;
revoke all on function public.place_order(jsonb,text,text,text,jsonb,uuid) from public;
grant execute on function public.place_order(jsonb,text,text,text,jsonb,uuid) to authenticated;

-- ─── Invoice generation (FY sequential, GST split) ────────────────────────────
create or replace function public.generate_invoice(p_order_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_order record; v_fy text; v_seq int; v_inv uuid; v_company jsonb := '{}'::jsonb; v_is_intra bool;
  v_taxable numeric:=0; v_tax numeric:=0; v_line record;
begin
  if not (public.is_owner() or public.has_permission('finance:manage')) then raise exception 'Finance permission required'; end if;
  select * into v_order from public.orders where id=p_order_id;
  if not found then raise exception 'Order not found'; end if;
  if exists (select 1 from public.invoices where order_id=p_order_id and status='issued') then raise exception 'Invoice already issued for this order'; end if;
  select value into v_company from public.business_settings where key='company';
  v_fy := case when extract(month from current_date) >= 4 then to_char(current_date,'YYYY')||'-'||to_char(current_date+interval '1 year','YY') else to_char(current_date-interval '1 year','YYYY')||'-'||to_char(current_date,'YY') end;
  perform pg_advisory_xact_lock(hashtext('invoice:'||v_fy));
  select count(*)+1 into v_seq from public.invoices where financial_year=v_fy;
  v_is_intra := coalesce(v_order.shipping_address->>'state','') in ('Bihar','BR','BIHAR');
  for v_line in select * from public.order_items where order_id=p_order_id loop
    v_taxable := v_taxable + v_line.unit_price*v_line.quantity; v_tax := v_tax + v_line.tax_amount;
  end loop;
  insert into public.invoices (invoice_number, order_id, retailer_id, invoice_date, financial_year, billing_snapshot, taxable_value, cgst, sgst, igst, grand_total, status)
  values ('MMI/'||v_fy||'/'||lpad(v_seq::text,5,'0'), p_order_id, v_order.retailer_id, current_date, v_fy,
    jsonb_build_object('company', coalesce(v_company,'{}'::jsonb), 'shipping', v_order.shipping_address, 'payment_mode', v_order.payment_mode),
    v_taxable, case when v_is_intra then round(v_tax/2,2) else 0 end, case when v_is_intra then v_tax-round(v_tax/2,2) else 0 end,
    case when v_is_intra then 0 else v_tax end, v_order.grand_total, 'issued') returning id into v_inv;
  for v_line in select * from public.order_items where order_id=p_order_id loop
    insert into public.invoice_items (invoice_id, product_name, sku, hsn_code, quantity, unit_price, gst_rate, taxable_value, tax_amount, line_total)
    values (v_inv, v_line.product_name, v_line.sku, v_line.hsn_code, v_line.quantity, v_line.unit_price, v_line.gst_rate, v_line.unit_price*v_line.quantity, v_line.tax_amount, v_line.line_total);
  end loop;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata) values (auth.uid(),'invoice.generated','invoices',v_inv, jsonb_build_object('order_id',p_order_id,'financial_year',v_fy));
  return v_inv;
end; $$;
revoke all on function public.generate_invoice(uuid) from public;
grant execute on function public.generate_invoice(uuid) to authenticated;
