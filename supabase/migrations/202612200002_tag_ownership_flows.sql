-- Private claim credentials and single-use transfer invitations for Memory Tags.
-- Provision each physical tag out of band; never place claim_code_hash in a client response.
alter table public.tags add column if not exists claim_code_hash text;

create table if not exists public.memory_tag_transfers (
  id uuid primary key default gen_random_uuid(),
  tag_id text not null references public.tags(tag_id) on delete cascade,
  from_owner_id uuid not null references public.owners(id) on delete cascade,
  to_owner_id uuid references public.owners(id) on delete set null,
  recipient_email text not null,
  token_hash text not null unique,
  status text not null default 'pending' check (status in ('pending','accepted','cancelled','expired')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now(),
  accepted_at timestamptz
);
create index if not exists memory_tag_transfers_pending_idx on public.memory_tag_transfers(tag_id, created_at desc) where status = 'pending';
alter table public.memory_tag_transfers enable row level security;
revoke all on public.memory_tag_transfers from public, anon, authenticated;

-- Column-level grants prevent public timeline readers from fetching owner IDs,
-- claim hashes, private storage paths, or other private story metadata.
revoke select on public.tags from anon, authenticated;
grant select (tag_id, garment_reference, claimed_at, public_timeline, created_at) on public.tags to anon, authenticated;
revoke select on public.stories from anon, authenticated;
grant select (id, tag_id, caption, happened_on, created_at) on public.stories to anon, authenticated;

-- RLS helpers keep private owner IDs and claim hashes outside client-readable columns.
create or replace function public.user_owns_memory_tag(p_tag_id text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.tags t
    join public.owners o on o.id = t.current_owner_id
    where t.tag_id = p_tag_id and o.auth_user_id = auth.uid()
  );
$$;
revoke all on function public.user_owns_memory_tag(text) from public, anon;
grant execute on function public.user_owns_memory_tag(text) to authenticated;

drop policy if exists "Owners may read stories on their tags" on public.stories;
create policy "Owners may read stories on their tags" on public.stories
  for select to authenticated using (public.user_owns_memory_tag(tag_id));

-- Call only from the server API after validating the recipient's Supabase Auth JWT.
create or replace function public.accept_memory_tag_transfer(p_token_hash text, p_recipient_email text, p_new_owner_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare invite public.memory_tag_transfers%rowtype;
begin
  select * into invite from public.memory_tag_transfers
  where token_hash = p_token_hash for update;
  if not found or invite.status <> 'pending' or invite.expires_at <= now()
    or lower(invite.recipient_email) <> lower(p_recipient_email) then
    raise exception 'transfer invitation is invalid or expired';
  end if;
  update public.tags set current_owner_id = p_new_owner_id
  where tag_id = invite.tag_id and current_owner_id = invite.from_owner_id;
  if not found then raise exception 'tag ownership changed before transfer'; end if;
  update public.memory_tag_transfers set status = 'accepted', to_owner_id = p_new_owner_id, accepted_at = now()
  where id = invite.id;
  update public.memory_tag_transfers set status = 'cancelled'
  where tag_id = invite.tag_id and id <> invite.id and status = 'pending';
  return invite.tag_id;
end;
$$;
revoke all on function public.accept_memory_tag_transfer(text, text, uuid) from public, anon, authenticated;
grant execute on function public.accept_memory_tag_transfer(text, text, uuid) to service_role;

comment on column public.tags.claim_code_hash is 'SHA-256 hex digest of the one-time, 24-byte random physical tag claim code, lowercased before hashing.';
comment on table public.memory_tag_transfers is 'Single-use, email-bound, expiring transfer invitations; accessible through authenticated server routes only.';
