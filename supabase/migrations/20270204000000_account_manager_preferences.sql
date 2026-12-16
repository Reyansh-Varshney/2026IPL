begin;

create table public.squad_profiles (
    account_id text primary key,
    manager_name text not null default '' check (char_length(manager_name) <= 60)
);

alter table public.squad_profiles enable row level security;
revoke all on public.squad_profiles from public, anon, authenticated;
grant select, insert, update on public.squad_profiles to authenticated;

create or replace function public.squad_profile_account()
returns text
language sql
stable
set search_path = ''
as $$
    select case
        when public.squad_clerk_owner() is not null
            then 'clerk:' || public.squad_clerk_owner()
        when auth.jwt()->>'iss' = 'https://bncdjsiiaflhtojobyhi.supabase.co/auth/v1'
            and auth.uid() is not null
            then 'supabase:' || auth.uid()::text
    end;
$$;

revoke all on function public.squad_profile_account() from public, anon;
grant execute on function public.squad_profile_account() to authenticated;

create policy account_owns_squad_profile on public.squad_profiles
    for all to authenticated
    using (account_id = (select public.squad_profile_account()))
    with check (account_id = (select public.squad_profile_account()));

commit;
