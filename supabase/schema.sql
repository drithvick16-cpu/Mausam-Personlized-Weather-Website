-- MAUSAM cloud database
-- Run this file once in Supabase: SQL Editor > New query.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'Weather explorer' check (char_length(display_name) between 1 and 40),
  role text not null default 'Farmer' check (role in ('Farmer', 'Farmer group member', 'Extension worker', 'Student / learner')),
  language text not null default 'English' check (language in ('English', 'Tamil', 'Hindi', 'Telugu')),
  text_size text not null default 'standard' check (text_size in ('standard', 'large')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.active_locations (
  user_id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  latitude double precision not null check (latitude between -90 and 90),
  longitude double precision not null check (longitude between -180 and 180),
  country_code text not null default '' check (char_length(country_code) <= 3),
  updated_at timestamptz not null default now()
);

create table if not exists public.farm_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  field_name text not null default '' check (char_length(field_name) <= 40),
  crop text not null default 'Rice' check (crop in ('Rice', 'Wheat', 'Cotton', 'Sugarcane', 'Vegetables', 'Other')),
  crop_stage text not null default 'Sowing / transplanting' check (crop_stage in ('Sowing / transplanting', 'Vegetative growth', 'Flowering / fruiting', 'Maturity / harvest')),
  updated_at timestamptz not null default now()
);

create table if not exists public.farm_tasks (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 100),
  task_text text not null check (char_length(task_text) between 1 and 110),
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create table if not exists public.field_observations (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null check (char_length(id) between 1 and 100),
  observation_type text not null check (observation_type in ('Rainfall', 'Wind / storm', 'Water / irrigation', 'Pest / disease signs', 'Road / market access', 'Other field condition')),
  area text not null default '' check (char_length(area) <= 60),
  observation_text text not null check (char_length(observation_text) between 8 and 280),
  helpful_count integer not null default 0 check (helpful_count >= 0),
  observed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists farm_tasks_owner_updated_idx on public.farm_tasks (user_id, updated_at desc);
create index if not exists field_observations_owner_observed_idx on public.field_observations (user_id, observed_at desc);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists farm_profiles_set_updated_at on public.farm_profiles;
create trigger farm_profiles_set_updated_at before update on public.farm_profiles
for each row execute procedure public.set_updated_at();

drop trigger if exists farm_tasks_set_updated_at on public.farm_tasks;
create trigger farm_tasks_set_updated_at before update on public.farm_tasks
for each row execute procedure public.set_updated_at();

drop trigger if exists field_observations_set_updated_at on public.field_observations;
create trigger field_observations_set_updated_at before update on public.field_observations
for each row execute procedure public.set_updated_at();

-- A Supabase Auth sign-up creates the matching public profile automatically.
create or replace function public.create_profile_for_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(left(new.raw_user_meta_data ->> 'display_name', 40), ''),
      nullif(left(split_part(coalesce(new.email, ''), '@', 1), 40), ''),
      'Weather explorer'
    )
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists auth_user_created_profile on auth.users;
create trigger auth_user_created_profile
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.active_locations enable row level security;
alter table public.farm_profiles enable row level security;
alter table public.farm_tasks enable row level security;
alter table public.field_observations enable row level security;

revoke all on public.profiles, public.active_locations, public.farm_profiles, public.farm_tasks, public.field_observations from anon;
grant select, insert, update, delete on public.profiles, public.active_locations, public.farm_profiles, public.farm_tasks, public.field_observations to authenticated;

drop policy if exists "Users read their own profile" on public.profiles;
drop policy if exists "Users create their own profile" on public.profiles;
drop policy if exists "Users update their own profile" on public.profiles;
drop policy if exists "Users manage their own active location" on public.active_locations;
drop policy if exists "Users manage their own farm profile" on public.farm_profiles;
drop policy if exists "Users manage their own farm tasks" on public.farm_tasks;
drop policy if exists "Users manage their own field observations" on public.field_observations;

create policy "Users read their own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users create their own profile" on public.profiles for insert to authenticated with check ((select auth.uid()) = id);
create policy "Users update their own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users manage their own active location" on public.active_locations for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own farm profile" on public.farm_profiles for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own farm tasks" on public.farm_tasks for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage their own field observations" on public.field_observations for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
