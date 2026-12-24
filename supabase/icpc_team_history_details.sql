alter table public.icpc_team_history
  add column if not exists contest_date date,
  add column if not exists team_member_batches text[],
  add column if not exists venue text,
  add column if not exists contest_url text,
  add column if not exists description text,
  add column if not exists team_member_profile_urls text[];

update public.icpc_team_history
set contest_date = created_at::date
where contest_date is null;

update public.icpc_team_history
set team_member_batches = array_fill(''::text, array[cardinality(team_members)])
where team_member_batches is null
   or cardinality(team_member_batches) <> cardinality(team_members);

update public.icpc_team_history
set team_member_profile_urls = array_fill(''::text, array[cardinality(team_members)])
where team_member_profile_urls is null
   or cardinality(team_member_profile_urls) <> cardinality(team_members);

update public.icpc_team_history
set venue = coalesce(venue, ''),
    contest_url = coalesce(contest_url, ''),
    description = coalesce(description, '');

alter table public.icpc_team_history
  alter column contest_date set not null,
  alter column team_member_batches set default '{}'::text[],
  alter column team_member_batches set not null,
  alter column venue set default '',
  alter column venue set not null,
  alter column contest_url set default '',
  alter column contest_url set not null,
  alter column description set default '',
  alter column description set not null,
  alter column team_member_profile_urls set default '{}'::text[],
  alter column team_member_profile_urls set not null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'icpc_team_history_member_batches_match'
      and conrelid = 'public.icpc_team_history'::regclass
  ) then
    alter table public.icpc_team_history
      add constraint icpc_team_history_member_batches_match
      check (cardinality(team_member_batches) = cardinality(team_members));
  end if;
end;
$$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'icpc_team_history_member_profile_urls_match'
      and conrelid = 'public.icpc_team_history'::regclass
  ) then
    alter table public.icpc_team_history
      add constraint icpc_team_history_member_profile_urls_match
      check (cardinality(team_member_profile_urls) = cardinality(team_members));
  end if;
end;
$$;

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
