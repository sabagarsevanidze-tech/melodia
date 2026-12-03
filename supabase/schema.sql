-- Melodia — database schema
-- Run in Supabase (safe to run again after updates): Dashboard → SQL Editor → New query → paste → Run

-- ───────────── Tables ─────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users on delete cascade,
  credits     int  not null default 0 check (credits >= 0),
  created_at  timestamptz not null default now()
);

create table if not exists public.songs (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references auth.users on delete cascade,
  task_id      text unique,
  title        text,
  style        text,
  lyrics       text,
  instrumental boolean not null default false,
  status       text not null default 'PENDING',
  tracks       jsonb not null default '[]'::jsonb,
  error        text,
  refunded     boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists songs_user_idx on public.songs (user_id, created_at desc);

-- v2 columns (safe to re-run on an existing database)
alter table public.songs add column if not exists model     text;
alter table public.songs add column if not exists kind      text not null default 'song';   -- 'song' | 'extend'
alter table public.songs add column if not exists parent_id uuid references public.songs(id) on delete set null;
alter table public.songs add column if not exists is_shared boolean not null default false;
alter table public.songs add column if not exists share_id  text unique
  default substr(replace(gen_random_uuid()::text, '-', ''), 1, 16);

create table if not exists public.payments (
  transaction_id text primary key,          -- Paddle transaction id (prevents double crediting)
  user_id        uuid not null references auth.users on delete cascade,
  credits        int  not null,
  raw            jsonb,
  created_at     timestamptz not null default now()
);

create table if not exists public.chat_usage (
  user_id uuid not null references auth.users on delete cascade,
  day     date not null,
  count   int  not null default 0,
  primary key (user_id, day)
);

-- What the songwriter has learned about each user (filled by the server after each reply)
create table if not exists public.user_memory (
  user_id    uuid primary key references auth.users on delete cascade,
  notes      text not null default '',
  updated_at timestamptz not null default now()
);

-- ───────────── Row Level Security (users can only READ their own rows) ─────────────
alter table public.profiles   enable row level security;
alter table public.songs      enable row level security;
alter table public.payments   enable row level security;
alter table public.chat_usage enable row level security;
alter table public.user_memory enable row level security;

drop policy if exists "own profile"  on public.profiles;
drop policy if exists "own songs"    on public.songs;
drop policy if exists "own payments" on public.payments;
drop policy if exists "own usage"    on public.chat_usage;
drop policy if exists "own memory read"   on public.user_memory;
drop policy if exists "own memory forget" on public.user_memory;
create policy "own profile"  on public.profiles   for select using (auth.uid() = id);
create policy "own songs"    on public.songs      for select using (auth.uid() = user_id);
create policy "own payments" on public.payments   for select using (auth.uid() = user_id);
create policy "own usage"    on public.chat_usage for select using (auth.uid() = user_id);
-- users can see what the app learned about them, and erase it ("Forget me")
create policy "own memory read"   on public.user_memory for select using (auth.uid() = user_id);
create policy "own memory forget" on public.user_memory for delete using (auth.uid() = user_id);
-- Apart from erasing their own memory, only the server (service role) can change data.

-- Table privileges (needed when "Grant API access automatically" is off). RLS above still limits rows.
grant usage on schema public to anon, authenticated, service_role;
grant all on public.profiles, public.songs, public.payments, public.chat_usage, public.user_memory to service_role;
grant select on public.profiles, public.songs, public.payments, public.chat_usage, public.user_memory to authenticated;
grant delete on public.user_memory to authenticated;

-- ───────────── New user → profile ─────────────
-- WELCOME CREDITS: change the 0 below to give every new account free songs.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, credits) values (new.id, 0)
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profiles for users that existed before this script
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

-- ───────────── Server-side functions ─────────────
create or replace function public.consume_credit(p_user uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update profiles set credits = credits - 1
   where id = p_user and credits > 0
   returning true into ok;
  return coalesce(ok, false);
end $$;

create or replace function public.add_credits(p_user uuid, p_n int)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, credits) values (p_user, greatest(p_n, 0))
  on conflict (id) do update set credits = profiles.credits + p_n;
end $$;

-- Credits a purchase exactly once per Paddle transaction
create or replace function public.grant_purchase(p_tx text, p_user uuid, p_credits int, p_raw jsonb)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  insert into payments (transaction_id, user_id, credits, raw)
  values (p_tx, p_user, p_credits, p_raw)
  on conflict (transaction_id) do nothing;
  if not found then return false; end if;
  perform add_credits(p_user, p_credits);
  return true;
end $$;

-- Returns the songs credit once if generation failed (never twice)
create or replace function public.refund_song(p_song uuid)
returns boolean language plpgsql security definer set search_path = public as $$
declare u uuid;
begin
  update songs set refunded = true
   where id = p_song and refunded = false
   returning user_id into u;
  if u is null then return false; end if;
  perform add_credits(u, 1);
  return true;
end $$;

-- Counts one chat message. Returns messages left today, or -1 if the limit is reached.
-- Users who bought at least one pack get p_paid_limit instead of p_free_limit.
create or replace function public.use_chat_message(p_user uuid, p_free_limit int, p_paid_limit int)
returns int language plpgsql security definer set search_path = public as $$
declare lim int; c int;
begin
  lim := case when exists (select 1 from payments where user_id = p_user)
              then p_paid_limit else p_free_limit end;
  insert into chat_usage (user_id, day, count) values (p_user, current_date, 1)
  on conflict (user_id, day) do update
    set count = chat_usage.count + 1
    where chat_usage.count < lim
  returning count into c;
  if c is null or c > lim then return -1; end if;
  return lim - c;
end $$;

-- Only the server may call these
revoke execute on function public.consume_credit(uuid)                 from public, anon, authenticated;
revoke execute on function public.add_credits(uuid, int)               from public, anon, authenticated;
revoke execute on function public.grant_purchase(text, uuid, int, jsonb) from public, anon, authenticated;
revoke execute on function public.refund_song(uuid)                    from public, anon, authenticated;
revoke execute on function public.use_chat_message(uuid, int, int)     from public, anon, authenticated;
grant  execute on function public.consume_credit(uuid)                 to service_role;
grant  execute on function public.add_credits(uuid, int)               to service_role;
grant  execute on function public.grant_purchase(text, uuid, int, jsonb) to service_role;
grant  execute on function public.refund_song(uuid)                    to service_role;
grant  execute on function public.use_chat_message(uuid, int, int)     to service_role;

-- ───────────── Storage: permanent copies of every song (private, per user) ─────────────
insert into storage.buckets (id, name, public)
values ('songs', 'songs', false)
on conflict (id) do nothing;

drop policy if exists "read own songs" on storage.objects;
create policy "read own songs" on storage.objects
  for select to authenticated
  using (bucket_id = 'songs' and (storage.foldername(name))[1] = auth.uid()::text);
-- Only the server uploads (service role), users can only read/download their own files.
