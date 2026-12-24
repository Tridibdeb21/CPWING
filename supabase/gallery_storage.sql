create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) > 0),
  storage_path text not null unique,
  show_on_home boolean not null default false,
  show_in_gallery boolean not null default true,
  display_order integer not null default 0,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint gallery_image_has_placement check (show_on_home or show_in_gallery)
);

alter table public.gallery_images enable row level security;

drop policy if exists "Public can view gallery images" on public.gallery_images;
create policy "Public can view gallery images"
on public.gallery_images for select
using (true);

drop policy if exists "Admins can add gallery images" on public.gallery_images;
create policy "Admins can add gallery images"
on public.gallery_images for insert to authenticated
with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can update gallery images" on public.gallery_images;
create policy "Admins can update gallery images"
on public.gallery_images for update to authenticated
using (exists (select 1 from public.admin_users where user_id = auth.uid()))
with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete gallery images" on public.gallery_images;
create policy "Admins can delete gallery images"
on public.gallery_images for delete to authenticated
using (exists (select 1 from public.admin_users where user_id = auth.uid()));

create index if not exists gallery_images_home_order_idx
on public.gallery_images (display_order, created_at)
where show_on_home;

create index if not exists gallery_images_gallery_order_idx
on public.gallery_images (display_order, created_at)
where show_in_gallery;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-gallery',
  'site-gallery',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view site gallery files" on storage.objects;
create policy "Public can view site gallery files"
on storage.objects for select
using (bucket_id = 'site-gallery');

drop policy if exists "Admins can upload site gallery files" on storage.objects;
create policy "Admins can upload site gallery files"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'site-gallery'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can update site gallery files" on storage.objects;
create policy "Admins can update site gallery files"
on storage.objects for update to authenticated
using (
  bucket_id = 'site-gallery'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
)
with check (
  bucket_id = 'site-gallery'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can delete site gallery files" on storage.objects;
create policy "Admins can delete site gallery files"
on storage.objects for delete to authenticated
using (
  bucket_id = 'site-gallery'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);
