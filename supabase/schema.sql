-- ============================================
-- ConferenceCal Database Schema
-- Run this in Supabase SQL Editor (supabase.com → project → SQL Editor)
-- ============================================

-- 1. PROFILES (extends Supabase auth.users)
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text not null,
  display_name text,
  role text check (role in ('physician','researcher','nurse','pharmacist','medical_student','allied_health','organizer','admin','other')),
  institution text,
  is_admin boolean default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on profiles for select using (true);

create policy "Users can update their own profile"
  on profiles for update using (auth.uid() = id);

create policy "Users can insert their own profile"
  on profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();


-- 2. CONFERENCES (main table)
create table public.conferences (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  website_url text,
  start_date date not null,
  end_date date,
  location_city text,
  location_country text,
  venue_name text,
  format text check (format in ('in-person','virtual','hybrid')) default 'in-person',
  fee_type text check (fee_type in ('free','paid','varies')) default 'paid',
  cme_credits text,
  expected_attendance text,
  abstract_deadline date,

  -- Ownership & moderation
  submitted_by uuid references public.profiles(id),
  claimed_by uuid references public.profiles(id),
  source text default 'user' check (source in ('user','aggregated','admin')),
  status text default 'pending' check (status in ('draft','pending','live','rejected')),
  is_featured boolean default false,

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.conferences enable row level security;

-- Everyone can see live conferences
create policy "Live conferences are public"
  on conferences for select using (status = 'live');

-- Users can see their own drafts/pending
create policy "Users see own submissions"
  on conferences for select using (auth.uid() = submitted_by);

-- Authenticated users can submit
create policy "Authenticated users can submit"
  on conferences for insert with check (auth.uid() = submitted_by);

-- Users can update their own conferences
create policy "Users can update own conferences"
  on conferences for update using (auth.uid() = submitted_by);

-- Admins can do everything (via service role or custom check)
create policy "Admins can manage all conferences"
  on conferences for all using (
    exists (select 1 from profiles where id = auth.uid() and is_admin = true)
  );

-- Index for performance
create index idx_conferences_start_date on conferences(start_date);
create index idx_conferences_status on conferences(status);
create index idx_conferences_source on conferences(source);


-- 3. CONFERENCE SPECIALTIES (many-to-many)
create table public.conference_specialties (
  id uuid default gen_random_uuid() primary key,
  conference_id uuid references public.conferences(id) on delete cascade not null,
  specialty text not null
);

alter table public.conference_specialties enable row level security;

create policy "Specialties are public" on conference_specialties for select using (true);
create policy "Insert with conference" on conference_specialties for insert with check (
  exists (select 1 from conferences where id = conference_id and submitted_by = auth.uid())
);
create policy "Admin manage specialties" on conference_specialties for all using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

create index idx_specialties_conference on conference_specialties(conference_id);
create index idx_specialties_specialty on conference_specialties(specialty);


-- 4. CONFERENCE ROLES (many-to-many)
create table public.conference_roles (
  id uuid default gen_random_uuid() primary key,
  conference_id uuid references public.conferences(id) on delete cascade not null,
  role text not null
);

alter table public.conference_roles enable row level security;

create policy "Roles are public" on conference_roles for select using (true);
create policy "Insert with conference" on conference_roles for insert with check (
  exists (select 1 from conferences where id = conference_id and submitted_by = auth.uid())
);
create policy "Admin manage roles" on conference_roles for all using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);

create index idx_roles_conference on conference_roles(conference_id);
create index idx_roles_role on conference_roles(role);


-- 5. SAVED CONFERENCES (user bookmarks)
create table public.saved_conferences (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  conference_id uuid references public.conferences(id) on delete cascade not null,
  saved_at timestamptz default now(),
  unique(user_id, conference_id)
);

alter table public.saved_conferences enable row level security;

create policy "Users see own saves" on saved_conferences for select using (auth.uid() = user_id);
create policy "Users can save" on saved_conferences for insert with check (auth.uid() = user_id);
create policy "Users can unsave" on saved_conferences for delete using (auth.uid() = user_id);


-- 6. CLAIM REQUESTS
create table public.claim_requests (
  id uuid default gen_random_uuid() primary key,
  conference_id uuid references public.conferences(id) on delete cascade not null,
  requested_by uuid references public.profiles(id) on delete cascade not null,
  organization_name text not null,
  proof_url text, -- link to official website proving organizer status
  message text,
  status text default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references public.profiles(id),
  reviewed_at timestamptz,
  created_at timestamptz default now()
);

alter table public.claim_requests enable row level security;

create policy "Users see own claims" on claim_requests for select using (auth.uid() = requested_by);
create policy "Users can submit claims" on claim_requests for insert with check (auth.uid() = requested_by);
create policy "Admins see all claims" on claim_requests for select using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);
create policy "Admins can update claims" on claim_requests for update using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);


-- 7. MODERATION LOG
create table public.moderation_log (
  id uuid default gen_random_uuid() primary key,
  conference_id uuid references public.conferences(id) on delete cascade,
  admin_id uuid references public.profiles(id),
  action text not null check (action in ('approved','rejected','edited','claimed','unclaimed')),
  note text,
  created_at timestamptz default now()
);

alter table public.moderation_log enable row level security;

create policy "Admins see moderation log" on moderation_log for select using (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);
create policy "Admins can log" on moderation_log for insert with check (
  exists (select 1 from profiles where id = auth.uid() and is_admin = true)
);


-- 8. HELPER: auto-update updated_at
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger conferences_updated_at
  before update on conferences
  for each row execute procedure update_updated_at();


-- 9. HELPFUL VIEW: conferences with specialties and roles joined
create or replace view public.conferences_full as
select
  c.*,
  coalesce(
    (select array_agg(cs.specialty) from conference_specialties cs where cs.conference_id = c.id),
    '{}'
  ) as specialties,
  coalesce(
    (select array_agg(cr.role) from conference_roles cr where cr.conference_id = c.id),
    '{}'
  ) as roles,
  p.display_name as submitted_by_name,
  cp.display_name as claimed_by_name
from conferences c
left join profiles p on c.submitted_by = p.id
left join profiles cp on c.claimed_by = cp.id;
