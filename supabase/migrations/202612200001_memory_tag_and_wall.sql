-- Memory Makers story data. Submissions remain private until explicitly approved.
create extension if not exists pgcrypto;

create table if not exists public.owners (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  email text,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  tag_id text not null unique,
  garment_reference text,
  current_owner_id uuid references public.owners(id) on delete set null,
  claimed_at timestamptz,
  public_timeline boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  tag_id text not null references public.tags(tag_id) on delete cascade,
  owner_id uuid references public.owners(id) on delete set null,
  caption text not null check (char_length(caption) <= 500),
  happened_on date,
  photo_path text,
  voice_path text,
  created_at timestamptz not null default now()
);

create table if not exists public.wall_posts (
  id uuid primary key default gen_random_uuid(),
  caption text not null check (char_length(caption) between 1 and 120),
  year smallint not null check (year between 1900 and 2100),
  image_path text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists stories_tag_created_idx on public.stories(tag_id, created_at);
create index if not exists wall_posts_approved_created_idx on public.wall_posts(created_at desc) where status = 'approved';

alter table public.owners enable row level security;
alter table public.tags enable row level security;
alter table public.stories enable row level security;
alter table public.wall_posts enable row level security;

drop policy if exists "Owners may read their profile" on public.owners;
create policy "Owners may read their profile" on public.owners for select to authenticated using (auth_user_id = auth.uid());
drop policy if exists "Owners may update their profile" on public.owners;
create policy "Owners may update their profile" on public.owners for update to authenticated using (auth_user_id = auth.uid()) with check (auth_user_id = auth.uid());

drop policy if exists "Current owners may read their tags" on public.tags;
create policy "Current owners may read their tags" on public.tags for select to authenticated using (exists (select 1 from public.owners o where o.id = tags.current_owner_id and o.auth_user_id = auth.uid()));
drop policy if exists "Public may read explicitly public tag timelines" on public.tags;
create policy "Public may read explicitly public tag timelines" on public.tags for select to anon, authenticated using (public_timeline = true);

drop policy if exists "Owners may read stories on their tags" on public.stories;
create policy "Owners may read stories on their tags" on public.stories for select to authenticated using (exists (select 1 from public.tags t join public.owners o on o.id = t.current_owner_id where t.tag_id = stories.tag_id and o.auth_user_id = auth.uid()));
drop policy if exists "Public may read stories on public timelines" on public.stories;
create policy "Public may read stories on public timelines" on public.stories for select to anon, authenticated using (exists (select 1 from public.tags t where t.tag_id = stories.tag_id and t.public_timeline = true));

drop policy if exists "Public may read approved wall stories" on public.wall_posts;
create policy "Public may read approved wall stories" on public.wall_posts for select to anon, authenticated using (status = 'approved');
-- No public INSERT/UPDATE policies: the server validates uploads with the service role
-- and records every new post as pending. Review before changing status to approved.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memory-wall', 'memory-wall', false, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = false, file_size_limit = 5242880, allowed_mime_types = excluded.allowed_mime_types;
