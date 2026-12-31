-- =============================================================================
-- THE CENTENNIAL SCHOOL — BRANCH / OWNER DATABASE SCHEMA (Data Plane)
-- Run this ONCE inside EACH new Branch Owner's dedicated Supabase project.
-- All student, teacher, class, session, and observation records stay strictly
-- isolated inside this branch database.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Roles & Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'principal', 'teacher')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- 2. Branch Settings
create table if not exists public.school_settings (
  id uuid primary key default gen_random_uuid(),
  school_name text not null default 'The Centennial School',
  academic_year text not null default '2026–2027',
  data_retention_months integer not null default 24,
  break_reminder_minutes integer not null default 10,
  max_session_minutes integer not null default 15,
  voice_settings jsonb not null default '{"rate":0.72,"volume":0.55}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Classes (supports Toddler, Play Group, Pre School 1, Pre School 2, Pre Primary + divisions)
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  age_group text not null check (age_group in ('2-3', '3-4', '4-6')),
  section text,
  curriculum_level text check (curriculum_level in ('Preschool-I', 'Preschool-II')),
  academic_year text default '2026–2027',
  created_at timestamptz not null default now()
);

create table if not exists public.class_teachers (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  assigned_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (class_id, user_id)
);

-- 4. Students (minimal display-name + generated code only — privacy-first!)
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  display_name text not null,
  class_id uuid not null references public.classes(id) on delete restrict,
  active boolean not null default true,
  avatar_emoji text,
  created_at timestamptz not null default now()
);

create table if not exists public.student_groups (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  name text not null,
  student_ids uuid[] not null default '{}',
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- 5. Games, Sessions, Observations & Portfolios
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_hi text not null,
  topic text not null,
  category text not null,
  age_min integer not null default 2,
  age_max integer not null default 6,
  status text not null default 'published' check (status in ('draft', 'published', 'archived')),
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  teacher_id uuid not null references auth.users(id),
  game_id uuid references public.games(id),
  -- References Main Admin Master DB's master_games.slug (no duplicate game catalog needed)
  game_slug text,
  language text not null default 'en',
  mode text not null default 'teacher_led',
  status text not null default 'live',
  paused_total_ms integer not null default 0,
  help_requests integer not null default 0,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  completed boolean not null default false,
  play_mode text not null default 'teacher_led',
  summary jsonb not null default '{}'::jsonb
);

-- Safe additive columns for existing branch DBs
alter table public.sessions add column if not exists game_slug text;
alter table public.sessions add column if not exists language text not null default 'en';
alter table public.sessions add column if not exists mode text not null default 'teacher_led';
alter table public.sessions add column if not exists status text not null default 'live';
alter table public.sessions add column if not exists paused_total_ms integer not null default 0;
alter table public.sessions add column if not exists help_requests integer not null default 0;
alter table public.sessions add column if not exists play_mode text not null default 'teacher_led';
alter table public.sessions add column if not exists summary jsonb not null default '{}'::jsonb;
alter table public.sessions alter column game_id drop not null;

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  task_index integer not null default 0,
  attempts integer not null default 1,
  correct boolean not null default false,
  time_ms integer not null default 0,
  skill_tag text not null default '',
  skill_domain text,
  metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.session_students (
  session_id uuid not null references public.sessions(id) on delete cascade,
  student_id uuid not null references public.students(id) on delete cascade,
  primary key (session_id, student_id)
);

