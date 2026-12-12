alter table public.ai_usage
  add column last_call_at timestamptz;

create index ai_usage_device_last_call_idx
  on public.ai_usage (device_id, last_call_at desc)
  where last_call_at is not null;

drop function if exists public.consume_ai_call(text, integer);

create or replace function public.consume_ai_call(
  p_device_id text,
  p_daily_limit integer,
  p_cooldown_seconds integer
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_device_id text := btrim(p_device_id);
  v_day date := (timezone('utc', clock_timestamp()))::date;
  v_call_count integer;
  v_last_call_at timestamptz;
begin
  if p_daily_limit is null
    or p_daily_limit < 1
    or p_daily_limit > 1000
    or p_cooldown_seconds is null
    or p_cooldown_seconds < 0
    or p_cooldown_seconds > 3600
    or p_device_id is null
    or char_length(v_device_id) not between 1 and 128 then
    raise exception 'Invalid AI usage limit or device id';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_device_id, 0)
  );

  insert into public.ai_usage (device_id, day, call_count)
  values (v_device_id, v_day, 0)
  on conflict (device_id, day) do nothing;

  select usage.call_count
  into v_call_count
  from public.ai_usage as usage
  where usage.device_id = v_device_id
    and usage.day = v_day
  for update;

  if v_call_count >= p_daily_limit then
    return false;
  end if;

  if p_cooldown_seconds > 0 then
    select max(usage.last_call_at)
    into v_last_call_at
    from public.ai_usage as usage
    where usage.device_id = v_device_id;

    if v_last_call_at is not null
      and v_last_call_at > clock_timestamp()
        - pg_catalog.make_interval(secs => p_cooldown_seconds) then
      return false;
    end if;
  end if;

  update public.ai_usage
  set call_count = call_count + 1,
      last_call_at = clock_timestamp()
  where device_id = v_device_id
    and day = v_day;

  return true;
end;
$function$;

revoke all privileges on function
  public.consume_ai_call(text, integer, integer)
  from public, anon, authenticated;
grant execute on function
  public.consume_ai_call(text, integer, integer)
  to service_role;

update storage.buckets
set
  file_size_limit = 3145728,
  allowed_mime_types = array['image/jpeg']
where id = 'board-images';

create table public.board_uploads (
  object_path text primary key
    check (char_length(btrim(object_path)) between 1 and 200),
  device_id text not null
    check (char_length(btrim(device_id)) between 1 and 128),
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index board_uploads_expiry_idx
  on public.board_uploads (expires_at);

alter table public.board_uploads enable row level security;
revoke all privileges on table public.board_uploads
  from public, anon, authenticated;
grant all privileges on table public.board_uploads to service_role;
