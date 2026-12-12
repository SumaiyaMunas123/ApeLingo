alter table public.boards
  add column photo_publishable boolean not null default false;

create or replace view public.admin_boards
with (security_barrier = true)
as
select
  id, image_path, text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, status, source,
  safety_flag, created_at, user_id, device_id, photo_mode, photo_consent_at,
  photo_publishable
from public.boards
where public.is_admin();

revoke all privileges on public.admin_boards from public, anon, authenticated;
grant select on public.admin_boards to authenticated;
