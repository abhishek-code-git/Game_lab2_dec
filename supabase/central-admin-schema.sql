-- =============================================================================
-- THE CENTENNIAL SCHOOL — MAIN CENTRAL ADMIN DATABASE SCHEMA (Control Plane)
-- Run this ONCE in your dedicated Main Central Admin Supabase project.
-- Stores ONLY branch metadata, owner assignments, and aggregate non-PII KPIs.
-- Children's private records stay isolated inside each Owner's own database.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Verified Central Admin users (maps to auth.users inside Central Admin DB)
create table if not exists public.central_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  email text unique not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Registry of all school branches (each branch owns its own Supabase project)
create table if not exists public.network_schools (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  wing text not null default 'Preschool Campus',
  city text not null,
  state text not null,
  region text not null,
  status text not null default 'Upcoming' check (status in ('Active', 'Upcoming', 'Paused')),
  stages text not null default 'Toddler – Pre Primary',
  photo_url text,
  -- Assigned Branch Owner (Principal / Franchisee)
  owner_name text not null,
  owner_email text not null,
  -- Separate Branch Database Connection (public URL & publishable key ONLY — never store service_role here!)
  branch_supabase_url text,
  branch_publishable_key text,
  portal_url text,
  -- Setup & Sync Health
  setup_stage text not null default 'pending_db' check (
    setup_stage in ('pending_db', 'schema_ready', 'connected', 'owner_invited', 'live')
  ),
  sync_enabled boolean not null default true,
  last_synced_at timestamptz,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Aggregate non-PII KPI snapshots received from each branch database
create table if not exists public.school_metric_snapshots (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.network_schools(id) on delete cascade,
  active_students integer not null default 0,
  active_teachers integer not null default 0,
  classes_count integer not null default 0,
  published_games integer not null default 0,
  sessions_last_7d integer not null default 0,
  observations_last_30d integer not null default 0,
  sync_status text not null default 'ok' check (sync_status in ('ok', 'unreachable', 'schema_missing', 'error')),
  sync_message text,
  synced_at timestamptz not null default now()
);

create index if not exists idx_snapshots_school_synced
  on public.school_metric_snapshots (school_id, synced_at desc);

-- 4. Hashed push tokens so branches can report aggregate metrics safely
--    without ever sharing Central Admin's service_role key.
create table if not exists public.branch_sync_tokens (
  id uuid primary key default gen_random_uuid(),
  school_id uuid not null references public.network_schools(id) on delete cascade,
  token_hash text not null unique,
  label text not null default 'Primary Sync Token',
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

-- Helper: Is the authenticated caller an active Central Admin?
create or replace function public.is_central_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.central_admins
    where user_id = auth.uid()
      and is_active = true
  );
$$;

-- Updated_at trigger
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_network_schools_updated on public.network_schools;
create trigger trg_network_schools_updated
  before update on public.network_schools
  for each row execute function public.touch_updated_at();

-- Strict Row Level Security (RLS)
alter table public.central_admins enable row level security;
alter table public.network_schools enable row level security;
alter table public.school_metric_snapshots enable row level security;
alter table public.branch_sync_tokens enable row level security;

drop policy if exists "Central admins read self" on public.central_admins;
create policy "Central admins read self"
  on public.central_admins for select
  using (public.is_central_admin() or user_id = auth.uid());

drop policy if exists "Central admins manage schools" on public.network_schools;
create policy "Central admins manage schools"
  on public.network_schools for all
  using (public.is_central_admin())
  with check (public.is_central_admin());

drop policy if exists "Central admins manage snapshots" on public.school_metric_snapshots;
create policy "Central admins manage snapshots"
  on public.school_metric_snapshots for all
  using (public.is_central_admin())
  with check (public.is_central_admin());

drop policy if exists "Central admins manage sync tokens" on public.branch_sync_tokens;
create policy "Central admins manage sync tokens"
  on public.branch_sync_tokens for all
  using (public.is_central_admin())
  with check (public.is_central_admin());

-- =============================================================================
-- 5. MASTER GAMES & CURRICULUM (Single Source of Truth in Central Admin DB)
-- Every branch app reads published games from here — NO duplicate game tables
-- needed inside each branch's academic database.
-- =============================================================================
create table if not exists public.master_games (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_hi text not null,
  topic text not null,
  category text not null,
  age_min integer not null default 2,
  age_max integer not null default 6,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  version integer not null default 1,
  config jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.master_curriculum_plans (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  level text not null check (level in ('Preschool-I', 'Preschool-II')),
  theme_id text not null,
  title_en text not null,
  title_hi text not null,
  learning_objective_en text not null,
  learning_objective_hi text not null,
  game_slug text references public.master_games(slug) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_master_games_updated on public.master_games;
create trigger trg_master_games_updated
  before update on public.master_games
  for each row execute function public.touch_updated_at();

alter table public.master_games enable row level security;
alter table public.master_curriculum_plans enable row level security;

-- Read-only access for branches to fetch published games & curriculum
drop policy if exists "Branches read published master games" on public.master_games;
create policy "Branches read published master games"
  on public.master_games for select
  using (status = 'published' or public.is_central_admin());

drop policy if exists "Central admins manage master games" on public.master_games;
create policy "Central admins manage master games"
  on public.master_games for all
  using (public.is_central_admin())
  with check (public.is_central_admin());

drop policy if exists "Branches read published master curriculum" on public.master_curriculum_plans;
create policy "Branches read published master curriculum"
  on public.master_curriculum_plans for select
  using (status = 'published' or public.is_central_admin());

drop policy if exists "Central admins manage master curriculum" on public.master_curriculum_plans;
create policy "Central admins manage master curriculum"
  on public.master_curriculum_plans for all
  using (public.is_central_admin())
  with check (public.is_central_admin());

-- Convenience View: Latest KPI snapshot per school
create or replace view public.v_network_school_overview as
select
  s.*,
  m.active_students,
  m.active_teachers,
  m.classes_count,
  m.published_games,
  m.sessions_last_7d,
  m.observations_last_30d,
  m.sync_status,
  m.sync_message,
  m.synced_at as latest_snapshot_at
from public.network_schools s
left join lateral (
  select *
  from public.school_metric_snapshots ms
  where ms.school_id = s.id
  order by ms.synced_at desc
  limit 1
) m on true;

-- Explicit schema & table grants so Central Admin server routes (`service_role`)
-- and branch read-only catalog queries work without 42501 permission denied errors.
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all routines in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
grant select on public.master_games, public.master_curriculum_plans to anon, authenticated;
grant select on public.central_admins, public.network_schools, public.school_metric_snapshots,
  public.branch_sync_tokens, public.v_network_school_overview to authenticated;

-- Optional: Shared Setup & Readiness Planner state (keeps branches free of extra SQL migrations!)
create table if not exists public.setup_planner_state (
  branch_slug text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.setup_planner_state enable row level security;
grant all privileges on public.setup_planner_state to service_role;
