create extension if not exists pgcrypto;

create table if not exists roles (
  name text primary key
);
insert into roles(name) values ('super_admin'),('admin'),('moderator') on conflict do nothing;

create table if not exists regions (
  code text primary key,
  name text not null
);

create table if not exists role_grants (
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null references roles(name),
  region_code text references regions(code),
  granted_at timestamptz default now(),
  primary key (user_id, role, region_code)
);

create table if not exists profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  country_code text references regions(code),
  is_verified boolean default false,
  created_at timestamptz default now()
);

create table if not exists competitions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  rules text,
  banner_key text,
  status text not null check (status in ('draft','scheduled','active','voting','ended','cancelled')) default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  country_codes text[] not null default array['ALL'],
  prize_mode boolean default false,
  entry_limit int default 1,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists competition_entries (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references competitions(id) on delete cascade,
  post_id uuid,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
create unique index if not exists competition_entries_unique_per_competition on competition_entries(competition_id, user_id);

create table if not exists votes (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references competitions(id) on delete cascade,
  entry_id uuid not null references competition_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);
create unique index if not exists votes_unique_user_entry on votes(user_id, entry_id);
create index if not exists votes_competition_idx on votes(competition_id);

create table if not exists competition_results (
  competition_id uuid not null references competitions(id) on delete cascade,
  entry_id uuid not null references competition_entries(id) on delete cascade,
  rank int not null,
  hearts_count int not null,
  primary key (competition_id, entry_id)
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post','comment')),
  target_id uuid not null,
  reason text not null,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  region_code text references regions(code),
  status text not null default 'pending',
  created_at timestamptz default now()
);

create table if not exists moderation_actions (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('post','comment','user')),
  target_id uuid not null,
  action text not null check (action in ('approve','remove','warn','ban_user')),
  reason text,
  moderator_id uuid not null references auth.users(id) on delete set null,
  region_code text references regions(code),
  created_at timestamptz default now()
);

create table if not exists audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id uuid,
  meta jsonb,
  created_at timestamptz default now()
);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  regions text[],
  roles text[],
  link text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz default now()
);

alter table roles enable row level security;
alter table regions enable row level security;
alter table role_grants enable row level security;
alter table profiles enable row level security;
alter table competitions enable row level security;
alter table competition_entries enable row level security;
alter table votes enable row level security;
alter table reports enable row level security;
alter table moderation_actions enable row level security;
alter table audit_logs enable row level security;
alter table notifications enable row level security;

create policy admin_read_roles on roles for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
);

create policy admin_read_regions on regions for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy admin_manage_role_grants on role_grants for all using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role = 'super_admin')
) with check (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role = 'super_admin')
);

create policy admin_read_profiles on profiles for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy admin_manage_competitions on competitions for all using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
) with check (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
);

create policy admin_read_competition_entries on competition_entries for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy admin_read_votes on votes for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy moderator_manage_reports on reports for all using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
) with check (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy admin_write_moderation_actions on moderation_actions for insert with check (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin','moderator'))
);

create policy admin_read_audit_logs on audit_logs for select using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
);

create policy admin_manage_notifications on notifications for all using (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
) with check (
  exists (select 1 from role_grants rg where rg.user_id = auth.uid() and rg.role in ('admin','super_admin'))
);
