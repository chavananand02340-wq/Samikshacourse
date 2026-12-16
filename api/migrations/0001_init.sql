-- Samiksha Shinde Academy: launch schema (Blueprint Revision 2, section 7).
-- Rule: an enrolment is the single source of access.
-- Money is stored in paise (integer). Times are timestamptz (UTC).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Login and roles (managed by Better Auth; column names mapped in src/auth.ts)
-- ---------------------------------------------------------------------------
create table users (
  id              text primary key,
  name            text not null default '',
  email           text not null unique,
  email_verified  boolean not null default false,
  image           text,
  phone           text,
  role            text not null default 'student' check (role in ('student', 'moderator', 'owner')),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create table sessions (
  id          text primary key,
  user_id     text not null references users(id) on delete cascade,
  token       text not null unique,
  expires_at  timestamptz not null,
  ip_address  text,
  user_agent  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index sessions_user_idx on sessions(user_id);

-- Required by the auth library for linked sign-in methods (email code users get none at launch).
create table accounts (
  id                        text primary key,
  user_id                   text not null references users(id) on delete cascade,
  account_id                text not null,
  provider_id               text not null,
  access_token              text,
  refresh_token             text,
  id_token                  text,
  access_token_expires_at   timestamptz,
  refresh_token_expires_at  timestamptz,
  scope                     text,
  password                  text,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);
create index accounts_user_idx on accounts(user_id);

-- One-time login codes.
create table verifications (
  id          text primary key,
  identifier  text not null,
  value       text not null,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index verifications_identifier_idx on verifications(identifier);

-- Auth request rate limits, shared across Worker isolates.
create table rate_limits (
  id            text primary key,
  key           text not null unique,
  count         integer not null,
  last_request  bigint not null
);

-- ---------------------------------------------------------------------------
-- Course, batch and class
-- ---------------------------------------------------------------------------
create table courses (
  id                     uuid primary key default gen_random_uuid(),
  slug                   text not null unique,
  title                  text not null,
  subtitle               text not null default '',
  description            text not null default '',
  outcomes               jsonb not null default '[]',
  syllabus               jsonb not null default '[]',
  faqs                   jsonb not null default '[]',
  cover_image_url        text,
  price_paise            integer not null check (price_paise >= 0),
  price_includes_gst     boolean not null default true,
  recording_access_days  integer not null default 30 check (recording_access_days >= 0),
  status                 text not null default 'draft' check (status in ('draft', 'published')),
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create table batches (
  id                   uuid primary key default gen_random_uuid(),
  course_id            uuid not null references courses(id) on delete restrict,
  name                 text not null default 'Launch batch',
  starts_at            timestamptz not null,
  seat_limit           integer not null check (seat_limit > 0),
  enrolment_closes_at  timestamptz not null,
  status               text not null default 'draft' check (status in ('draft', 'open', 'closed', 'completed')),
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);
create index batches_course_idx on batches(course_id);

create table live_sessions (
  id                    uuid primary key default gen_random_uuid(),
  batch_id              uuid not null references batches(id) on delete restrict,
  title                 text not null,
  scheduled_start       timestamptz not null,
  duration_minutes      integer not null default 300 check (duration_minutes > 0),
  status                text not null default 'scheduled' check (status in ('scheduled', 'waiting', 'live', 'ended')),
  started_at            timestamptz,
  ended_at              timestamptz,
  mux_live_stream_id    text,
  mux_playback_id       text,          -- signed playback id only; never a public one
  qa_open               boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);
create index live_sessions_batch_idx on live_sessions(batch_id);

create table recordings (
  id               uuid primary key default gen_random_uuid(),
  live_session_id  uuid not null references live_sessions(id) on delete restrict,
  mux_asset_id     text not null unique,
  mux_playback_id  text,
  duration_seconds integer,
  published        boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Money: orders, payments, refunds (Phase 2 fills these in)
-- ---------------------------------------------------------------------------
create table orders (
  id                 uuid primary key default gen_random_uuid(),
  user_id            text not null references users(id) on delete restrict,
  batch_id           uuid not null references batches(id) on delete restrict,
  amount_paise       integer not null check (amount_paise > 0),
  gst_paise          integer not null default 0 check (gst_paise >= 0),
  currency           text not null default 'INR',
  status             text not null default 'created' check (status in ('created', 'paid', 'failed', 'expired', 'refunded', 'partially_refunded')),
  razorpay_order_id  text unique,
  receipt_number     text unique,
  expires_at         timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);
create index orders_user_idx on orders(user_id);
create index orders_batch_status_idx on orders(batch_id, status);

create table payments (
  id                   uuid primary key default gen_random_uuid(),
  order_id             uuid not null references orders(id) on delete restrict,
  razorpay_payment_id  text not null unique,
  method               text,
  amount_paise         integer not null,
  status               text not null,
  verified_at          timestamptz,
  raw_payload          jsonb,
  created_at           timestamptz not null default now()
);
create index payments_order_idx on payments(order_id);

create table refunds (
  id                  uuid primary key default gen_random_uuid(),
  payment_id          uuid not null references payments(id) on delete restrict,
  amount_paise        integer not null check (amount_paise > 0),
  razorpay_refund_id  text unique,
  status              text not null default 'pending',
  reason              text,
  created_by          text references users(id),
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- The access key.
create table enrolments (
  id            uuid primary key default gen_random_uuid(),
  user_id       text not null references users(id) on delete restrict,
  batch_id      uuid not null references batches(id) on delete restrict,
  order_id      uuid references orders(id) on delete restrict,
  source        text not null check (source in ('paid', 'manual')),
  status        text not null default 'active' check (status in ('active', 'revoked')),
  access_until  timestamptz,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, batch_id)
);
create index enrolments_batch_status_idx on enrolments(batch_id, status);

-- Idempotency: each provider event is processed once.
create table webhook_events (
  id            uuid primary key default gen_random_uuid(),
  provider      text not null check (provider in ('razorpay', 'mux')),
  event_id      text not null,
  type          text not null,
  payload       jsonb,
  received_at   timestamptz not null default now(),
  processed_at  timestamptz,
  unique (provider, event_id)
);

-- ---------------------------------------------------------------------------
-- Live class: playback audit, Q&A, announcements
-- ---------------------------------------------------------------------------
create table playback_grants (
  id           uuid primary key default gen_random_uuid(),
  user_id      text not null references users(id) on delete cascade,
  playback_id  text not null,
  issued_at    timestamptz not null default now(),
  expires_at   timestamptz not null,
  ip           text,
  user_agent   text
);
create index playback_grants_user_idx on playback_grants(user_id, issued_at desc);

create table qa_messages (
  id               uuid primary key default gen_random_uuid(),
  live_session_id  uuid not null references live_sessions(id) on delete cascade,
  user_id          text references users(id) on delete set null,
  body             text not null check (char_length(body) <= 1000),
  kind             text not null check (kind in ('question', 'answer', 'announcement')),
  reply_to         uuid references qa_messages(id) on delete set null,
  pinned           boolean not null default false,
  hidden           boolean not null default false,
  created_at       timestamptz not null default now()
);
create index qa_messages_session_idx on qa_messages(live_session_id, created_at);

create table announcements (
  id            uuid primary key default gen_random_uuid(),
  batch_id      uuid not null references batches(id) on delete cascade,
  body          text not null check (char_length(body) <= 1000),
  published_at  timestamptz not null default now(),
  created_by    text references users(id) on delete set null
);
create index announcements_batch_idx on announcements(batch_id, published_at desc);

create table audit_log (
  id          uuid primary key default gen_random_uuid(),
  actor_id    text references users(id) on delete set null,
  action      text not null,
  target      text not null,
  before      jsonb,
  after       jsonb,
  created_at  timestamptz not null default now()
);
create index audit_log_created_idx on audit_log(created_at desc);
