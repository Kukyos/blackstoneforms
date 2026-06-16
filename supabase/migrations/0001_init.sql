-- Blackstone FormFill Assist — initial schema
-- Run this in Supabase SQL editor after creating the project.

create extension if not exists "pgcrypto";

-- ===========================================================================
-- ENUMS
-- ===========================================================================

create type public.app_role as enum ('exec', 'admin');

create type public.submission_status as enum (
  'draft',
  'submitted',
  'under_review',
  'quoted',
  'closed'
);

-- ===========================================================================
-- TABLES
-- ===========================================================================

create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text        not null default '',
  email       text        not null,
  role        app_role    not null default 'exec',
  phone       text,
  branch      text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table public.form_fields (
  id            uuid primary key default gen_random_uuid(),
  section       text        not null,
  key           text        not null unique,
  label         text        not null,
  type          text        not null,
  options       jsonb,
  required      boolean     not null default false,
  default_value text,
  min           numeric,
  max           numeric,
  step          numeric,
  helper        text,
  sort_order    integer     not null default 0,
  is_active     boolean     not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index form_fields_active_order on public.form_fields (is_active, sort_order);

create table public.submissions (
  id              uuid primary key default gen_random_uuid(),
  created_by      uuid not null references public.profiles(id) on delete restrict,
  status          submission_status not null default 'draft',
  answers         jsonb not null default '{}'::jsonb,

  -- Pulled out of `answers` for easy filtering / list view:
  customer_name   text,
  contact_number  text,
  email           text,
  site_address    text,
  pincode         text,
  exec_remarks    text,

  -- Admin response:
  quoted_price    numeric(12,2),
  admin_remarks   text,
  admin_id        uuid references public.profiles(id) on delete set null,
  verified_by     text,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  submitted_at    timestamptz,
  quoted_at       timestamptz
);

create index submissions_by_creator on public.submissions (created_by, created_at desc);
create index submissions_by_status  on public.submissions (status, updated_at desc);

-- ===========================================================================
-- TRIGGERS — updated_at + auto-profile on signup
-- ===========================================================================

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_touch     before update on public.profiles
  for each row execute function public.touch_updated_at();
create trigger form_fields_touch  before update on public.form_fields
  for each row execute function public.touch_updated_at();
create trigger submissions_touch  before update on public.submissions
  for each row execute function public.touch_updated_at();

-- When a new auth.user appears, create a matching profile row.
-- Default role is 'exec'. Promote to 'admin' manually via SQL (see README).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email,''), '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===========================================================================
-- HELPER — is_admin() bypasses RLS via SECURITY DEFINER
-- ===========================================================================

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = uid and p.role = 'admin'
  );
$$;

-- ===========================================================================
-- RLS
-- ===========================================================================

alter table public.profiles    enable row level security;
alter table public.form_fields enable row level security;
alter table public.submissions enable row level security;

-- ----- profiles -----
create policy "profiles: self or admin reads"
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin(auth.uid()));

create policy "profiles: self update (non-role fields)"
  on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and role = (select role from public.profiles where id = auth.uid()));

create policy "profiles: admin update"
  on public.profiles for update to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "profiles: admin delete"
  on public.profiles for delete to authenticated
  using (public.is_admin(auth.uid()));

-- ----- form_fields -----
create policy "form_fields: all read"
  on public.form_fields for select to authenticated
  using (true);

create policy "form_fields: admin insert"
  on public.form_fields for insert to authenticated
  with check (public.is_admin(auth.uid()));

create policy "form_fields: admin update"
  on public.form_fields for update to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "form_fields: admin delete"
  on public.form_fields for delete to authenticated
  using (public.is_admin(auth.uid()));

-- ----- submissions -----
create policy "submissions: creator or admin reads"
  on public.submissions for select to authenticated
  using (created_by = auth.uid() or public.is_admin(auth.uid()));

create policy "submissions: creator inserts own"
  on public.submissions for insert to authenticated
  with check (created_by = auth.uid());

-- Exec can update their own row only while it's still in their hands
-- (draft or submitted). Admin updates are handled by the policy below.
create policy "submissions: creator updates own draft/submitted"
  on public.submissions for update to authenticated
  using (created_by = auth.uid() and status in ('draft','submitted'))
  with check (created_by = auth.uid() and status in ('draft','submitted'));

create policy "submissions: admin updates any"
  on public.submissions for update to authenticated
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

create policy "submissions: admin deletes"
  on public.submissions for delete to authenticated
  using (public.is_admin(auth.uid()));

-- ===========================================================================
-- REALTIME — broadcast submission changes so execs see status updates instantly
-- ===========================================================================

alter publication supabase_realtime add table public.submissions;
alter publication supabase_realtime add table public.form_fields;
