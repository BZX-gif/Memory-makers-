-- Minimal, double-opt-in newsletter list. No address is subscribed until the
-- recipient explicitly confirms the single-use email link.
create table if not exists public.newsletter_subscribers (
  email text primary key check (char_length(email) between 3 and 254),
  status text not null default 'pending' check (status in ('pending','confirmed','unsubscribed')),
  confirmation_token_hash text unique,
  confirmation_expires_at timestamptz,
  unsubscribe_token_hash text not null unique,
  consent_version text not null,
  consented_at timestamptz not null default now(),
  confirmation_requested_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from public, anon, authenticated;

-- Atomically avoid restarting confirmed subscriptions and limit resend attempts
-- to one per address per minute. The service-role API is the only caller.
create or replace function public.request_newsletter_confirmation(
  p_email text,
  p_confirmation_token_hash text,
  p_confirmation_expires_at timestamptz,
  p_unsubscribe_token_hash text,
  p_consent_version text
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare outcome text;
begin
  insert into public.newsletter_subscribers (
    email, status, confirmation_token_hash, confirmation_expires_at,
    unsubscribe_token_hash, consent_version, consented_at, confirmation_requested_at, confirmed_at, unsubscribed_at
  ) values (
    lower(trim(p_email)), 'pending', p_confirmation_token_hash, p_confirmation_expires_at,
    p_unsubscribe_token_hash, p_consent_version, now(), now(), null, null
  )
  on conflict (email) do update set
    status = 'pending',
    confirmation_token_hash = excluded.confirmation_token_hash,
    confirmation_expires_at = excluded.confirmation_expires_at,
    unsubscribe_token_hash = excluded.unsubscribe_token_hash,
    consent_version = excluded.consent_version,
    consented_at = now(),
    confirmation_requested_at = now(),
    confirmed_at = null,
    unsubscribed_at = null
  where public.newsletter_subscribers.status <> 'confirmed'
    and public.newsletter_subscribers.confirmation_requested_at <= now() - interval '1 minute'
  returning status into outcome;

  if found then return outcome; end if;
  select status into outcome from public.newsletter_subscribers where email = lower(trim(p_email));
  if outcome = 'confirmed' then return 'confirmed'; end if;
  return 'rate_limited';
end;
$$;
revoke all on function public.request_newsletter_confirmation(text, text, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.request_newsletter_confirmation(text, text, timestamptz, text, text) to service_role;

comment on table public.newsletter_subscribers is 'Email only, status/consent lifecycle and hashed single-use confirmation/unsubscribe tokens. No unconfirmed address is eligible for a newsletter.';
