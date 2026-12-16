begin;

drop function if exists public.squad_mcp_account(text, text, jsonb);
drop function if exists public.create_squad_mcp_token(text);
drop function if exists public.list_squad_mcp_tokens();
drop function if exists public.revoke_squad_mcp_token(uuid);
drop table if exists squad_private.mcp_tokens;

create function public.get_discoverable_squad(token uuid)
returns table (name text, squad jsonb, updated_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
    select s.name, s.squad, s.updated_at
    from public.saved_squads s
    where s.share_token = token and s.discoverable;
$$;

revoke all on function public.get_discoverable_squad(uuid) from public;
grant execute on function public.get_discoverable_squad(uuid) to anon, authenticated;

commit;
