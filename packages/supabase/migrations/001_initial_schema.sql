-- HOA Lite Initial Schema
-- Run this against your Supabase project's SQL editor

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── COMMUNITIES ────────────────────────────────────────────────────────────
create table communities (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  address     text,
  unit_count  int not null default 0,
  settings    jsonb not null default '{}',
  created_at  timestamptz not null default now()
);

-- ─── UNITS ──────────────────────────────────────────────────────────────────
create table units (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references communities(id) on delete cascade,
  unit_number   text not null,
  address       text,
  status        text not null default 'occupied' check (status in ('occupied', 'vacant')),
  created_at    timestamptz not null default now(),
  unique (community_id, unit_number)
);

-- ─── PROFILES (extends Supabase auth.users) ─────────────────────────────────
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ─── MEMBERSHIPS ────────────────────────────────────────────────────────────
create type membership_role as enum ('president', 'treasurer', 'secretary', 'board_member', 'resident');
create type membership_status as enum ('active', 'inactive', 'pending');

create table memberships (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references profiles(id) on delete cascade,
  community_id  uuid not null references communities(id) on delete cascade,
  unit_id       uuid references units(id) on delete set null,
  role          membership_role not null default 'resident',
  status        membership_status not null default 'active',
  joined_at     timestamptz not null default now(),
  unique (user_id, community_id)
);

-- ─── INVOICES ───────────────────────────────────────────────────────────────
create type invoice_status as enum ('pending', 'paid', 'overdue', 'cancelled');

