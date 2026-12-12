create schema if not exists extensions;
create extension if not exists pg_trgm with schema extensions;

create table public.boards (
  id uuid primary key default gen_random_uuid(),
  image_path text,
  text_original text not null
    check (char_length(btrim(text_original)) between 1 and 5000),
  text_language text not null
    check (text_language in ('si', 'en')),
  meaning_ta text not null
    check (char_length(btrim(meaning_ta)) between 1 and 10000),
  meaning_en text not null
    check (char_length(btrim(meaning_en)) between 1 and 10000),
  spoken_name_ta text
    check (spoken_name_ta is null or char_length(btrim(spoken_name_ta)) between 1 and 200),
  spoken_name_en text
    check (spoken_name_en is null or char_length(btrim(spoken_name_en)) between 1 and 200),
  also_called text[] not null default '{}'
    check (cardinality(also_called) <= 20),
  area text
    check (area is null or char_length(btrim(area)) between 1 and 200),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected')),
  source text not null
    check (source in ('photo', 'typed')),
  safety_flag text
    check (safety_flag is null or safety_flag in ('face', 'number_plate', 'other')),
  created_at timestamptz not null default now(),
  user_id uuid references auth.users (id) on delete set null,
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128)
);

create table public.suggestions (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete restrict,
  text text not null
    check (char_length(btrim(text)) between 1 and 2000),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  created_at timestamptz not null default now(),
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128)
);

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete restrict,
  helpful boolean not null,
  created_at timestamptz not null default now(),
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128),
  constraint feedback_one_vote_per_device unique (board_id, device_id)
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128),
  user_id uuid references auth.users (id) on delete set null,
  terms_version text not null
    check (char_length(btrim(terms_version)) between 1 and 50),
  accepted_at timestamptz not null default now()
);

create table public.ai_usage (
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128),
  day date not null default (timezone('utc', now()))::date,
  call_count integer not null default 0 check (call_count >= 0),
  primary key (device_id, day)
);

create index boards_status_created_at_idx
  on public.boards (status, created_at desc);
create index boards_verified_text_trgm_idx
  on public.boards using gin (text_original extensions.gin_trgm_ops)
  where status = 'verified';
create index suggestions_board_id_created_at_idx
  on public.suggestions (board_id, created_at desc);

grant usage on schema public to anon, authenticated, service_role;

create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $function$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$function$;

create or replace function public.force_pending_status()
returns trigger
language plpgsql
set search_path = ''
as $function$
begin
  new.status := 'pending';
  return new;
end;
$function$;

create trigger boards_force_pending_status
before insert on public.boards
for each row execute function public.force_pending_status();

create trigger suggestions_force_pending_status
before insert on public.suggestions
for each row execute function public.force_pending_status();

create or replace function public.consume_ai_call(
  p_device_id text,
  p_daily_limit integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
begin
  if p_daily_limit is null
    or p_daily_limit < 1
    or p_device_id is null
    or char_length(btrim(p_device_id)) not between 1 and 128 then
    raise exception 'Invalid AI usage limit or device id';
  end if;

  insert into public.ai_usage (device_id, call_count)
  values (btrim(p_device_id), 1)
  on conflict (device_id, day) do update
  set call_count = public.ai_usage.call_count + 1
  where public.ai_usage.call_count < p_daily_limit;

  return found;
end;
$function$;

revoke all privileges on function public.consume_ai_call(text, integer)
  from public, anon, authenticated;
grant execute on function public.consume_ai_call(text, integer)
  to service_role;

alter table public.boards enable row level security;
alter table public.suggestions enable row level security;
alter table public.feedback enable row level security;
alter table public.consents enable row level security;
alter table public.ai_usage enable row level security;

create policy boards_read_verified
  on public.boards for select
  to anon, authenticated
  using (status = 'verified');

create policy boards_admin_read_all
  on public.boards for select
  to authenticated
  using (public.is_admin());

create policy boards_insert_pending
  on public.boards for insert
  to anon, authenticated
  with check (status = 'pending');

create policy boards_admin_update
  on public.boards for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy suggestions_admin_read
  on public.suggestions for select
  to authenticated
  using (public.is_admin());

create policy suggestions_insert_pending
  on public.suggestions for insert
  to anon, authenticated
  with check (status = 'pending');

create policy suggestions_admin_update
  on public.suggestions for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy feedback_admin_read
  on public.feedback for select
  to authenticated
  using (public.is_admin());

create policy feedback_insert
  on public.feedback for insert
  to anon, authenticated
  with check (
    exists (
      select 1
      from public.boards
      where boards.id = feedback.board_id
        and boards.status = 'verified'
    )
  );

create policy consents_insert_guest
  on public.consents for insert
  to anon
  with check (user_id is null);

create policy consents_insert_authenticated
  on public.consents for insert
  to authenticated
  with check (user_id is null or user_id = (select auth.uid()));

create policy ai_usage_service_role_all
  on public.ai_usage for all
  to service_role
  using (true)
  with check (true);

revoke all privileges on table
  public.boards,
  public.suggestions,
  public.feedback,
  public.consents,
  public.ai_usage
from public, anon, authenticated;

grant select (
  id, text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, status, source, created_at
) on public.boards to anon, authenticated;
grant insert (
  text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area, source, device_id
) on public.boards to anon, authenticated;
grant update (
  text_original, text_language, meaning_ta, meaning_en,
  spoken_name_ta, spoken_name_en, also_called, area,
  status, source, safety_flag, image_path
) on public.boards to authenticated;

grant select (id, board_id, text, status, created_at)
  on public.suggestions to authenticated;
grant insert (board_id, text, device_id)
  on public.suggestions to anon, authenticated;
grant update (text, status)
  on public.suggestions to authenticated;

grant select (id, board_id, helpful, created_at)
  on public.feedback to authenticated;
grant insert (board_id, helpful, device_id)
  on public.feedback to anon, authenticated;

grant insert (device_id, user_id, terms_version)
  on public.consents to anon, authenticated;

grant all privileges on table public.ai_usage to service_role;

create view public.admin_boards
with (security_barrier = true)
as
select *
from public.boards
where public.is_admin();

revoke all privileges on public.admin_boards from public, anon, authenticated;
grant select on public.admin_boards to authenticated;

insert into storage.buckets (id, name, public)
values ('board-images', 'board-images', false)
on conflict (id) do update set public = false;

create policy board_images_admin_read
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'board-images'
    and public.is_admin()
  );