create table if not exists public.observations (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  student_id uuid references public.students(id) on delete set null,
  session_id uuid references public.sessions(id) on delete set null,
  teacher_id uuid not null references auth.users(id),
  observation_scope text not null default 'class' check (observation_scope in ('class', 'child')),
  outcome_code text,
  competency_code text,
  status text check (status in ('needs_support', 'developing', 'achieved')),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.child_portfolios (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students(id) on delete cascade,
  created_by uuid references auth.users(id),
  title text not null,
  note text,
  created_at timestamptz not null default now()
);

-- 6. Operations: Devices, Issues, Announcements, Assignments, Logs
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  device_type text not null default 'smart_board',
  status text not null default 'available' check (status in ('available', 'in_use', 'needs_attention')),
  issue_notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.device_issues (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.devices(id) on delete cascade,
  reported_by uuid references auth.users(id),
  description text not null,
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references auth.users(id),
  title text not null,
  body text not null,
  pinned boolean not null default false,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.announcement_reads (
  announcement_id uuid not null references public.announcements(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  game_id uuid not null references public.games(id) on delete cascade,
  week_start date not null,
  assigned_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (game_id, class_id, week_start)
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  type text not null default 'announcement',
  title text not null,
  body text not null default '',
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id),
  action text not null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 7. Security Helper RPC Functions
create or replace function public.has_role(u uuid, r text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = u
      and (
        lower(role::text) = lower(r)
        or (lower(r) in ('owner', 'principal') and lower(role::text) in ('owner', 'principal'))
      )
  );
$$;

create or replace function public.is_first_owner_setup()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select not exists (
    select 1 from public.user_roles where lower(role::text) in ('owner', 'principal')
  );
$$;

create or replace function public.can_access_class(c uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(auth.uid(), 'owner')
    or exists (
      select 1 from public.class_teachers
      where class_id = c and user_id = auth.uid()
    );
$$;

-- 8. Aggregate-Only Metrics RPC for Main Central Admin Hub (ZERO child PII returned!)
create or replace function public.get_central_metrics_summary()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'active_students', (select count(*) from public.students where active = true),
    'active_teachers', (
      select count(*) from public.user_roles ur
      join public.profiles p on p.id = ur.user_id
      where lower(ur.role::text) = 'teacher' and p.is_active = true
    ),
    'classes_count', (select count(*) from public.classes),
    'published_games', (select count(*) from public.games where status = 'published'),
    'sessions_last_7d', (
      select count(*) from public.sessions
      where started_at >= now() - interval '7 days'
    ),
    'observations_last_30d', (
      select count(*) from public.observations
      where created_at >= now() - interval '30 days'
    ),
    'reported_at', now()
  );
$$;

-- Allow Central Admin health-check endpoint to read aggregate counts only
grant execute on function public.get_central_metrics_summary() to anon, authenticated;

-- 9. Enable Strict Row Level Security (RLS) on every branch table
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.school_settings enable row level security;
alter table public.classes enable row level security;
alter table public.class_teachers enable row level security;
alter table public.students enable row level security;
alter table public.student_groups enable row level security;
alter table public.games enable row level security;
alter table public.sessions enable row level security;
alter table public.responses enable row level security;
alter table public.session_students enable row level security;
alter table public.observations enable row level security;
alter table public.child_portfolios enable row level security;
alter table public.devices enable row level security;
alter table public.device_issues enable row level security;
alter table public.announcements enable row level security;
alter table public.activity_log enable row level security;

-- Baseline RLS policies (Owners manage branch; Teachers see assigned classes & own work)
drop policy if exists "Authenticated read profiles" on public.profiles;
create policy "Authenticated read profiles" on public.profiles for select using (auth.uid() is not null);
drop policy if exists "Owners manage profiles" on public.profiles;
create policy "Owners manage profiles" on public.profiles for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Users read own roles" on public.user_roles;
create policy "Users read own roles" on public.user_roles for select
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'owner'));
drop policy if exists "Owners manage roles" on public.user_roles;
create policy "Owners manage roles" on public.user_roles for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Read school settings" on public.school_settings;
create policy "Read school settings" on public.school_settings for select using (auth.uid() is not null);
drop policy if exists "Owners update school settings" on public.school_settings;
create policy "Owners update school settings" on public.school_settings for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Access assigned classes" on public.classes;
create policy "Access assigned classes" on public.classes for select using (public.can_access_class(id));
drop policy if exists "Owners manage classes" on public.classes;
create policy "Owners manage classes" on public.classes for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Read class_teachers" on public.class_teachers;
create policy "Read class_teachers" on public.class_teachers for select
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'owner'));
drop policy if exists "Owners manage class_teachers" on public.class_teachers;
create policy "Owners manage class_teachers" on public.class_teachers for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Access assigned students" on public.students;
create policy "Access assigned students" on public.students for select using (public.can_access_class(class_id));
drop policy if exists "Owners manage students" on public.students;
create policy "Owners manage students" on public.students for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Read published games" on public.games;
create policy "Read published games" on public.games for select using (status = 'published' or public.has_role(auth.uid(), 'owner'));

drop policy if exists "Access sessions" on public.sessions;
create policy "Access sessions" on public.sessions for all
  using (public.has_role(auth.uid(), 'owner') or teacher_id = auth.uid() or public.can_access_class(class_id))
  with check (public.has_role(auth.uid(), 'owner') or teacher_id = auth.uid());

drop policy if exists "Access responses" on public.responses;
create policy "Access responses" on public.responses for all
  using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id
        and (public.has_role(auth.uid(), 'owner') or s.teacher_id = auth.uid() or public.can_access_class(s.class_id))
    )
  )
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id
        and (public.has_role(auth.uid(), 'owner') or s.teacher_id = auth.uid() or public.can_access_class(s.class_id))
    )
  );

drop policy if exists "Access observations" on public.observations;
create policy "Access observations" on public.observations for all
  using (public.has_role(auth.uid(), 'owner') or teacher_id = auth.uid() or public.can_access_class(class_id))
  with check (public.has_role(auth.uid(), 'owner') or teacher_id = auth.uid());

