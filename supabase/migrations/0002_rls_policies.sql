-- Row-Level Security Policies

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.clients enable row level security;
alter table public.assets enable row level security;
alter table public.video_clips enable row level security;
alter table public.image_pairs enable row level security;
alter table public.briefs enable row level security;
alter table public.brief_assets enable row level security;
alter table public.brief_versions enable row level security;
alter table public.brief_comments enable row level security;
alter table public.performance_records enable row level security;
alter table public.api_keys enable row level security;

-- Helper: current user role
create or replace function public.current_user_role()
returns text language sql stable security definer as $$
  select role from public.profiles where id = auth.uid()
$$;

-- PROFILES
create policy "profiles_select_all" on public.profiles
  for select using (auth.role() = 'authenticated');

create policy "profiles_insert_own" on public.profiles
  for insert with check (id = auth.uid());

create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid());

create policy "profiles_admin_update" on public.profiles
  for update using (public.current_user_role() = 'admin');

-- CLIENTS
create policy "clients_select" on public.clients
  for select using (auth.role() = 'authenticated');

create policy "clients_insert" on public.clients
  for insert with check (public.current_user_role() in ('admin','strategist'));

create policy "clients_update" on public.clients
  for update using (public.current_user_role() in ('admin','strategist'));

create policy "clients_delete" on public.clients
  for delete using (public.current_user_role() = 'admin');

-- ASSETS
create policy "assets_select" on public.assets
  for select using (auth.role() = 'authenticated');

create policy "assets_insert" on public.assets
  for insert with check (public.current_user_role() in ('admin','strategist','editor'));

create policy "assets_update" on public.assets
  for update using (
    created_by = auth.uid()
    or public.current_user_role() in ('admin','strategist')
  );

create policy "assets_delete" on public.assets
  for delete using (
    created_by = auth.uid()
    or public.current_user_role() in ('admin','strategist')
  );

-- VIDEO CLIPS
create policy "video_clips_select" on public.video_clips
  for select using (auth.role() = 'authenticated');

create policy "video_clips_insert" on public.video_clips
  for insert with check (public.current_user_role() in ('admin','strategist','editor'));

create policy "video_clips_update" on public.video_clips
  for update using (public.current_user_role() in ('admin','strategist','editor'));

create policy "video_clips_delete" on public.video_clips
  for delete using (public.current_user_role() in ('admin','strategist','editor'));

-- IMAGE PAIRS
create policy "image_pairs_select" on public.image_pairs
  for select using (auth.role() = 'authenticated');

create policy "image_pairs_insert" on public.image_pairs
  for insert with check (public.current_user_role() in ('admin','strategist','editor'));

create policy "image_pairs_update" on public.image_pairs
  for update using (public.current_user_role() in ('admin','strategist','editor'));

create policy "image_pairs_delete" on public.image_pairs
  for delete using (public.current_user_role() in ('admin','strategist','editor'));

-- BRIEFS
create policy "briefs_select" on public.briefs
  for select using (auth.role() = 'authenticated');

create policy "briefs_insert" on public.briefs
  for insert with check (public.current_user_role() in ('admin','strategist'));

create policy "briefs_update" on public.briefs
  for update using (public.current_user_role() in ('admin','strategist'));

create policy "briefs_delete" on public.briefs
  for delete using (public.current_user_role() = 'admin');

-- BRIEF_ASSETS
create policy "brief_assets_select" on public.brief_assets
  for select using (auth.role() = 'authenticated');

create policy "brief_assets_insert" on public.brief_assets
  for insert with check (public.current_user_role() in ('admin','strategist'));

create policy "brief_assets_delete" on public.brief_assets
  for delete using (public.current_user_role() in ('admin','strategist'));

-- BRIEF VERSIONS (immutable — no update/delete)
create policy "brief_versions_select" on public.brief_versions
  for select using (auth.role() = 'authenticated');

create policy "brief_versions_insert" on public.brief_versions
  for insert with check (auth.role() = 'authenticated');

-- BRIEF COMMENTS
create policy "brief_comments_select" on public.brief_comments
  for select using (auth.role() = 'authenticated');

create policy "brief_comments_insert" on public.brief_comments
  for insert with check (auth.role() = 'authenticated');

create policy "brief_comments_update_own" on public.brief_comments
  for update using (created_by = auth.uid());

create policy "brief_comments_delete_own" on public.brief_comments
  for delete using (
    created_by = auth.uid()
    or public.current_user_role() = 'admin'
  );

-- PERFORMANCE RECORDS
create policy "performance_select" on public.performance_records
  for select using (auth.role() = 'authenticated');

create policy "performance_insert" on public.performance_records
  for insert with check (public.current_user_role() in ('admin','strategist'));

create policy "performance_delete" on public.performance_records
  for delete using (public.current_user_role() = 'admin');

-- API KEYS (admin only)
create policy "api_keys_all" on public.api_keys
  for all using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
