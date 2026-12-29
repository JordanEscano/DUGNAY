-- Donation appointments and direct requests.
-- Run this ONCE in Supabase > SQL Editor, after 001_schema.sql.

-- Requests: how the request is routed, and the donation details
alter table public.blood_requests
  add column route text not null default 'facility' check (route in ('facility', 'donor')),
  add column target_donor_id uuid references public.profiles(id) on delete set null,
  add column donate_at timestamptz,        -- when the donor should come in
  add column place_address text,           -- where the donation happens
  add column instructions text;            -- short notes for the donor (not medical advice)

-- Responses: what happened with each donor
alter table public.request_responses
  add column status text not null default 'accepted'
    check (status in ('accepted', 'declined', 'cancelled', 'donated', 'no_show')),
  add column donated_at timestamptz;

create index on public.request_responses (donor_id);
create index on public.blood_requests (target_donor_id);
