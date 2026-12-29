-- Maharani Mart — Phase 2 Storage Buckets & Policies
-- Private KYC bucket is NEVER public. Use signed URLs on the server.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('category-images', 'category-images', true, 3145728, array['image/jpeg','image/png','image/webp']),
  ('banners', 'banners', true, 5242880, array['image/jpeg','image/png','image/webp']),
  ('kyc-documents', 'kyc-documents', false, 10485760, array['image/jpeg','image/png','image/webp','application/pdf'])
on conflict (id) do nothing;

-- Public read for catalogue & banner media
create policy "public_read_media" on storage.objects
  for select using (bucket_id in ('product-images', 'category-images', 'banners'));

-- Authorized admin writes for media
create policy "admin_write_media" on storage.objects
  for all using (
    bucket_id in ('product-images', 'category-images', 'banners')
    and (public.has_permission('products:edit') or public.has_permission('content:manage'))
  );

-- KYC documents: owner of folder (<user_id>/...) or kyc:view permission ONLY
create policy "kyc_owner_upload" on storage.objects
  for insert with check (
    bucket_id = 'kyc-documents'
    and auth.uid() is not null
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "kyc_owner_or_admin_read" on storage.objects
  for select using (
    bucket_id = 'kyc-documents'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or public.has_permission('kyc:view')
    )
  );
