-- Creative Command — Initial Schema

-- Profiles (extends auth.users)
create table if not exists public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null default '',
  avatar_url  text,
  role        text not null default 'viewer'
                check (role in ('admin','strategist','editor','viewer')),
  created_at  timestamptz not null default now()
);

-- Clients
create table if not exists public.clients (
  id                  uuid primary key default gen_random_uuid(),
  name                text not null,
  logo_url            text,
  industry            text,
  drive_folder_id     text,
  meta_ad_account_id  text,
  status              text not null default 'active'
                        check (status in ('active','paused','archived')),
  created_by          uuid references public.profiles(id) on delete set null,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Assets (polymorphic: video or image)
create table if not exists public.assets (
  id            uuid primary key default gen_random_uuid(),
  client_id     uuid not null references public.clients(id) on delete cascade,
  type          text not null check (type in ('video','image')),
  name          text not null,
  drive_file_id text not null,
  drive_url     text,
  thumbnail_url text,
  tags          text[] not null default '{}',
  created_by    uuid references public.profiles(id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Video clips (timestamped segments)
create table if not exists public.video_clips (
  id           uuid primary key default gen_random_uuid(),
  asset_id     uuid not null references public.assets(id) on delete cascade,
  label        text not null,
  start_time_s integer not null,
  end_time_s   integer not null,
  notes        text,
  tags         text[] not null default '{}',
  created_at   timestamptz not null default now()
);

-- Image pairs (before/after)
create table if not exists public.image_pairs (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.clients(id) on delete cascade,
  label           text,
  before_asset_id uuid not null references public.assets(id) on delete cascade,
  after_asset_id  uuid not null references public.assets(id) on delete cascade,
  created_by      uuid references public.profiles(id) on delete set null,
  created_at      timestamptz not null default now()
);

-- Creative Briefs
create table if not exists public.briefs (
  id              uuid primary key default gen_random_uuid(),
  client_id       uuid not null references public.clients(id) on delete cascade,
  title           text not null,
  objective       text,
  target_audience text,
  hook_ideas      text,
  body_copy       text,
  cta             text,
  ad_format       text check (ad_format in ('single_image','carousel','video','slideshow')),
  status          text not null default 'draft'
                    check (status in ('draft','in_review','approved','in_production','live')),
  created_by      uuid references public.profiles(id) on delete set null,
  assigned_to     uuid references public.profiles(id) on delete set null,
  due_date        date,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Brief <-> Asset join
create table if not exists public.brief_assets (
  id         uuid primary key default gen_random_uuid(),
  brief_id   uuid not null references public.briefs(id) on delete cascade,
  asset_id   uuid not null references public.assets(id) on delete cascade,
  sort_order integer not null default 0,
  unique (brief_id, asset_id)
);

-- Brief version snapshots
create table if not exists public.brief_versions (
  id          uuid primary key default gen_random_uuid(),
  brief_id    uuid not null references public.briefs(id) on delete cascade,
  version_num integer not null,
  snapshot    jsonb not null,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Brief comments
create table if not exists public.brief_comments (
  id          uuid primary key default gen_random_uuid(),
  brief_id    uuid not null references public.briefs(id) on delete cascade,
  parent_id   uuid references public.brief_comments(id) on delete cascade,
  body        text not null,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Performance records
create table if not exists public.performance_records (
  id                  uuid primary key default gen_random_uuid(),
  client_id           uuid not null references public.clients(id) on delete cascade,
  asset_id            uuid references public.assets(id) on delete set null,
  meta_ad_id          text,
  ad_name             text,
  date_start          date not null,
  date_stop           date not null,
  impressions         bigint not null default 0,
  reach               bigint not null default 0,
  frequency           numeric(8,4) default 0,
  spend               numeric(12,2) not null default 0,
  clicks              bigint not null default 0,
  ctr                 numeric(8,4) default 0,
  cpc                 numeric(12,4) default 0,
  cpm                 numeric(12,4) default 0,
  conversions         bigint not null default 0,
  cost_per_conversion numeric(12,4) default 0,
  roas                numeric(10,4) default 0,
  video_views         bigint not null default 0,
  video_p25_watched   bigint not null default 0,
  video_p50_watched   bigint not null default 0,
  video_p75_watched   bigint not null default 0,
  video_p100_watched  bigint not null default 0,
  thruplay_watched    bigint not null default 0,
  source              text not null check (source in ('meta_api','csv')),
  imported_at         timestamptz not null default now()
);

-- API Keys (Meta tokens, etc.)
create table if not exists public.api_keys (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  key_type    text not null check (key_type in ('meta_api_token')),
  value       text not null,
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);

-- Trigger: auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.email),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Trigger: updated_at timestamps
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger clients_updated_at before update on public.clients
  for each row execute function public.set_updated_at();
create trigger assets_updated_at before update on public.assets
  for each row execute function public.set_updated_at();
create trigger briefs_updated_at before update on public.briefs
  for each row execute function public.set_updated_at();
create trigger brief_comments_updated_at before update on public.brief_comments
  for each row execute function public.set_updated_at();
