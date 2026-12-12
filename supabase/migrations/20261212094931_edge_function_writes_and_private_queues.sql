alter table public.boards
  add column photo_mode text not null default 'read_only'
    check (photo_mode in ('read_only', 'contribute')),
  add column photo_consent_at timestamptz;

alter table public.boards
  add constraint boards_stored_photo_requires_consent
  check (
    image_path is null
    or (photo_mode = 'contribute' and photo_consent_at is not null)
  );

create index boards_pending_photo_retention_idx
  on public.boards (created_at)
  where status = 'pending' and image_path is not null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete restrict,
  reason text not null
    check (char_length(btrim(reason)) between 1 and 1000),
  status text not null default 'pending'
    check (status in ('pending', 'reviewed', 'resolved')),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128)
);

create table public.deletion_requests (
  id uuid primary key default gen_random_uuid(),
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128),
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  check (
    (status = 'completed' and completed_at is not null)
    or (status <> 'completed' and completed_at is null)
  )
);

create index reports_status_created_at_idx
  on public.reports (status, created_at);
create index deletion_requests_status_created_at_idx
  on public.deletion_requests (status, created_at);

create trigger reports_force_pending_status
before insert on public.reports
for each row execute function public.force_pending_status();

create trigger deletion_requests_force_pending_status
before insert on public.deletion_requests
for each row execute function public.force_pending_status();

alter table public.reports enable row level security;
alter table public.deletion_requests enable row level security;

create policy reports_admin_read
  on public.reports for select
  to authenticated
  using (public.is_admin());

create policy deletion_requests_admin_read
  on public.deletion_requests for select
  to authenticated
  using (public.is_admin());

drop policy if exists boards_insert_pending on public.boards;
drop policy if exists boards_admin_update on public.boards;
drop policy if exists suggestions_insert_pending on public.suggestions;
drop policy if exists suggestions_admin_update on public.suggestions;
drop policy if exists feedback_insert on public.feedback;
drop policy if exists consents_insert_guest on public.consents;
drop policy if exists consents_insert_authenticated on public.consents;

revoke insert, update, delete, truncate, references, trigger
  on table
    public.boards,
    public.suggestions,
    public.feedback,
    public.consents,
    public.ai_usage,
    public.reports,
    public.deletion_requests
  from public, anon, authenticated;

revoke insert (
  id, image_path, text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, status, source,
  safety_flag, created_at, user_id, device_id, photo_mode, photo_consent_at
) on public.boards from public, anon, authenticated;
revoke update (
  id, image_path, text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, status, source,
  safety_flag, created_at, user_id, device_id, photo_mode, photo_consent_at
) on public.boards from public, anon, authenticated;

revoke insert (id, board_id, text, status, created_at, device_id)
  on public.suggestions from public, anon, authenticated;
revoke update (id, board_id, text, status, created_at, device_id)
  on public.suggestions from public, anon, authenticated;

revoke insert (id, board_id, helpful, created_at, device_id)
  on public.feedback from public, anon, authenticated;
revoke insert (id, device_id, user_id, terms_version, accepted_at)
  on public.consents from public, anon, authenticated;

grant select on public.reports, public.deletion_requests to authenticated;
grant all privileges on table
  public.boards,
  public.suggestions,
  public.feedback,
  public.consents,
  public.ai_usage,
  public.reports,
  public.deletion_requests
to service_role;

create or replace view public.admin_boards
with (security_barrier = true)
as
select
  id, image_path, text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, status, source,
  safety_flag, created_at, user_id, device_id, photo_mode, photo_consent_at
from public.boards
where public.is_admin();

revoke all privileges on public.admin_boards from public, anon, authenticated;
grant select on public.admin_boards to authenticated;

create policy board_images_admin_only_read
  on storage.objects as restrictive for select
  to anon, authenticated
  using (bucket_id <> 'board-images' or public.is_admin());

create policy board_images_no_client_insert
  on storage.objects as restrictive for insert
  to anon, authenticated
  with check (bucket_id <> 'board-images');

create policy board_images_no_client_update
  on storage.objects as restrictive for update
  to anon, authenticated
  using (bucket_id <> 'board-images')
  with check (bucket_id <> 'board-images');

create policy board_images_no_client_delete
  on storage.objects as restrictive for delete
  to anon, authenticated
  using (bucket_id <> 'board-images');
