begin;

alter table public.saved_squads add column discoverable boolean not null default false;
create index saved_squads_discover_idx on public.saved_squads (updated_at desc, id desc)
    where discoverable and share_token is not null;

create schema if not exists squad_private;
revoke all on schema squad_private from public, anon, authenticated;

create function squad_private.account()
returns text language sql stable set search_path = '' as $$
    select case
        when public.squad_clerk_owner() is not null then 'clerk:' || public.squad_clerk_owner()
        when auth.jwt()->>'iss' = 'https://bncdjsiiaflhtojobyhi.supabase.co/auth/v1'
            then 'supabase:' || auth.uid()::text
    end;
$$;

create table squad_private.mcp_tokens (
    id uuid primary key default gen_random_uuid(),
    digest bytea not null unique,
    account text not null,
    scope text not null check (scope in ('read', 'write')),
    expires_at timestamptz not null default now() + interval '30 days'
);
alter table squad_private.mcp_tokens enable row level security;
create index on squad_private.mcp_tokens (account);

create function public.discover_squads(search text default '', page integer default 0)
returns table (name text, team text, share_token uuid, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
    select s.name, s.squad->>'code', s.share_token, s.updated_at
    from public.saved_squads s
    where s.discoverable and s.share_token is not null
        and position(lower(left(coalesce(search,''),100)) in lower(s.name || ' ' || coalesce(s.squad->>'code',''))) > 0
    order by s.updated_at desc, s.id desc
    limit 25 offset least(greatest(coalesce(page,0),0),1000) * 25;
$$;

create function public.set_squad_discoverable(squad_id uuid, listed boolean)
returns boolean language sql security definer set search_path = '' as $$
    update public.saved_squads s
    set discoverable = listed,
        share_token = case when listed then coalesce(s.share_token, gen_random_uuid()) else s.share_token end
    where s.id = squad_id and (select squad_private.account()) =
        coalesce('clerk:' || s.clerk_owner_id, 'supabase:' || s.owner_id::text)
    returning s.discoverable;
$$;

create function squad_private.unlist_revoked()
returns trigger language plpgsql set search_path = '' as $$
begin
    if new.share_token is null then new.discoverable := false; end if;
    return new;
end
$$;
create trigger unlist_revoked before update of share_token on public.saved_squads
for each row execute function squad_private.unlist_revoked();

create function public.create_squad_mcp_token(access_scope text)
returns table (id uuid, token text, expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare
    identity text := squad_private.account();
    raw text := 'squad_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
    if identity is null then raise insufficient_privilege; end if;
    perform pg_advisory_xact_lock(hashtextextended(identity, 0));
    delete from squad_private.mcp_tokens t where t.account = identity and t.expires_at <= now();
    if (select count(*) from squad_private.mcp_tokens t where t.account = identity) >= 10 then
        raise exception 'Revoke an existing MCP token before creating a new one';
    end if;
    return query insert into squad_private.mcp_tokens as t (digest, account, scope)
    values (sha256(convert_to(raw,'UTF8')), identity, access_scope)
    returning t.id, raw, t.expires_at;
end
$$;

create function public.list_squad_mcp_tokens()
returns table (id uuid, scope text, expires_at timestamptz)
language sql stable security definer set search_path = '' as $$
    select t.id, t.scope, t.expires_at from squad_private.mcp_tokens t
    where t.account = (select squad_private.account()) and t.expires_at > now()
    order by t.expires_at desc;
$$;

create function public.revoke_squad_mcp_token(token_id uuid)
returns void language sql security definer set search_path = '' as $$
    delete from squad_private.mcp_tokens t
    where t.id = token_id and t.account = (select squad_private.account());
$$;

create function public.squad_mcp_account(access_token text, operation text, args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
    identity text;
    permission text;
    squad_id uuid;
    result jsonb;
    payload jsonb := args->'squad';
    squad_name text := trim(args->>'name');
begin
    if access_token is null or access_token !~ '^squad_[0-9a-f]{64}$' then raise insufficient_privilege; end if;
    select t.account, t.scope into identity, permission
        from squad_private.mcp_tokens t
        where t.digest = sha256(convert_to(access_token,'UTF8')) and t.expires_at > now();
    if identity is null then raise insufficient_privilege; end if;
    if operation = 'scope' then return to_jsonb(permission); end if;
    if operation = 'list' then
        select coalesce(jsonb_agg(to_jsonb(s)), '[]'::jsonb) into result
        from (select id,name,squad,share_token,discoverable,updated_at
              from public.saved_squads
              where identity = coalesce('clerk:' || clerk_owner_id, 'supabase:' || owner_id::text)
              order by updated_at desc, id desc limit 25
              offset least(greatest(coalesce((args->>'page')::integer,0),0),1000) * 25) s;
        return result;
    end if;
    if operation = 'get' then
        select jsonb_build_object('id',s.id,'name',s.name,'squad',s.squad,'share_token',s.share_token,
                                  'discoverable',s.discoverable,'updated_at',s.updated_at)
        into result from public.saved_squads s
        where s.id = (args->>'id')::uuid and identity =
            coalesce('clerk:' || s.clerk_owner_id, 'supabase:' || s.owner_id::text);
        return result;
    end if;
    if permission <> 'write' then raise insufficient_privilege; end if;
    squad_id := (args->>'id')::uuid;
    if operation = 'save' then
        if squad_name is null or char_length(squad_name) not between 1 and 100 or jsonb_typeof(payload) is distinct from 'object' then
            raise exception 'A squad name and squad object are required';
        end if;
        if squad_id is null then
            insert into public.saved_squads as s(name,squad,owner_id,clerk_owner_id)
            values(squad_name,payload,
                   case when identity like 'supabase:%' then substr(identity,10)::uuid end,
                   case when identity like 'clerk:%' then substr(identity,7) end)
            returning jsonb_build_object('id',s.id,'name',s.name) into result;
        else
            update public.saved_squads s set name = squad_name, squad = payload
            where s.id = squad_id and identity = coalesce('clerk:' || s.clerk_owner_id,'supabase:' || s.owner_id::text)
            returning jsonb_build_object('id',s.id,'name',s.name) into result;
        end if;
    elsif operation = 'delete' then
        delete from public.saved_squads s
        where s.id = squad_id and identity = coalesce('clerk:' || s.clerk_owner_id,'supabase:' || s.owner_id::text)
        returning jsonb_build_object('id',s.id,'deleted',true) into result;
    elsif operation in ('share','unshare','publish','unlist') then
        update public.saved_squads s
        set share_token = case when operation = 'unshare' then null
                               when operation in ('share','publish') then coalesce(s.share_token,gen_random_uuid())
                               else s.share_token end,
            discoverable = case when operation = 'publish' then true
                                when operation in ('unlist','unshare') then false
                                else s.discoverable end
        where s.id = squad_id and identity = coalesce('clerk:' || s.clerk_owner_id,'supabase:' || s.owner_id::text)
        returning jsonb_build_object('id',s.id,'share_token',s.share_token,'discoverable',s.discoverable) into result;
    else
        raise exception 'Unknown squad operation';
    end if;
    return result;
end
$$;

revoke execute on function public.discover_squads(text, integer), public.set_squad_discoverable(uuid, boolean),
    public.create_squad_mcp_token(text), public.list_squad_mcp_tokens(), public.revoke_squad_mcp_token(uuid),
    public.squad_mcp_account(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.discover_squads(text, integer), public.squad_mcp_account(text, text, jsonb) to anon, authenticated;
grant execute on function public.set_squad_discoverable(uuid, boolean), public.create_squad_mcp_token(text),
    public.list_squad_mcp_tokens(), public.revoke_squad_mcp_token(uuid) to authenticated;

commit;
