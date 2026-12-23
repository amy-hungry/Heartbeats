-- Heartbeats 整合版新增；B 原分支並未提供 SQL。
-- 請在專用測試專案執行。無 DROP/TRUNCATE、不修改其他資料表。
begin;
create or replace function public.hb_valid_profile(p_code text, p_counts jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(
    p_code ~ '^[FG][TI][CB][RP]$'
    and jsonb_typeof(p_counts) = 'object'
    and (select count(*) = 8 from jsonb_object_keys(p_counts))
    and (select bool_and(jsonb_typeof(p_counts->k)='number' and (p_counts->>k) ~ '^[0-5]$') from unnest(array['F','G','T','I','C','B','R','P']) k)
    and (p_counts->>'F')::int+(p_counts->>'G')::int=5
    and (p_counts->>'T')::int+(p_counts->>'I')::int=5
    and (p_counts->>'C')::int+(p_counts->>'B')::int=5
    and (p_counts->>'R')::int+(p_counts->>'P')::int=5
    and p_code = (case when (p_counts->>'F')::int>2 then 'F' else 'G' end ||
                  case when (p_counts->>'T')::int>2 then 'T' else 'I' end ||
                  case when (p_counts->>'C')::int>2 then 'C' else 'B' end ||
                  case when (p_counts->>'R')::int>2 then 'R' else 'P' end), false)
$$;
create table if not exists public.hb_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(trim(nickname)) between 1 and 24),
  self_code text not null,
  counts jsonb not null,
  discoverable boolean not null default false,
  constraint hb_profile_valid check (public.hb_valid_profile(self_code,counts))
);
alter table public.hb_profiles enable row level security;
revoke all on public.hb_profiles from anon, authenticated;
grant select, insert, update, delete on public.hb_profiles to authenticated;
-- Idempotent policy definitions limited to this new table.
drop policy if exists hb_read_opt_in on public.hb_profiles;
create policy hb_read_opt_in on public.hb_profiles for select to authenticated
using (auth.uid() = user_id or discoverable);
drop policy if exists hb_insert_own on public.hb_profiles;
create policy hb_insert_own on public.hb_profiles for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists hb_update_own on public.hb_profiles;
create policy hb_update_own on public.hb_profiles for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists hb_delete_own on public.hb_profiles;
create policy hb_delete_own on public.hb_profiles for delete to authenticated using (auth.uid() = user_id);
commit;
