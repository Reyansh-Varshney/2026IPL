begin;

create function public.squad_clerk_owner()
returns text
language sql stable
set search_path = ''
as $$
    select case
        when auth.jwt()->>'iss' = 'https://upright-elk-3337.clerk.accounts.dev'
            and left(auth.jwt()->>'sub', 5) = 'user_'
        then auth.jwt()->>'sub'
    end;
$$;

revoke execute on function public.squad_clerk_owner() from public, anon;
grant execute on function public.squad_clerk_owner() to authenticated;

alter table public.saved_squads
    alter column owner_id drop not null,
    alter column owner_id set default
        case when auth.jwt()->>'iss' = 'https://upright-elk-3337.clerk.accounts.dev' then null::uuid else auth.uid() end,
    add column clerk_owner_id text default public.squad_clerk_owner(),
    add constraint saved_squads_single_owner check (num_nonnulls(owner_id, clerk_owner_id) = 1);

create index saved_squads_clerk_owner_updated_idx
    on public.saved_squads (clerk_owner_id, updated_at desc);

alter policy owners_manage_squads on public.saved_squads
    using (case when (select auth.jwt()->>'iss') = 'https://upright-elk-3337.clerk.accounts.dev'
        then clerk_owner_id = (select public.squad_clerk_owner())
        else owner_id = (select auth.uid())
    end)
    with check (case when (select auth.jwt()->>'iss') = 'https://upright-elk-3337.clerk.accounts.dev'
        then clerk_owner_id = (select public.squad_clerk_owner())
        else owner_id = (select auth.uid())
    end);

create or replace function public.enable_squad_share(squad_id uuid)
returns uuid
language sql
security definer
set search_path = ''
as $$
    update public.saved_squads
    set share_token = coalesce(share_token, gen_random_uuid())
    where id = squad_id and (case when (select auth.jwt()->>'iss') = 'https://upright-elk-3337.clerk.accounts.dev'
        then clerk_owner_id = (select public.squad_clerk_owner())
        else owner_id = (select auth.uid())
    end)
    returning share_token;
$$;

revoke execute on function public.enable_squad_share(uuid) from public, anon;
grant execute on function public.enable_squad_share(uuid) to authenticated;

create or replace function public.disable_squad_share(squad_id uuid)
returns table (id uuid, name text, squad jsonb, share_token uuid, updated_at timestamptz)
language sql
security definer
set search_path = ''
as $$
    update public.saved_squads as saved
    set share_token = null
    where saved.id = squad_id and (case when (select auth.jwt()->>'iss') = 'https://upright-elk-3337.clerk.accounts.dev'
        then saved.clerk_owner_id = (select public.squad_clerk_owner())
        else saved.owner_id = (select auth.uid())
    end)
    returning saved.id, saved.name, saved.squad, saved.share_token, saved.updated_at;
$$;

revoke execute on function public.disable_squad_share(uuid) from public, anon;
grant execute on function public.disable_squad_share(uuid) to authenticated;


commit;
