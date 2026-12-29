-- Maharani Mart — Owner bootstrap hardening (additive; replaces insecure claim)
-- SECURITY FIX: the original claim_first_owner() allowed ANY authenticated
-- user to become owner while no owner existed. This version additionally
-- requires a one-time bootstrap token whose SHA-256 hash the owner stores
-- (via the Supabase SQL Editor, never in code/chat) in business_settings:
--   insert into public.business_settings(key,value)
--   values('owner_bootstrap_token_hash',
--     jsonb_build_object('sha256', encode(digest('<TOKEN>','sha256'),'hex')))
--   on conflict(key) do update set value=excluded.value;
-- The function takes an advisory lock so concurrent claims cannot both win,
-- re-checks "no owner exists" under that lock, verifies the token hash in
-- constant-time-ish comparison, and writes an audit row. After a successful
-- claim (or if a hash is absent) it can never be used again.

drop function if exists public.claim_first_owner();

create or replace function public.claim_first_owner(p_token text)
returns boolean language plpgsql security definer set search_path = public as $$
declare
  v_email text := (select email from auth.users where id = auth.uid());
  v_hash text := (select value->>'sha256' from public.business_settings where key = 'owner_bootstrap_token_hash');
begin
  if auth.uid() is null then raise exception 'Not authenticated'; end if;
  if p_token is null or length(trim(p_token)) < 16 then raise exception 'Invalid bootstrap token'; end if;
  if v_hash is null or length(v_hash) < 32 then raise exception 'Owner bootstrap is not configured'; end if;
  perform pg_advisory_xact_lock(hashtext('maharani:first-owner'));
  if exists (select 1 from public.profiles where is_owner = true) then
    raise exception 'Owner already exists';
  end if;
  if encode(digest(p_token, 'sha256'), 'hex') <> v_hash then
    raise exception 'Invalid bootstrap token';
  end if;
  update public.profiles set is_owner = true where id = auth.uid() and email = v_email;
  if not found then raise exception 'Profile not found'; end if;
  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (auth.uid(), 'owner.bootstrap', 'profiles', auth.uid(),
          jsonb_build_object('email', v_email, 'method', 'token_gate'));
  return true;
end; $$;
revoke all on function public.claim_first_owner(text) from public;
grant execute on function public.claim_first_owner(text) to authenticated;
