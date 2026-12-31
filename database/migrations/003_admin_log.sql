-- Admin activity log and reasons. Run this ONCE in Supabase > SQL Editor.
create table public.admin_actions (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_id uuid not null,
  target_name text not null, -- kept as text, so it still reads after the item is deleted
  reason text,
  created_at timestamptz not null default now()
);
create index on public.admin_actions (created_at desc);

-- Only the backend can read or write this table
alter table public.admin_actions enable row level security;
revoke all on public.admin_actions from anon, authenticated;
grant select, insert on public.admin_actions to service_role;
