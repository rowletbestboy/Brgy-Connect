-- BarangayConnect — run ONCE on a new Supabase project (SQL Editor).
-- Paste ONLY the contents of this file. Do NOT paste terminal commands (cd, npm, paths).
-- Creates tables, demo RLS (anon can read/write everything), and seed rows.
-- Do not re-run the INSERTs on the same database or you will duplicate seed data.

create extension if not exists "pgcrypto";

-- --- Reports (geo issues) ---
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  description text not null default '',
  lat double precision not null,
  lng double precision not null,
  status text not null default 'pending'
    check (status in ('pending', 'in_progress', 'resolved')),
  support_count integer not null default 1,
  created_at timestamptz not null default now(),
  image_url text
);

-- --- Permits ---
create table public.permits (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('clearance', 'business', 'residency')),
  applicant_name text not null,
  submitted_at timestamptz not null default now(),
  status text not null default 'submitted'
    check (status in ('submitted', 'under_review', 'ready', 'rejected')),
  notes text
);

-- --- Announcements ---
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  author text not null,
  title text not null,
  body text not null,
  posted_at timestamptz not null default now(),
  reactions integer not null default 0
);

-- --- Polls (options stored as JSON array) ---
create table public.polls (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null default '[]'::jsonb,
  ends_at timestamptz not null
);

-- --- In-app notifications ---
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  message text not null,
  created_at timestamptz not null default now(),
  read boolean not null default false
);

-- --- Map heat zones (optional; client can still use local fallback) ---
create table public.heat_zones (
  id bigint generated always as identity primary key,
  lat double precision not null,
  lng double precision not null,
  radius double precision not null,
  intensity double precision not null
    check (intensity >= 0 and intensity <= 1)
);

-- --- Row Level Security (demo: full access with anon key) ---
-- Tighten policies before production (auth + role-based checks).

alter table public.reports enable row level security;
alter table public.permits enable row level security;
alter table public.announcements enable row level security;
alter table public.polls enable row level security;
alter table public.notifications enable row level security;
alter table public.heat_zones enable row level security;

create policy "demo_reports_all" on public.reports for all using (true) with check (true);
create policy "demo_permits_all" on public.permits for all using (true) with check (true);
create policy "demo_announcements_all" on public.announcements for all using (true) with check (true);
create policy "demo_polls_all" on public.polls for all using (true) with check (true);
create policy "demo_notifications_all" on public.notifications for all using (true) with check (true);
create policy "demo_heat_zones_all" on public.heat_zones for all using (true) with check (true);

-- --- Seed data (safe to re-run only on empty DB; for fresh project this runs once) ---
insert into public.reports (title, category, description, lat, lng, status, support_count, created_at)
values
  ('Flooding along Santiago Street', 'flood',
   'Knee-deep water after heavy rain; cars cannot pass.',
   14.6768, 121.0434, 'in_progress', 47, now() - interval '5 hours'),
  ('Broken streetlight — corner of Rizal Ave', 'street-light',
   'Dark spot; safety concern for students walking home.',
   14.6752, 121.0451, 'pending', 12, now() - interval '26 hours'),
  ('Uncollected garbage — Day 4', 'trash',
   'Waste pile attracting pests near daycare.',
   14.6744, 121.0419, 'pending', 31, now() - interval '72 hours'),
  ('Loud construction before curfew', 'noise',
   'Jackhammer past 9pm despite barangay ordinance.',
   14.6775, 121.0462, 'resolved', 8, now() - interval '120 hours'),
  ('Sinkhole forming — roped off needed', 'road-damage',
   'Asphalt cracking; immediate inspection requested.',
   14.6738, 121.0445, 'pending', 56, now() - interval '8 hours');

insert into public.permits (type, applicant_name, submitted_at, status)
values
  ('clearance', 'Maria L. Santos', now() - interval '2 days', 'ready'),
  ('business', 'Kubo Eatery (Tan)', now() - interval '5 hours', 'under_review');

insert into public.announcements (author, title, body, posted_at, reactions)
values
  ('Barangay Information Office', 'Garbage collection moved to Tuesday',
   'Due to the holiday, pickup shifts to Tuesday 6am along all inner streets.',
   now() - interval '6 hours', 24),
  ('Captain Dela Cruz', 'Youth sports league registration',
   'Bring birth certificate photocopy and barangay ID. Booth open Sat 8am–12nn.',
   now() - interval '30 hours', 61);

insert into public.polls (question, options, ends_at)
values (
  'Preferred curfew for minors on school nights?',
  '[
    {"id": "o1", "label": "9:00 PM", "votes": 128},
    {"id": "o2", "label": "10:00 PM", "votes": 204},
    {"id": "o3", "label": "No change (8:00 PM)", "votes": 45}
  ]'::jsonb,
  now() + interval '5 days'
);

insert into public.notifications (message, created_at, read)
values ('Welcome to BarangayConnect — data is loaded from Supabase.', now(), true);

insert into public.heat_zones (lat, lng, radius, intensity)
values
  (14.6765, 121.0435, 220, 0.85),
  (14.6745, 121.042, 180, 0.55),
  (14.675, 121.0455, 150, 0.4);