drop policy if exists "Access student_groups" on public.student_groups;
create policy "Access student_groups" on public.student_groups for all
  using (public.can_access_class(class_id))
  with check (public.can_access_class(class_id));

drop policy if exists "Access session_students" on public.session_students;
create policy "Access session_students" on public.session_students for all
  using (
    exists (
      select 1 from public.sessions s
      where s.id = session_id
        and (public.has_role(auth.uid(), 'owner') or s.teacher_id = auth.uid() or public.can_access_class(s.class_id))
    )
  )
  with check (
    exists (
      select 1 from public.sessions s
      where s.id = session_id
        and (public.has_role(auth.uid(), 'owner') or s.teacher_id = auth.uid() or public.can_access_class(s.class_id))
    )
  );

drop policy if exists "Access child_portfolios" on public.child_portfolios;
create policy "Access child_portfolios" on public.child_portfolios for all
  using (
    public.has_role(auth.uid(), 'owner')
    or exists (
      select 1 from public.students st
      where st.id = student_id and public.can_access_class(st.class_id)
    )
  )
  with check (
    public.has_role(auth.uid(), 'owner')
    or exists (
      select 1 from public.students st
      where st.id = student_id and public.can_access_class(st.class_id)
    )
  );

drop policy if exists "Read devices" on public.devices;
create policy "Read devices" on public.devices for select using (auth.uid() is not null);
drop policy if exists "Owners manage devices" on public.devices;
create policy "Owners manage devices" on public.devices for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Access device_issues" on public.device_issues;
create policy "Access device_issues" on public.device_issues for all
  using (auth.uid() is not null) with check (auth.uid() is not null);

drop policy if exists "Read announcements" on public.announcements;
create policy "Read announcements" on public.announcements for select using (auth.uid() is not null);
drop policy if exists "Owners manage announcements" on public.announcements;
create policy "Owners manage announcements" on public.announcements for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

alter table public.announcement_reads enable row level security;
drop policy if exists "Read announcement_reads" on public.announcement_reads;
create policy "Read announcement_reads" on public.announcement_reads for select
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'owner'));
drop policy if exists "Mark announcement read" on public.announcement_reads;
create policy "Mark announcement read" on public.announcement_reads for insert
  with check (user_id = auth.uid());

alter table public.assignments enable row level security;
drop policy if exists "Read assignments" on public.assignments;
create policy "Read assignments" on public.assignments for select
  using (public.has_role(auth.uid(), 'owner') or public.can_access_class(class_id));
drop policy if exists "Owners manage assignments" on public.assignments;
create policy "Owners manage assignments" on public.assignments for all
  using (public.has_role(auth.uid(), 'owner')) with check (public.has_role(auth.uid(), 'owner'));

alter table public.notifications enable row level security;
drop policy if exists "Read own notifications" on public.notifications;
create policy "Read own notifications" on public.notifications for select
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'owner'));
drop policy if exists "Update own notifications" on public.notifications;
create policy "Update own notifications" on public.notifications for update
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "Owners send notifications" on public.notifications;
create policy "Owners send notifications" on public.notifications for insert
  with check (public.has_role(auth.uid(), 'owner'));

drop policy if exists "Read activity_log" on public.activity_log;
create policy "Read activity_log" on public.activity_log for select
  using (public.has_role(auth.uid(), 'owner'));
drop policy if exists "Insert activity_log" on public.activity_log;
create policy "Insert activity_log" on public.activity_log for insert
  with check (auth.uid() is not null);

-- Explicit schema & table grants so authenticated users and service_role work properly
grant usage on schema public to anon, authenticated, service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant all privileges on all routines in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
grant select on public.user_roles, public.profiles, public.school_settings to authenticated;
grant select, insert, update, delete on public.classes, public.class_teachers, public.students,
  public.student_groups, public.sessions, public.responses, public.session_students, public.observations,
  public.child_portfolios, public.devices, public.device_issues, public.announcements,
  public.announcement_reads, public.assignments, public.notifications,
  public.activity_log to authenticated;
grant select on public.games to anon, authenticated;

-- Enable Realtime updates so Owner dashboards reflect Teacher sessions instantly
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin alter publication supabase_realtime add table public.sessions; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.observations; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.session_students; exception when duplicate_object then null; end;
    begin alter publication supabase_realtime add table public.stickers; exception when duplicate_object then null; end;
  end if;
end $$;

-- Seed initial school_settings row for the new branch
insert into public.school_settings (school_name, academic_year)
select 'The Centennial School', '2026–2027'
where not exists (select 1 from public.school_settings);