create table invoices (
  id                 uuid primary key default uuid_generate_v4(),
  community_id       uuid not null references communities(id) on delete cascade,
  unit_id            uuid not null references units(id) on delete cascade,
  amount             numeric(10,2) not null,
  late_fee           numeric(10,2) not null default 0,
  description        text not null default 'HOA Dues',
  due_date           date not null,
  status             invoice_status not null default 'pending',
  stripe_invoice_id  text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ─── PAYMENTS ───────────────────────────────────────────────────────────────
create type payment_method as enum ('card', 'ach', 'check', 'cash', 'other');

create table payments (
  id                  uuid primary key default uuid_generate_v4(),
  invoice_id          uuid not null references invoices(id) on delete cascade,
  amount              numeric(10,2) not null,
  method              payment_method not null,
  stripe_payment_id   text,
  notes               text,
  paid_at             timestamptz not null default now(),
  recorded_by         uuid references profiles(id) on delete set null
);

-- ─── ANNOUNCEMENTS ──────────────────────────────────────────────────────────
create type announcement_priority as enum ('normal', 'urgent');
create type announcement_target as enum ('all', 'board', 'custom');

create table announcements (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references communities(id) on delete cascade,
  author_id     uuid references profiles(id) on delete set null,
  title         text not null,
  body          text not null,
  priority      announcement_priority not null default 'normal',
  target        announcement_target not null default 'all',
  published_at  timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

create table announcement_reads (
  announcement_id  uuid not null references announcements(id) on delete cascade,
  user_id          uuid not null references profiles(id) on delete cascade,
  read_at          timestamptz not null default now(),
  primary key (announcement_id, user_id)
);

-- ─── DOCUMENTS ──────────────────────────────────────────────────────────────
create table documents (
  id             uuid primary key default uuid_generate_v4(),
  community_id   uuid not null references communities(id) on delete cascade,
  uploaded_by    uuid references profiles(id) on delete set null,
  folder         text not null default 'General',
  filename       text not null,
  storage_path   text not null,
  file_size      bigint,
  mime_type      text,
  version        int not null default 1,
  created_at     timestamptz not null default now()
);

-- ─── MAINTENANCE REQUESTS ────────────────────────────────────────────────────
create type request_status as enum ('submitted', 'acknowledged', 'in_progress', 'resolved', 'closed');

create table maintenance_requests (
  id             uuid primary key default uuid_generate_v4(),
  community_id   uuid not null references communities(id) on delete cascade,
  unit_id        uuid references units(id) on delete set null,
  submitted_by   uuid references profiles(id) on delete set null,
  assigned_to    uuid references profiles(id) on delete set null,
  category       text not null,
  description    text not null,
  photo_urls     text[] not null default '{}',
  status         request_status not null default 'submitted',
  due_date       date,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table request_comments (
  id          uuid primary key default uuid_generate_v4(),
  request_id  uuid not null references maintenance_requests(id) on delete cascade,
  author_id   uuid references profiles(id) on delete set null,
  body        text not null,
  created_at  timestamptz not null default now()
);

-- ─── VIOLATIONS ─────────────────────────────────────────────────────────────
create type violation_status as enum ('open', 'notice_sent', 'fined', 'resolved', 'appealed');

create table violations (
  id             uuid primary key default uuid_generate_v4(),
  community_id   uuid not null references communities(id) on delete cascade,
  unit_id        uuid not null references units(id) on delete cascade,
  reported_by    uuid references profiles(id) on delete set null,
  type           text not null,
  description    text not null,
  photo_urls     text[] not null default '{}',
  fine_amount    numeric(10,2) not null default 0,
  status         violation_status not null default 'open',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- ─── EVENTS ─────────────────────────────────────────────────────────────────
create table events (
  id            uuid primary key default uuid_generate_v4(),
  community_id  uuid not null references communities(id) on delete cascade,
  created_by    uuid references profiles(id) on delete set null,
  title         text not null,
  description   text,
  location      text,
  starts_at     timestamptz not null,
  ends_at       timestamptz,
  created_at    timestamptz not null default now()
);

-- ─── POLLS ──────────────────────────────────────────────────────────────────
create table polls (
  id                  uuid primary key default uuid_generate_v4(),
  community_id        uuid not null references communities(id) on delete cascade,
  created_by          uuid references profiles(id) on delete set null,
  question            text not null,
  options             jsonb not null default '[]',
  one_vote_per_unit   boolean not null default true,
  anonymous           boolean not null default false,
  closes_at           timestamptz,
  created_at          timestamptz not null default now()
);

create table poll_votes (
  id               uuid primary key default uuid_generate_v4(),
  poll_id          uuid not null references polls(id) on delete cascade,
  unit_id          uuid references units(id) on delete cascade,
  user_id          uuid references profiles(id) on delete cascade,
  selected_option  int not null,
  voted_at         timestamptz not null default now(),
  unique (poll_id, unit_id)
);

-- ─── ROW LEVEL SECURITY ─────────────────────────────────────────────────────
alter table communities enable row level security;
alter table units enable row level security;
alter table profiles enable row level security;
alter table memberships enable row level security;
alter table invoices enable row level security;
alter table payments enable row level security;
alter table announcements enable row level security;
alter table announcement_reads enable row level security;
alter table documents enable row level security;
alter table maintenance_requests enable row level security;
alter table request_comments enable row level security;
alter table violations enable row level security;
alter table events enable row level security;
alter table polls enable row level security;
alter table poll_votes enable row level security;

-- Helper: check if current user is a member of a community
create or replace function is_member(community uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from memberships
    where user_id = auth.uid()
      and community_id = community
      and status = 'active'
  );
$$;

-- Helper: check if current user is board/admin in a community
create or replace function is_board(community uuid)
returns boolean language sql security definer as $$
  select exists (
    select 1 from memberships
    where user_id = auth.uid()
      and community_id = community
      and status = 'active'
      and role in ('president', 'treasurer', 'secretary', 'board_member')
  );
$$;

-- Profiles: own row
create policy "Users can view their own profile"
  on profiles for select using (id = auth.uid());
create policy "Users can update their own profile"
  on profiles for update using (id = auth.uid());

-- Profiles: members can see other members in the same community
create policy "Members can view community members' profiles"
  on profiles for select using (
    exists (
      select 1 from memberships m1
      join memberships m2 on m1.community_id = m2.community_id
      where m1.user_id = auth.uid()
        and m2.user_id = profiles.id
        and m1.status = 'active'
        and m2.status = 'active'
    )
  );

-- Communities: members can read their own
create policy "Members can view their community"
  on communities for select using (is_member(id));
create policy "Board can update community"
  on communities for update using (is_board(id));

-- Units: members can see units in their community
create policy "Members can view units"
  on units for select using (is_member(community_id));
create policy "Board can manage units"
  on units for all using (is_board(community_id));

-- Memberships
create policy "Members can view memberships in their community"
  on memberships for select using (is_member(community_id));
create policy "Board can manage memberships"
  on memberships for all using (is_board(community_id));
create policy "Users can view their own membership"
  on memberships for select using (user_id = auth.uid());

-- Invoices: unit owner or board
create policy "Residents can view their unit invoices"
  on invoices for select using (
    is_board(community_id) or
    exists (
      select 1 from memberships
      where user_id = auth.uid()
        and unit_id = invoices.unit_id
        and status = 'active'
    )
  );
create policy "Board can manage invoices"
  on invoices for all using (is_board(community_id));

-- Payments
create policy "Residents can view their payments"
  on payments for select using (
    exists (
      select 1 from invoices i
      join memberships m on m.unit_id = i.unit_id
      where i.id = payments.invoice_id
        and m.user_id = auth.uid()
        and m.status = 'active'
    ) or
    exists (
      select 1 from invoices i
      where i.id = payments.invoice_id
        and is_board(i.community_id)
    )
  );
create policy "Board can manage payments"
  on payments for all using (
    exists (
      select 1 from invoices i
      where i.id = payments.invoice_id
        and is_board(i.community_id)
    )
  );

-- Announcements
create policy "Members can view announcements"
  on announcements for select using (is_member(community_id));
create policy "Board can manage announcements"
  on announcements for all using (is_board(community_id));

-- Documents
create policy "Members can view documents"
  on documents for select using (is_member(community_id));
create policy "Board can manage documents"
  on documents for all using (is_board(community_id));

-- Maintenance Requests
create policy "Members can view requests in their community"
  on maintenance_requests for select using (is_member(community_id));
create policy "Residents can create requests"
  on maintenance_requests for insert with check (is_member(community_id));
create policy "Board can manage requests"
  on maintenance_requests for all using (is_board(community_id));

-- Events
create policy "Members can view events"
  on events for select using (is_member(community_id));
create policy "Board can manage events"
  on events for all using (is_board(community_id));

-- Polls
create policy "Members can view polls"
  on polls for select using (is_member(community_id));
create policy "Board can manage polls"
  on polls for all using (is_board(community_id));
create policy "Members can vote"
  on poll_votes for insert with check (
    exists (
      select 1 from polls p
      where p.id = poll_id
        and is_member(p.community_id)
    )
  );
create policy "Members can view votes"
  on poll_votes for select using (
    exists (
      select 1 from polls p
      where p.id = poll_id
        and is_member(p.community_id)
    )
  );

-- ─── TRIGGERS: updated_at ────────────────────────────────────────────────────
create or replace function set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger invoices_updated_at before update on invoices
  for each row execute function set_updated_at();
create trigger maintenance_requests_updated_at before update on maintenance_requests
  for each row execute function set_updated_at();
create trigger violations_updated_at before update on violations
  for each row execute function set_updated_at();
create trigger profiles_updated_at before update on profiles
  for each row execute function set_updated_at();

-- ─── TRIGGER: create profile on signup ──────────────────────────────────────
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, full_name)
  values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
