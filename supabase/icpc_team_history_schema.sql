create table if not exists public.icpc_team_history (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users(id) on delete cascade,
  contest_type text not null check (contest_type in ('ICPC', 'IUPC')),
  contest_name text not null check (char_length(contest_name) between 1 and 160),
  contest_date date not null,
  venue text not null default '',
  contest_url text not null default '',
  description text not null default '',
  team_rank text not null check (char_length(team_rank) between 1 and 80),
  team_members text[] not null check (cardinality(team_members) > 0),
  team_member_batches text[] not null
    constraint icpc_team_history_member_batches_match check (cardinality(team_member_batches) = cardinality(team_members)),
  team_member_profile_urls text[] not null default '{}'
    constraint icpc_team_history_member_profile_urls_match check (cardinality(team_member_profile_urls) = cardinality(team_members)),
  photo_path text not null,
  photo_name text not null,
  created_at timestamptz not null default now()
);

alter table public.icpc_team_history enable row level security;

drop policy if exists "Anyone can view team history" on public.icpc_team_history;
create policy "Anyone can view team history"
on public.icpc_team_history for select
using (true);

drop policy if exists "Admins can manage team history" on public.icpc_team_history;
drop policy if exists "Admins can insert team history" on public.icpc_team_history;
create policy "Admins can insert team history"
on public.icpc_team_history for insert
with check (
  exists (select 1 from public.admin_users where user_id = auth.uid())
  and created_by = auth.uid()
);

drop policy if exists "Admins can update team history" on public.icpc_team_history;
create policy "Admins can update team history"
on public.icpc_team_history for update
using (exists (select 1 from public.admin_users where user_id = auth.uid()))
with check (exists (select 1 from public.admin_users where user_id = auth.uid()));

drop policy if exists "Admins can delete team history" on public.icpc_team_history;
create policy "Admins can delete team history"
on public.icpc_team_history for delete
using (exists (select 1 from public.admin_users where user_id = auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'team-history',
  'team-history',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Anyone can view team history photos" on storage.objects;
create policy "Anyone can view team history photos"
on storage.objects for select
using (bucket_id = 'team-history');

drop policy if exists "Admins can upload team history photos" on storage.objects;
create policy "Admins can upload team history photos"
on storage.objects for insert
with check (
  bucket_id = 'team-history'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);

drop policy if exists "Admins can delete team history photos" on storage.objects;
create policy "Admins can delete team history photos"
on storage.objects for delete
using (
  bucket_id = 'team-history'
  and exists (select 1 from public.admin_users where user_id = auth.uid())
);
