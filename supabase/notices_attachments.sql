alter table public.notices
  add column if not exists attachment_path text,
  add column if not exists attachment_name text,
  add column if not exists attachment_type text;

alter table public.notices
  drop constraint if exists notices_message_check;

alter table public.notices
  add constraint notices_message_check
  check (char_length(message) <= 500);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'notices',
  'notices',
  true,
  10485760,
  array['application/pdf', 'text/plain', 'image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view notice attachments" on storage.objects;
create policy "Anyone can view notice attachments"
on storage.objects for select
using (bucket_id = 'notices');

drop policy if exists "Admins can upload notice attachments" on storage.objects;
create policy "Admins can upload notice attachments"
on storage.objects for insert
with check (
  bucket_id = 'notices'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can delete notice attachments" on storage.objects;
create policy "Admins can delete notice attachments"
on storage.objects for delete
using (
  bucket_id = 'notices'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);
