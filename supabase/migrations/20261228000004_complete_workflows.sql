-- Maharani Mart — Completion migration part 1 of 3 (canonical; applied live as 20261228000004)
-- Permissions/roles seed + workflow policies. See 0005/0006 for RPCs.

insert into public.permissions (key, module, description) values
  ('staff:view','Staff','View staff and departments'),
  ('staff:manage','Staff','Manage staff, departments and roles'),
  ('retailers:view','Retailers','View retailers'),
  ('retailers:approve','Retailers','Approve, reject, suspend retailers'),
  ('kyc:view','KYC','View KYC documents'),
  ('products:view','Catalogue','View catalogue drafts'),
  ('products:edit','Catalogue','Create/edit catalogue and pricing'),
  ('inventory:view','Inventory','View inventory'),
  ('inventory:adjust','Inventory','Adjust stock and batches'),
  ('orders:view','Orders','View orders'),
  ('orders:update','Orders','Update order status'),
  ('finance:view','Finance','View finance, credit and invoices'),
  ('finance:manage','Finance','Manage credit, ledger, collections, invoices'),
  ('content:manage','Content','Manage banners and promotions'),
  ('settings:manage','Settings','Manage business settings'),
  ('audit:view','Audit','View audit logs'),
  ('reports:view','Reports','View reports and GST reports')
on conflict (key) do nothing;

insert into public.roles (name, description, is_system) values
  ('Admin','Broad operational access (not owner)', true),
  ('Sales','Retailers, orders and product requests', true),
  ('Warehouse','Inventory and warehouse operations', true),
  ('Finance','Invoices, credit, ledger and collections', true),
  ('Support','Support operations', true)
on conflict (name) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r
join public.permissions p on (
  (r.name='Admin')
  or (r.name='Sales' and p.key in ('retailers:view','orders:view','orders:update','products:view'))
  or (r.name='Warehouse' and p.key in ('inventory:view','inventory:adjust','products:view','orders:view'))
  or (r.name='Finance' and p.key in ('finance:view','finance:manage','inventory:view','orders:view','reports:view'))
  or (r.name='Support' and p.key in ('retailers:view','orders:view','products:view'))
)
on conflict do nothing;
