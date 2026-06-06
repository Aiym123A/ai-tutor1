-- JTS AI Tutor — persistent learner memory.
-- Apply once against the Neon Postgres database created via the Vercel Marketplace.
--   psql "$DATABASE_URL" -f lib/db/schema.sql

create extension if not exists "uuid-ossp";

create table if not exists learner (
  device_id        text primary key,
  level            text,
  lang             text,
  style            text,
  goal             text,
  tutor            text,
  interests        jsonb       not null default '[]'::jsonb,
  minutes_per_day  integer,
  skills           jsonb,
  writing          jsonb,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  last_seen_at     timestamptz not null default now()
);

create table if not exists mistake_log (
  id          bigserial primary key,
  device_id   text        not null references learner(device_id) on delete cascade,
  mistake     text        not null,
  created_at  timestamptz not null default now()
);

create index if not exists mistake_log_device_idx
  on mistake_log (device_id, created_at desc);

create table if not exists topic_log (
  id          bigserial primary key,
  device_id   text        not null references learner(device_id) on delete cascade,
  topic       text        not null,
  created_at  timestamptz not null default now()
);

create index if not exists topic_log_device_idx
  on topic_log (device_id, created_at desc);

-- One row per (device_id, lower(word)) so we don't bloat the bank with dupes.
create table if not exists vocab_bank (
  id           bigserial primary key,
  device_id    text        not null references learner(device_id) on delete cascade,
  word         text        not null,
  word_key     text        not null,
  hint         text,
  added_at     timestamptz not null default now()
);

create unique index if not exists vocab_bank_device_word_idx
  on vocab_bank (device_id, word_key);
