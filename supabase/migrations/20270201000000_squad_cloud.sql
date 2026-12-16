begin;

create table public.saved_squads (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    name text not null check (char_length(btrim(name)) between 1 and 100),
    squad jsonb not null check (jsonb_typeof(squad) = 'object' and octet_length(squad::text) <= 262144),
    share_token uuid unique,
    updated_at timestamptz not null default now()
);

create index saved_squads_owner_updated_idx
    on public.saved_squads (owner_id, updated_at desc);

alter table public.saved_squads enable row level security;

create policy owners_manage_squads on public.saved_squads
    for all to authenticated
    using (owner_id = (select auth.uid()))
    with check (owner_id = (select auth.uid()));

revoke all on public.saved_squads from public, anon, authenticated;
grant select, delete on public.saved_squads to authenticated;
grant insert (name, squad) on public.saved_squads to authenticated;
grant update (name, squad) on public.saved_squads to authenticated;

create function public.touch_saved_squad()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at := now();
    return new;
end;
$$;

revoke execute on function public.touch_saved_squad() from public, anon, authenticated;
create trigger touch_saved_squad before update on public.saved_squads
    for each row execute function public.touch_saved_squad();

create function public.enable_squad_share(squad_id uuid)
returns uuid
language sql
security definer
set search_path = ''
as $$
    update public.saved_squads
    set share_token = coalesce(share_token, gen_random_uuid())
    where id = squad_id and owner_id = (select auth.uid())
    returning share_token;
$$;

revoke execute on function public.enable_squad_share(uuid) from public, anon;
grant execute on function public.enable_squad_share(uuid) to authenticated;

create function public.disable_squad_share(squad_id uuid)
returns table (id uuid, name text, squad jsonb, share_token uuid, updated_at timestamptz)
language sql
security definer
set search_path = ''
as $$
    update public.saved_squads as saved
    set share_token = null
    where saved.id = squad_id and saved.owner_id = (select auth.uid())
    returning saved.id, saved.name, saved.squad, saved.share_token, saved.updated_at;
$$;

revoke execute on function public.disable_squad_share(uuid) from public, anon;
grant execute on function public.disable_squad_share(uuid) to authenticated;

-- Sharing exposes only the named squad payload through a random token lookup.
create function public.get_shared_squad(token uuid)
returns table (name text, squad jsonb, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
    select saved.name, saved.squad, saved.updated_at
    from public.saved_squads as saved
    where saved.share_token = token;
$$;

revoke execute on function public.get_shared_squad(uuid) from public;
grant execute on function public.get_shared_squad(uuid) to anon, authenticated;

commit;
