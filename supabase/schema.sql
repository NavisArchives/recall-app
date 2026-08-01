-- Recall: Supabase schema — FRESH INSTALL ONLY
--
-- ⚠️  Do NOT run this against a database that already has tables. Every
--     statement is "create table if not exists", so on an existing database it
--     does nothing while still reporting "Success. No rows returned".
--     To update an existing database, run supabase/migrations/ instead.
--
-- Security model: all reads and writes go through the Recall backend using the
-- service-role key. Anonymous clients get no direct table or storage access,
-- so RLS is enabled with no permissive policies and both buckets are private.

-- ============================================================
-- Extensions
-- ============================================================
create extension if not exists "pgcrypto";

-- ============================================================
-- Tables
-- ============================================================

create table if not exists authors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  relationship text,
  profile_picture_path text,
  email text,
  contact_number text,
  description text,
  birthday date,
  created_at timestamptz not null default now()
);

create table if not exists channels (
  id uuid primary key default gen_random_uuid(),
  -- 0, 10, 11, 98 and 99 are reserved by the display for its own pages.
  number integer not null unique
    check (number between 1 and 99 and number not in (10, 11, 98, 99)),
  title text not null,
  description text,
  content_type text not null check (content_type in ('album', 'video')),
  date date,
  author_id uuid references authors (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists media_files (
  id uuid primary key default gen_random_uuid(),
  channel_id uuid not null references channels (id) on delete cascade,
  storage_path text not null unique,
  file_type text not null check (file_type in ('image', 'video')),
  -- Optional per-photo detail; the channel's description/date is the fallback.
  caption text,
  taken_on date,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists steps (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description_whole text,
  created_at timestamptz not null default now()
);

create table if not exists step_items (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references steps (id) on delete cascade,
  image_path text,
  description text,
  display_order integer not null default 0
);

-- ============================================================
-- Indexes
-- ============================================================
create index if not exists idx_channels_number on channels (number);
create index if not exists idx_channels_author_id on channels (author_id);
create index if not exists idx_media_files_channel_id on media_files (channel_id);
create index if not exists idx_step_items_step_id on step_items (step_id);

-- ============================================================
-- Row Level Security
-- ============================================================
-- Enabled with no policies: anon/authenticated roles are denied everything.
-- The backend's service-role key bypasses RLS by design.
alter table authors enable row level security;
alter table channels enable row level security;
alter table media_files enable row level security;
alter table steps enable row level security;
alter table step_items enable row level security;

-- ============================================================
-- Storage buckets (private — the backend issues short-lived signed URLs)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('channel-media', 'channel-media', false)
on conflict (id) do update set public = false;

insert into storage.buckets (id, name, public)
values ('profile-pictures', 'profile-pictures', false)
on conflict (id) do update set public = false;
