-- DUGNAY database. Run this ONCE in Supabase > SQL Editor.

-- Fixed choices
create type public.user_role as enum ('donor', 'requester', 'facility', 'admin');
create type public.blood_group as enum ('A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-');
create type public.request_status as enum
  ('pending_review', 'verified', 'receiving_responses', 'fulfilled', 'cancelled', 'expired');

-- Accounts
create table public.facilities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null,
  full_name text not null,
  facility_id uuid references public.facilities(id),
  status text not null default 'active' check (status in ('active', 'pending', 'suspended')),
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table public.donor_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  blood_group public.blood_group not null,
  availability text not null default 'unavailable'
    check (availability in ('available', 'unavailable', 'temporarily_unavailable')),
  contact_days smallint[] not null default '{}', -- 1 = Monday ... 7 = Sunday
  contact_start time,
  contact_end time,
  area text,
  approx_lat numeric(4,2), -- 2 decimals (about 1 km), so exact homes are never stored
  approx_lng numeric(5,2),
  updated_at timestamptz not null default now()
);

-- Blood requests
create table public.blood_requests (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.profiles(id) on delete cascade,
  blood_group public.blood_group not null,
  bags smallint not null check (bags between 1 and 20),
  facility_name text not null,
  lat numeric(5,3),
  lng numeric(6,3),
  needed_by timestamptz not null,
  status public.request_status not null default 'pending_review',
  share_code text not null unique
    default upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8)),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.request_responses (
  request_id uuid not null references public.blood_requests(id) on delete cascade,
  donor_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (request_id, donor_id)
);

-- Private chat
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  request_id uuid references public.blood_requests(id) on delete cascade,
  user_one uuid not null references public.profiles(id) on delete cascade,
  user_two uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (user_one < user_two), -- the backend sorts the two ids
  unique nulls not distinct (request_id, user_one, user_two)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);

-- Safety
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  primary key (blocker_id, blocked_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('message', 'request', 'account')),
  target_id uuid not null,
  reason text not null,
  status text not null default 'new' check (status in ('new', 'resolved')),
  created_at timestamptz not null default now()
);

-- Donation drives and donor records
create table public.drives (
  id uuid primary key default gen_random_uuid(),
  posted_by uuid references public.profiles(id) on delete set null,
  title text not null,
  venue text not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  check_in_code text not null unique default replace(gen_random_uuid()::text, '-', ''),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table public.drive_registrations (
  drive_id uuid not null references public.drives(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  checked_in_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (drive_id, user_id)
);

create table public.donation_records (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.profiles(id) on delete cascade,
  donated_on date not null,
  place text not null
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  donor_id uuid not null references public.profiles(id) on delete cascade,
  remind_on date not null,
  enabled boolean not null default true
);

create index on public.blood_requests (status, needed_by);
create index on public.messages (conversation_id, created_at);

-- Security: row level security on every table
alter table public.facilities enable row level security;
alter table public.profiles enable row level security;
alter table public.donor_profiles enable row level security;
alter table public.blood_requests enable row level security;
alter table public.request_responses enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.drives enable row level security;
alter table public.drive_registrations enable row level security;
alter table public.donation_records enable row level security;
alter table public.reminders enable row level security;

-- Only the backend (secret key) can use the tables...
revoke all on all tables in schema public from anon, authenticated;
grant select, insert, update, delete on all tables in schema public to service_role;

-- ...except live chat: a signed-in user can read only their own conversations
grant select on public.conversations, public.messages to authenticated;

create policy "read own conversations" on public.conversations
  for select to authenticated
  using ((select auth.uid()) in (user_one, user_two));

create policy "read own messages" on public.messages
  for select to authenticated
  using (exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id
      and (select auth.uid()) in (c.user_one, c.user_two)
  ));

alter publication supabase_realtime add table public.messages;
