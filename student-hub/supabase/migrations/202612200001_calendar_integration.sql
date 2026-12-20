-- Student Hub: secure external calendar integration
-- Run this migration in the Supabase SQL Editor before deploying the Edge Function.

alter table public.calendar_events
  add column if not exists updated_at timestamptz not null default now(),
  add column if not exists deleted_at timestamptz;

create index if not exists calendar_events_user_updated_idx
  on public.calendar_events(user_id, updated_at);

create table if not exists public.calendar_provider_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('google','outlook')),
  token_ciphertext text not null,
  token_iv text not null,
  token_expires_at timestamptz,
  provider_email text,
  connected_at timestamptz not null default now(),
  last_synced_at timestamptz,
  last_sync_error text,
  unique(user_id, provider)
);

create table if not exists public.calendar_oauth_states (
  state text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('google','outlook')),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.calendar_event_integrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('google','outlook')),
  calendar_event_id uuid references public.calendar_events(id) on delete set null,
  external_event_id text not null,
  local_updated_at timestamptz,
  external_updated_at timestamptz,
  is_deleted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, provider, external_event_id),
  unique(user_id, provider, calendar_event_id)
);

create index if not exists calendar_event_integrations_user_provider_idx
  on public.calendar_event_integrations(user_id, provider);

alter table public.calendar_provider_connections enable row level security;
alter table public.calendar_oauth_states enable row level security;
alter table public.calendar_event_integrations enable row level security;

-- No client policies are intentionally created. Only the Edge Function's
-- service-role client can access OAuth credentials and synchronization maps.
revoke all on public.calendar_provider_connections from anon, authenticated;
revoke all on public.calendar_oauth_states from anon, authenticated;
revoke all on public.calendar_event_integrations from anon, authenticated;
