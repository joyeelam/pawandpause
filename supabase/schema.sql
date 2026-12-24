-- Paw & Pause initial database schema.
-- RLS is enabled on every table; no anon/authenticated policies are granted yet.
-- Server-side routes will validate the shared bearer token before using a server-only key.

create extension if not exists pgcrypto;

create table if not exists public.household (
  id uuid primary key default gen_random_uuid(),
  name text not null default 'Paw & Pause',
  dog_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.programme_phases (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  phase_number integer not null,
  title text not null,
  description text,
  status text not null default 'not_started'
    check (status in ('not_started','active','completed','paused')),
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  phase_id uuid references public.programme_phases(id) on delete set null,
  title text not null,
  description text,
  category text not null default 'general',
  status text not null default 'active'
    check (status in ('active','paused','archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.task_completions (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks(id) on delete cascade,
  completed_by text not null check (completed_by in ('Joyee','Husband')),
  completed_at timestamptz not null default now(),
  notes text
);

create table if not exists public.behaviour_logs (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  category text not null,
  trigger_context text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  intensity smallint check (intensity is null or intensity between 1 and 5),
  recovery_notes text,
  outcome text,
  notes text,
  occurred_at timestamptz not null default now(),
  recorded_by text not null check (recorded_by in ('Joyee','Husband')),
  created_at timestamptz not null default now()
);

create table if not exists public.separation_logs (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  departure_type text not null check (departure_type in ('one_owner','both_owners','training')),
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  food_offered boolean not null default false,
  food_consumed boolean,
  latency_to_distress_seconds integer check (latency_to_distress_seconds is null or latency_to_distress_seconds >= 0),
  barking_seconds integer check (barking_seconds is null or barking_seconds >= 0),
  whining boolean,
  scratching boolean,
  pacing boolean,
  panting_or_drooling boolean,
  settled boolean,
  recovery_notes text,
  notes text,
  occurred_at timestamptz not null default now(),
  recorded_by text not null check (recorded_by in ('Joyee','Husband')),
  created_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  name text not null,
  instructions text,
  prescribed_by text,
  active boolean not null default true,
  started_on date,
  ended_on date,
  created_at timestamptz not null default now()
);

create table if not exists public.medication_observations (
  id uuid primary key default gen_random_uuid(),
  medication_id uuid not null references public.medications(id) on delete cascade,
  observed_at timestamptz not null default now(),
  observation text not null,
  recorded_by text not null check (recorded_by in ('Joyee','Husband'))
);

create table if not exists public.vet_appointments (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  clinic text,
  appointment_at timestamptz,
  reason text,
  outcome text,
  follow_up text,
  created_by text not null check (created_by in ('Joyee','Husband')),
  created_at timestamptz not null default now()
);

create table if not exists public.welfare_reviews (
  id uuid primary key default gen_random_uuid(),
  household_id uuid not null references public.household(id) on delete cascade,
  reviewed_on date not null default current_date,
  emotional_wellbeing smallint check (emotional_wellbeing is null or emotional_wellbeing between 1 and 5),
  separation_tolerance smallint check (separation_tolerance is null or separation_tolerance between 1 and 5),
  daily_happiness smallint check (daily_happiness is null or daily_happiness between 1 and 5),
  environmental_confidence smallint check (environmental_confidence is null or environmental_confidence between 1 and 5),
  physical_health_notes text,
  household_sustainability_notes text,
  observations text,
  reviewed_by text not null check (reviewed_by in ('Joyee','Husband')),
  created_at timestamptz not null default now()
);

alter table public.household enable row level security;
alter table public.programme_phases enable row level security;
alter table public.tasks enable row level security;
alter table public.task_completions enable row level security;
alter table public.behaviour_logs enable row level security;
alter table public.separation_logs enable row level security;
alter table public.medications enable row level security;
alter table public.medication_observations enable row level security;
alter table public.vet_appointments enable row level security;
alter table public.welfare_reviews enable row level security;

-- Intentionally no public/anon policies. Do not add unrestricted policies.
