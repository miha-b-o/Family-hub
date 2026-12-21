-- Family Hub Web Push foundation.
-- Additive only: does not modify or delete existing family data.

alter table public.family_sync_devices
  add column if not exists member_id text;

create table if not exists public.family_push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  device_id uuid not null references public.family_sync_devices(id) on delete cascade,
  member_id text not null,
  endpoint text not null unique,
  subscription jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  revoked_at timestamptz
);

create index if not exists family_push_subscriptions_member_active_idx
  on public.family_push_subscriptions (member_id)
  where revoked_at is null;

create table if not exists public.family_push_deliveries (
  id bigint generated always as identity primary key,
  event_id text not null,
  occurrence_date date not null,
  member_id text not null,
  reminder_before text not null,
  sent_at timestamptz not null default now(),
  unique (event_id, occurrence_date, member_id, reminder_before)
);

alter table public.family_push_subscriptions enable row level security;
alter table public.family_push_deliveries enable row level security;

revoke all on public.family_push_subscriptions from anon, authenticated;
revoke all on public.family_push_deliveries from anon, authenticated;
grant all on public.family_push_subscriptions to service_role;
grant all on public.family_push_deliveries to service_role;

comment on table public.family_push_subscriptions is
  'Web Push subscriptions associated with one activated Family Hub device and one family member.';
comment on table public.family_push_deliveries is
  'Idempotency ledger preventing duplicate delivery of a reminder for the same event occurrence and recipient.';
