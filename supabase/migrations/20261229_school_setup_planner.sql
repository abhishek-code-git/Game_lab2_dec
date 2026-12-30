-- =============================================================================
-- THE CENTENNIAL SCHOOL — SCHOOL SETUP & READINESS PLANNER MIGRATION
-- Safe, idempotent migration for Branch Supabase databases.
-- Enables Owner/Principal persistence for all 5 Setup Plan sections:
--   1. Ambience & Campus Reference Gallery
--   2. School Ambience & Environment (room-by-room planner)
--   3. List of Facilities
--   4. List of Equipment & Learning Materials
--   5. Safety, Licensing & Insurance
-- =============================================================================

create extension if not exists "pgcrypto";

-- Helper: True when the signed-in user holds 'owner' or 'principal' in this branch DB.
create or replace function public.is_branch_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = auth.uid()
      and lower(role::text) in ('owner', 'principal')
  );
$$;

grant execute on function public.is_branch_admin() to authenticated;

-- 1. Ambience & Campus Reference Gallery
create table if not exists public.setup_gallery_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null default 'exterior',
  item_type text not null default 'inspiration' check (item_type in ('inspiration', 'campus')),
  image_path text,
  image_url text not null,
  notes text not null default '',
  is_shortlisted boolean not null default false,
  is_builtin boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. School Ambience & Environment (room-by-room)
create table if not exists public.setup_environment_areas (
  id uuid primary key default gen_random_uuid(),
  area_key text unique not null,
  area_name text not null,
  ambience_description text not null default '',
  colour_palette text not null default '',
  lighting_ventilation text not null default '',
  furniture_layout text not null default '',
  cleanliness_hygiene text not null default '',
  accessibility_notes text not null default '',
  reference_image_urls jsonb not null default '[]'::jsonb,
  status text not null default 'not_started' check (
    status in ('not_started', 'in_progress', 'completed', 'needs_attention')
  ),
  checklist jsonb not null default '[]'::jsonb,
  notes text not null default '',
  next_action text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. List of Facilities
create table if not exists public.setup_facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'classrooms',
  requirement_type text not null default 'franchise' check (
    requirement_type in ('statutory', 'franchise', 'optional')
  ),
  status text not null default 'planned' check (
    status in ('planned', 'available', 'under_development', 'unavailable')
  ),
  quantity integer not null default 1 check (quantity >= 0),
  capacity text not null default '',
  location text not null default '',
  responsible_person text not null default '',
  notes text not null default '',
  photo_url text,
  document_url text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. List of Equipment & Learning Materials
create table if not exists public.setup_equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'classroom_furniture',
  specification text not null default '',
  qty_required integer not null default 1 check (qty_required >= 0),
  qty_available integer not null default 0 check (qty_available >= 0),
  qty_ordered integer not null default 0 check (qty_ordered >= 0),
  qty_received integer not null default 0 check (qty_received >= 0),
  verified boolean not null default false,
  estimated_cost numeric(12, 2),
  actual_cost numeric(12, 2),
  supplier_name text not null default '',
  supplier_contact text not null default '',
  room_department text not null default '',
  notes text not null default '',
  document_url text,
  archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Safety, Licensing & Insurance
create table if not exists public.setup_compliance_docs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'fire_emergency',
  applicability text not null default 'mandatory' check (
    applicability in ('mandatory', 'recommended', 'optional', 'not_applicable')
  ),
  status text not null default 'not_started' check (
    status in (
      'not_started',
      'in_progress',
      'submitted',
      'verified',
      'expiring_soon',
      'expired',
      'not_applicable'
    )
  ),
  responsible_person text not null default '',
  issue_date date,
  expiry_date date,
  reminder_date date,
  document_path text,
  document_name text,
  notes text not null default '',
  history jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Enable strict Row Level Security (Owner/Principal only)
alter table public.setup_gallery_items enable row level security;
alter table public.setup_environment_areas enable row level security;
alter table public.setup_facilities enable row level security;
alter table public.setup_equipment enable row level security;
alter table public.setup_compliance_docs enable row level security;

drop policy if exists "Branch admins manage setup_gallery_items" on public.setup_gallery_items;
create policy "Branch admins manage setup_gallery_items" on public.setup_gallery_items
  for all using (public.is_branch_admin()) with check (public.is_branch_admin());

drop policy if exists "Branch admins manage setup_environment_areas" on public.setup_environment_areas;
create policy "Branch admins manage setup_environment_areas" on public.setup_environment_areas
  for all using (public.is_branch_admin()) with check (public.is_branch_admin());

drop policy if exists "Branch admins manage setup_facilities" on public.setup_facilities;
create policy "Branch admins manage setup_facilities" on public.setup_facilities
  for all using (public.is_branch_admin()) with check (public.is_branch_admin());

drop policy if exists "Branch admins manage setup_equipment" on public.setup_equipment;
create policy "Branch admins manage setup_equipment" on public.setup_equipment
  for all using (public.is_branch_admin()) with check (public.is_branch_admin());

drop policy if exists "Branch admins manage setup_compliance_docs" on public.setup_compliance_docs;
create policy "Branch admins manage setup_compliance_docs" on public.setup_compliance_docs
  for all using (public.is_branch_admin()) with check (public.is_branch_admin());

-- Grants for authenticated & service_role
grant select, insert, update, delete on
  public.setup_gallery_items,
  public.setup_environment_areas,
  public.setup_facilities,
  public.setup_equipment,
  public.setup_compliance_docs
to authenticated;

grant all privileges on
  public.setup_gallery_items,
  public.setup_environment_areas,
  public.setup_facilities,
  public.setup_equipment,
  public.setup_compliance_docs
to service_role;

-- Storage buckets (private by default; signed URLs used for document viewing)
insert into storage.buckets (id, name, public)
values ('setup-gallery', 'setup-gallery', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('setup-documents', 'setup-documents', false)
on conflict (id) do nothing;

drop policy if exists "Admins upload setup gallery" on storage.objects;
create policy "Admins upload setup gallery" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'setup-gallery' and public.is_branch_admin());

drop policy if exists "Admins delete setup gallery" on storage.objects;
create policy "Admins delete setup gallery" on storage.objects
  for delete to authenticated
  using (bucket_id = 'setup-gallery' and public.is_branch_admin());

drop policy if exists "Public read setup gallery" on storage.objects;
create policy "Public read setup gallery" on storage.objects
  for select using (bucket_id = 'setup-gallery');

drop policy if exists "Admins manage setup documents" on storage.objects;
create policy "Admins manage setup documents" on storage.objects
  for all to authenticated
  using (bucket_id = 'setup-documents' and public.is_branch_admin())
  with check (bucket_id = 'setup-documents' and public.is_branch_admin());
