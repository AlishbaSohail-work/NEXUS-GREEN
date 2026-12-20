-- =====================================================================================================
-- NEXUS · GREEN database (Supabase, free plan). Version 2.
-- Run the whole file once in Supabase > SQL Editor > New query > Run. It is safe to run again.
--
-- Security model, in short:
--  * Every table has Row Level Security. A user only ever reads and writes their own rows.
--  * Nobody can read another user's phone number, field location or provider profile directly.
--    Those come only from the functions below, and only when needed (e.g. after a provider accepts).
--  * Requests are created only by send_request(), which checks the price, the provider and the limits,
--    and fills in names and distance itself. After that, a trigger allows only the next valid step
--    (sent -> accepted -> on the way -> arrived -> working -> done) by the right person.
--  * Anonymous (guest) sign-ins are refused everywhere. Keep "Allow anonymous sign-ins" OFF.
--  * No CNIC is collected. Provider selfies and complaint voice notes are in private storage.
-- =====================================================================================================

create extension if not exists pg_net;      -- lets the database ask the push function to send an alert

-- ---------- 0. Upgrade from version 1 (only does something if an old version-1 database exists) ----------
do $$ begin
  if to_regclass('public.pv_profiles') is not null and exists (select 1 from information_schema.columns where table_schema='public' and table_name='pv_profiles' and column_name='data') then
    drop table if exists public.locations, public.requests, public.pv_private, public.pv_profiles, public.providers cascade;
  end if;
end $$;

-- ---------- 1. Helpers ----------
-- true only for a real signed-in account (Google or SMS), never for an anonymous guest
create or replace function public.real_user() returns boolean language sql stable as $$
  select auth.uid() is not null and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false
$$;

create table if not exists public.admins(id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;            -- no policies: invisible to the app
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where id = auth.uid())
$$;

-- private settings for the push alerts (filled in by you, see README step 7). No policies: the app cannot read it.
create table if not exists public.app_settings(key text primary key, value text not null);
alter table public.app_settings enable row level security;

-- ---------- 2. Profiles (name, village, land, mobile, district) ----------
create table if not exists public.profiles(
  id uuid primary key references auth.users on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 4000),
  blocked boolean not null default false,
  updated_at timestamptz not null default now());
alter table public.profiles enable row level security;
drop policy if exists "own profile read" on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
drop policy if exists "own profile delete" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile insert" on public.profiles for insert to authenticated with check (id = auth.uid() and real_user());
create policy "own profile update" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "own profile delete" on public.profiles for delete to authenticated using (id = auth.uid());
revoke all on public.profiles from anon, authenticated;
grant select, delete on public.profiles to authenticated;
grant insert (id, data, updated_at), update (data, updated_at) on public.profiles to authenticated;   -- "blocked" is admin-only

-- ---------- 3. Fields (up to 10 per farmer; each has its own crop, acres, costs, season and location) ----------
create table if not exists public.fields(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text check (char_length(name) <= 30),
  lat double precision check (lat between -90 and 90),
  lon double precision check (lon between -180 and 180),
  data jsonb not null default '{}' check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 8000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index if not exists fields_owner on public.fields(owner_id, created_at);
alter table public.fields enable row level security;
drop policy if exists "own fields" on public.fields;
create policy "own fields" on public.fields for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid() and real_user());
revoke all on public.fields from anon;
create or replace function public.fields_limit() returns trigger language plpgsql as $$
begin
  if (select count(*) from fields where owner_id = new.owner_id) >= 10 then raise exception 'field limit reached'; end if;
  return new;
end $$;
drop trigger if exists fields_limit on public.fields;
create trigger fields_limit before insert on public.fields for each row execute function public.fields_limit();
-- version 1 stored one farm per user; copy it into a first field
do $$ begin
  if to_regclass('public.farms') is not null then
    insert into public.fields(owner_id, data) select f.id, f.data from public.farms f where not exists (select 1 from public.fields x where x.owner_id = f.id);
    drop table public.farms;
  end if;
end $$;

-- ---------- 4. Booking slips (the farmer's own record) ----------
create table if not exists public.bookings(
  id text primary key,
  user_id uuid not null references auth.users on delete cascade,
  data jsonb not null check (jsonb_typeof(data) = 'object' and pg_column_size(data) < 4000),
  created_at timestamptz not null default now(),
  check (id like user_id::text || ':%'));
create index if not exists bookings_user on public.bookings(user_id, created_at desc);
alter table public.bookings enable row level security;
drop policy if exists "own bookings" on public.bookings;
create policy "own bookings" on public.bookings for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and real_user());
revoke all on public.bookings from anon;

-- ---------- 5. Mandi prices (public, read-only; you add rows in the dashboard) ----------
-- crop ids: wheat rice bajra cotton moong sarson maize barseem. mandi = the exact name shown in the app, e.g. 'Rawalpindi Mandi'
create table if not exists public.mandi_prices(mandi text not null, crop text not null, price_per_kg numeric not null check (price_per_kg > 0), price_date date not null, source text, primary key (mandi, crop, price_date));
alter table public.mandi_prices enable row level security;
drop policy if exists "read prices" on public.mandi_prices;
create policy "read prices" on public.mandi_prices for select to anon, authenticated using (true);
revoke insert, update, delete on public.mandi_prices from anon, authenticated;

-- ---------- 6. Provider profiles (machine owner, truck owner, workers) ----------
-- Only the owner can read their own row. Farmers see providers only through nearby_providers(), which never returns
-- the exact base location or the phone number.
create table if not exists public.pv_profiles(
  id uuid primary key references auth.users on delete cascade,
  type text not null check (type in ('m','t','w')),
  name text not null default '' check (char_length(name) <= 40),
  name_ur text check (char_length(name_ur) <= 40),
  svc jsonb not null default '{}' check (jsonb_typeof(svc) = 'object' and pg_column_size(svc) < 3000),
  vno text not null default '' check (char_length(vno) <= 14),
  vimg text not null default '' check (vimg = '' or vimg ~ '^https://[a-z0-9.-]+/storage/v1/object/public/vehicles/[0-9a-f-]{36}/[A-Za-z0-9._-]+$'),
  team int not null default 0 check (team between 0 and 100),
  lat double precision check (lat between -90 and 90),
  lon double precision check (lon between -180 and 180),
  radius_km int not null default 25 check (radius_km between 1 and 100),
  available boolean not null default false,
  verified boolean not null default false,
  blocked boolean not null default false,
  rating numeric not null default 0,
  rated_n int not null default 0,
  selfie_path text check (selfie_path is null or selfie_path like id::text || '/%'),
  updated_at timestamptz not null default now());
alter table public.pv_profiles enable row level security;
drop policy if exists "own provider row" on public.pv_profiles;
create policy "own provider row" on public.pv_profiles for all to authenticated using (id = auth.uid()) with check (id = auth.uid() and real_user());
revoke all on public.pv_profiles from anon, authenticated;
grant select, delete on public.pv_profiles to authenticated;
grant insert (id, type, name, name_ur, svc, vno, vimg, team, lat, lon, radius_km, available, selfie_path, updated_at) on public.pv_profiles to authenticated;
grant update (type, name, name_ur, svc, vno, vimg, team, lat, lon, radius_km, available, selfie_path, updated_at) on public.pv_profiles to authenticated;
-- a new number plate or vehicle photo needs a new check by the admin
create or replace function public.pv_reverify() returns trigger language plpgsql as $$
begin
  if coalesce(current_setting('green.sys', true), '') <> '1' and (new.vno is distinct from old.vno or new.vimg is distinct from old.vimg or new.type is distinct from old.type) then new.verified := false; end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists pv_reverify on public.pv_profiles;
create trigger pv_reverify before update on public.pv_profiles for each row execute function public.pv_reverify();

-- ---------- 7. Requests (bookings between a farmer and a provider) ----------
create table if not exists public.requests(
  id uuid primary key default gen_random_uuid(),
  farmer_id uuid not null references auth.users on delete cascade,
  provider_id uuid not null references auth.users on delete cascade,
  field_id uuid references public.fields on delete set null,
  grp text not null check (char_length(grp) <= 40),
  status text not null default 'sent' check (status in ('sent','counter','accepted','declined','cancelled','expired','rejected','onway','arrived','working','done','paid')),
  service text not null, unit text not null check (unit in ('hour','acre','trip','day')),
  qty numeric not null check (qty > 0 and qty <= 1000),
  rate numeric not null check (rate > 0 and rate <= 1000000),
  list_rate numeric not null,
  counter numeric check (counter > 0 and counter <= 1000000),
  final_qty numeric check (final_qty > 0 and final_qty <= 1000),
  final_amount numeric,
  date date not null, time text not null check (time in ('now','07','09','14')),
  km numeric not null default 0,
  at jsonb not null default '{}',
  data jsonb not null default '{}',
  farmer_paid boolean not null default false,
  provider_paid boolean not null default false,
  farmer_hidden boolean not null default false,
  farmer_rating int check (farmer_rating between 1 and 5),
  provider_rating int check (provider_rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now());
create index if not exists requests_farmer on public.requests(farmer_id, created_at desc);
create index if not exists requests_provider on public.requests(provider_id, created_at desc);
create unique index if not exists requests_one_open on public.requests(farmer_id, provider_id, grp) where status in ('sent','counter');
alter table public.requests enable row level security;
drop policy if exists "my requests" on public.requests;
drop policy if exists "my requests update" on public.requests;
create policy "my requests" on public.requests for select to authenticated using (auth.uid() in (farmer_id, provider_id));
create policy "my requests update" on public.requests for update to authenticated using (auth.uid() in (farmer_id, provider_id) and real_user());
revoke all on public.requests from anon, authenticated;
grant select on public.requests to authenticated;
grant update (status, counter, final_qty, farmer_paid, provider_paid, farmer_hidden) on public.requests to authenticated;   -- no insert: only send_request()

-- the farmer's exact field location for a request: never readable directly
create table if not exists public.request_private(request_id uuid primary key references public.requests on delete cascade, lat double precision not null, lon double precision not null);
alter table public.request_private enable row level security;
revoke all on public.request_private from anon, authenticated;

-- Who may change what. Only the next valid step, by the right person; prices are fixed by the server.
create or replace function public.req_guard() returns trigger language plpgsql as $$
declare me uuid := auth.uid(); farmer boolean; provider boolean;
begin
  if coalesce(current_setting('green.sys', true), '') = '1' then new.updated_at := now(); return new; end if;
  farmer := me = old.farmer_id; provider := me = old.provider_id;
  -- these can never be changed from the app (column grants block them too; this is a second lock)
  if (new.farmer_id, new.provider_id, new.grp, new.service, new.unit, new.qty, new.rate, new.list_rate, new.date, new.time, new.km, new.data, new.field_id, new.created_at)
     is distinct from (old.farmer_id, old.provider_id, old.grp, old.service, old.unit, old.qty, old.rate, old.list_rate, old.date, old.time, old.km, old.data, old.field_id, old.created_at)
     or new.farmer_rating is distinct from old.farmer_rating or new.provider_rating is distinct from old.provider_rating or new.final_amount is distinct from old.final_amount or new.at is distinct from old.at
  then raise exception 'locked fields'; end if;
  if new.counter is distinct from old.counter and not (provider and old.status = 'sent' and new.status = 'counter') then raise exception 'counter not allowed'; end if;
  if new.final_qty is distinct from old.final_qty and not (provider and old.status = 'working' and new.status = 'done') then raise exception 'final quantity not allowed'; end if;
  if new.farmer_paid is distinct from old.farmer_paid and not (farmer and new.farmer_paid and old.status in ('done','paid')) then raise exception 'not allowed'; end if;
  if new.provider_paid is distinct from old.provider_paid and not (provider and new.provider_paid and old.status in ('done','paid')) then raise exception 'not allowed'; end if;
  if new.farmer_hidden is distinct from old.farmer_hidden and not farmer then raise exception 'not allowed'; end if;
  if new.status <> old.status then
    if not ((farmer and (
          (old.status in ('sent','counter') and new.status in ('cancelled','expired'))
       or (old.status = 'counter' and new.status in ('accepted','rejected'))
       or (old.status in ('accepted','onway') and new.status = 'cancelled')))
     or (provider and (
          (old.status = 'sent' and new.status in ('accepted','declined','counter'))
       or (old.status = 'accepted' and new.status in ('onway','cancelled'))
       or (old.status = 'onway' and new.status = 'arrived')
       or (old.status = 'arrived' and new.status = 'working')
       or (old.status = 'working' and new.status = 'done'))))
    then raise exception 'status change % -> % not allowed', old.status, new.status; end if;
    if new.status = 'counter' and new.counter is null then raise exception 'counter needs a price'; end if;
    if old.status = 'counter' and new.status = 'accepted' then new.rate := old.counter; end if;
    if new.status = 'done' then new.final_qty := coalesce(new.final_qty, old.qty); new.final_amount := round(new.final_qty * new.rate); end if;
    new.at := old.at || jsonb_build_object(new.status, now());
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists req_guard on public.requests;
create trigger req_guard before update on public.requests for each row execute function public.req_guard();

-- When one provider is accepted, the farmer's other waiting requests in the same booking are cancelled.
create or replace function public.req_accepted() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'accepted' and old.status <> 'accepted' then
    perform set_config('green.sys', '1', true);
    update requests set status = 'cancelled', at = at || jsonb_build_object('cancelled', now())
      where grp = new.grp and farmer_id = new.farmer_id and id <> new.id and status in ('sent','counter');
    perform set_config('green.sys', '', true);
  end if;
  return null;
end $$;
drop trigger if exists req_accepted on public.requests;
create trigger req_accepted after update on public.requests for each row execute function public.req_accepted();

create or replace function public.km_between(a_lat float8, a_lon float8, b_lat float8, b_lon float8) returns numeric language sql immutable as $$
  select round((12742 * asin(sqrt(power(sin(radians(b_lat - a_lat) / 2), 2) + cos(radians(a_lat)) * cos(radians(b_lat)) * power(sin(radians(b_lon - a_lon) / 2), 2))) * 1.3)::numeric, 1)
$$;

-- The only way to create a request. Checks everything and builds the names and prices itself.
create or replace function public.send_request(p_provider uuid, p_service text, p_field uuid, p_grp text, p_qty numeric, p_rate numeric, p_date date, p_time text,
  p_lat float8, p_lon float8, p_crop text default '', p_route text default '') returns setof public.requests
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); pr pv_profiles; fp profiles; s jsonb; list numeric; u text; d numeric; r requests;
begin
  if not real_user() then raise exception 'sign in first'; end if;
  select * into fp from profiles where id = me;
  if not found or fp.blocked then raise exception 'not allowed'; end if;
  select * into pr from pv_profiles where id = p_provider and available and not blocked and lat is not null;
  if not found or p_provider = me then raise exception 'provider not available'; end if;
  s := pr.svc -> p_service; u := s->>'u'; list := nullif(s->>'r', '')::numeric;
  if s is null or u not in ('hour','acre','trip','day') or list is null or list <= 0 then raise exception 'service not offered'; end if;
  if p_qty is null or p_qty <= 0 or p_qty > 1000 then raise exception 'bad quantity'; end if;
  if p_rate is null or p_rate < list * 0.3 or p_rate > list * 2 then raise exception 'bad price'; end if;
  if p_date is null or p_date < (now() at time zone 'Asia/Karachi')::date or p_date > (now() at time zone 'Asia/Karachi')::date + 14 then raise exception 'bad date'; end if;
  if p_time not in ('now','07','09','14') then raise exception 'bad time'; end if;
  if p_lat is null or p_lon is null or p_lat not between 23 and 37.5 or p_lon not between 60 and 78 then raise exception 'location outside Pakistan'; end if;
  if p_field is not null and not exists (select 1 from fields where id = p_field and owner_id = me) then raise exception 'bad field'; end if;
  if (select count(*) from requests where farmer_id = me and status in ('sent','counter')) >= 10 then raise exception 'open request limit'; end if;
  if (select count(*) from requests where farmer_id = me and created_at > now() - interval '1 hour') >= 30 then raise exception 'too many requests, limit'; end if;
  d := km_between(p_lat, p_lon, pr.lat, pr.lon);
  if d > pr.radius_km * 1.3 + 10 then raise exception 'provider too far'; end if;
  insert into requests(farmer_id, provider_id, field_id, grp, service, unit, qty, rate, list_rate, date, time, km, at, data)
  values (me, p_provider, p_field, left(p_grp, 40), p_service, u, p_qty, p_rate, list, p_date, p_time, greatest(d, 1),
    jsonb_build_object('sent', now()),
    jsonb_build_object(
      'p', jsonb_build_object('t', pr.type, 'n', pr.name, 'u', coalesce(pr.name_ur, ''), 'svc', p_service, 'unit', u, 'vno', pr.vno, 'vimg', pr.vimg, 'ver', pr.verified, 'rt', pr.rating, 'jobs', pr.rated_n, 'team', pr.team),
      'f', jsonb_build_object('n', left(coalesce(fp.data->>'name', ''), 40), 'village', left(coalesce(fp.data->>'village', ''), 40)),
      'crop', case when p_crop in ('wheat','rice','bajra','cotton','moong','sarson','maize','barseem','empty') then p_crop else '' end,
      'route', left(coalesce(p_route, ''), 80)))
  returning * into r;
  insert into request_private values (r.id, p_lat, p_lon);
  return next r;
end $$;
revoke execute on function public.send_request(uuid, text, uuid, text, numeric, numeric, date, text, float8, float8, text, text) from public, anon;
grant execute on function public.send_request(uuid, text, uuid, text, numeric, numeric, date, text, float8, float8, text, text) to authenticated;

-- Phone numbers and the field pin, only when the other side needs them:
--  * farmer: the provider's phone for live requests (to call before or after acceptance)
--  * provider: the farmer's phone and exact pin only after accepting; before that a rough location (about 1 km)
create or replace function public.my_contacts() returns table(request_id uuid, phone text, lat float8, lon float8)
language sql stable security definer set search_path = public as $$
  select r.id, left(p.data->>'mobile', 16), q.lat, q.lon
    from requests r left join profiles p on p.id = r.provider_id left join request_private q on q.request_id = r.id
   where r.farmer_id = auth.uid() and real_user() and r.status not in ('cancelled','expired','declined','rejected') and r.updated_at > now() - interval '3 days'
  union all
  select r.id,
         case when r.status in ('accepted','onway','arrived','working','done','paid') then left(p.data->>'mobile', 16) end,
         case when r.status in ('accepted','onway','arrived','working','done','paid') then q.lat else round(q.lat::numeric, 2)::float8 end,
         case when r.status in ('accepted','onway','arrived','working','done','paid') then q.lon else round(q.lon::numeric, 2)::float8 end
    from requests r left join profiles p on p.id = r.farmer_id left join request_private q on q.request_id = r.id
   where r.provider_id = auth.uid() and real_user() and r.status not in ('cancelled','expired','declined','rejected') and r.updated_at > now() - interval '3 days'
$$;
revoke execute on function public.my_contacts() from public, anon;
grant execute on function public.my_contacts() to authenticated;

-- Providers near a point: public details and distance only. Available today, within their own service radius.
create or replace function public.nearby_providers(p_lat float8, p_lon float8)
returns table(id uuid, type text, name text, name_ur text, svc jsonb, vno text, vimg text, team int, verified boolean, rating numeric, rated_n int, km numeric)
language sql stable security definer set search_path = public as $$
  select x.id, x.type, x.name, x.name_ur, x.svc, x.vno, x.vimg, x.team, x.verified, x.rating, x.rated_n, x.km from (
    select v.id, v.type, v.name, v.name_ur, v.svc, v.vno, v.vimg, v.team, v.verified, v.rating, v.rated_n, km_between(p_lat, p_lon, v.lat, v.lon) as km, v.radius_km
      from pv_profiles v
     where real_user() and v.available and not v.blocked and v.lat is not null and v.id <> auth.uid() and v.updated_at > now() - interval '3 days'
       and v.lat between p_lat - 1.5 and p_lat + 1.5 and v.lon between p_lon - 1.5 and p_lon + 1.5) x
  where x.km <= x.radius_km * 1.3 + 10
  order by x.verified desc, x.km limit 30
$$;
revoke execute on function public.nearby_providers(float8, float8) from public, anon;
grant execute on function public.nearby_providers(float8, float8) to authenticated;

-- Ratings: once per finished job, by each side.
create or replace function public.rate_provider(req uuid, stars int) returns void language plpgsql security definer set search_path = public as $$
declare r requests;
begin
  select * into r from requests where id = req and farmer_id = auth.uid() and status in ('done','paid') and farmer_rating is null for update;
  if not found or stars < 1 or stars > 5 or not real_user() then raise exception 'not allowed'; end if;
  perform set_config('green.sys', '1', true);
  update requests set farmer_rating = stars where id = req;
  update pv_profiles set rating = round(((rating * rated_n) + stars)::numeric / (rated_n + 1), 2), rated_n = rated_n + 1 where id = r.provider_id;
  perform set_config('green.sys', '', true);
end $$;
create or replace function public.rate_farmer(req uuid, stars int) returns void language plpgsql security definer set search_path = public as $$
begin
  if stars < 1 or stars > 5 or not real_user() then raise exception 'not allowed'; end if;
  perform set_config('green.sys', '1', true);
  update requests set provider_rating = stars where id = req and provider_id = auth.uid() and status in ('done','paid') and provider_rating is null;
  if not found then raise exception 'not allowed'; end if;
  perform set_config('green.sys', '', true);
end $$;
revoke execute on function public.rate_provider(uuid, int), public.rate_farmer(uuid, int) from public, anon;
grant execute on function public.rate_provider(uuid, int), public.rate_farmer(uuid, int) to authenticated;

-- ---------- 8. Live location of a provider on the way ----------
create table if not exists public.locations(
  request_id uuid primary key references public.requests on delete cascade,
  lat double precision not null check (lat between -90 and 90), lon double precision not null check (lon between -180 and 180),
  at timestamptz not null default now());
alter table public.locations enable row level security;
drop policy if exists "see trip location" on public.locations;
drop policy if exists "provider sends location" on public.locations;
drop policy if exists "provider updates location" on public.locations;
create policy "see trip location" on public.locations for select to authenticated using (exists (select 1 from requests r where r.id = request_id and auth.uid() in (r.farmer_id, r.provider_id) and r.status in ('onway','arrived','working')));
create policy "provider sends location" on public.locations for insert to authenticated with check (exists (select 1 from requests r where r.id = request_id and r.provider_id = auth.uid() and r.status in ('onway','arrived')));
create policy "provider updates location" on public.locations for update to authenticated using (exists (select 1 from requests r where r.id = request_id and r.provider_id = auth.uid() and r.status in ('onway','arrived')));
revoke all on public.locations from anon;
revoke delete, truncate on public.locations from authenticated;

-- ---------- 9. Problem reports (with an optional voice note in private storage) ----------
create table if not exists public.reports(
  id bigint generated always as identity primary key,
  reporter uuid references auth.users on delete set null default auth.uid(),
  request_id uuid references public.requests on delete set null,
  reason text not null check (reason in ('noshow','late','rate','rude','damage','unsafe','other')),
  note text check (char_length(note) <= 500),
  audio_path text,
  status text not null default 'new' check (status in ('new','checking','closed')),
  created_at timestamptz not null default now());
alter table public.reports enable row level security;
drop policy if exists "own reports" on public.reports;
drop policy if exists "admin reports" on public.reports;
create policy "own reports" on public.reports for select to authenticated using (reporter = auth.uid());
create policy "admin reports" on public.reports for all to authenticated using (is_admin()) with check (is_admin());
revoke all on public.reports from anon;
revoke insert, update, delete on public.reports from authenticated;
create or replace function public.file_report(p_request uuid, p_reason text, p_note text, p_audio text) returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if not real_user() then raise exception 'sign in first'; end if;
  if (select count(*) from reports where reporter = me and created_at > now() - interval '1 day') >= 3 then raise exception 'report limit'; end if;
  if p_request is not null and not exists (select 1 from requests where id = p_request and me in (farmer_id, provider_id)) then raise exception 'not your request'; end if;
  if p_audio is not null and p_audio !~ ('^' || me::text || '/[0-9]+\.(webm|m4a)$') then raise exception 'bad audio path'; end if;
  insert into reports(reporter, request_id, reason, note, audio_path) values (me, p_request, p_reason, left(coalesce(p_note, ''), 500), p_audio);
end $$;
revoke execute on function public.file_report(uuid, text, text, text) from public, anon;
grant execute on function public.file_report(uuid, text, text, text) to authenticated;

-- ---------- 10. Alerts when the app is closed (Web Push) ----------
create table if not exists public.push_subscriptions(
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) < 1000),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  p256dh text not null check (char_length(p256dh) < 200), auth text not null check (char_length(auth) < 100),
  lang text not null default 'ur' check (lang in ('en','ru','ur','pa')),
  created_at timestamptz not null default now());
alter table public.push_subscriptions enable row level security;
drop policy if exists "own push" on public.push_subscriptions;
create policy "own push" on public.push_subscriptions for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and real_user());
revoke all on public.push_subscriptions from anon;

-- After each change of a request, ask the "push" edge function to alert the other person (if push is set up).
create or replace function public.req_push() returns trigger language plpgsql security definer set search_path = public as $$
declare url text; secret text; who uuid; me uuid := auth.uid();
begin
  select value into url from app_settings where key = 'push_url';
  select value into secret from app_settings where key = 'push_secret';
  if url is null or secret is null then return null; end if;
  if tg_op = 'INSERT' then who := new.provider_id;
  elsif new.status is distinct from old.status then who := case when me = new.provider_id then new.farmer_id when me = new.farmer_id then new.provider_id else new.farmer_id end;
  else return null; end if;
  if not exists (select 1 from push_subscriptions where user_id = who) then return null; end if;
  perform net.http_post(url := url, headers := jsonb_build_object('Content-Type', 'application/json', 'x-push-secret', secret),
    body := jsonb_build_object('user_id', who, 'status', new.status, 'request_id', new.id, 'to', case when who = new.farmer_id then 'farmer' else 'provider' end, 'name', case when who = new.farmer_id then new.data->'p'->>'n' else new.data->'f'->>'n' end));
  return null;
end $$;
drop trigger if exists req_push on public.requests;
create trigger req_push after insert or update on public.requests for each row execute function public.req_push();

-- ---------- 11. Files: vehicle photos (public), selfies and voice notes (private) ----------
insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types) values
  ('vehicles', 'vehicles', true, 1048576, array['image/jpeg']),
  ('selfies', 'selfies', false, 1048576, array['image/jpeg']),
  ('reports', 'reports', false, 1572864, array['audio/webm','audio/mp4','audio/ogg'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "own vehicle photos" on storage.objects;
drop policy if exists "own selfies" on storage.objects;
drop policy if exists "upload voice notes" on storage.objects;
drop policy if exists "admin reads private files" on storage.objects;
-- each user writes only inside a folder named with their own id
create policy "own vehicle photos" on storage.objects for all to authenticated
  using (bucket_id = 'vehicles' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'vehicles' and (storage.foldername(name))[1] = auth.uid()::text and public.real_user());
create policy "own selfies" on storage.objects for all to authenticated
  using (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'selfies' and (storage.foldername(name))[1] = auth.uid()::text and public.real_user());
create policy "upload voice notes" on storage.objects for insert to authenticated
  with check (bucket_id = 'reports' and (storage.foldername(name))[1] = auth.uid()::text and public.real_user());
create policy "admin reads private files" on storage.objects for select to authenticated
  using (bucket_id in ('selfies','reports') and public.is_admin());

-- ---------- 12. Live updates (Realtime) ----------
do $$ begin
  begin alter publication supabase_realtime add table public.requests; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.locations; exception when duplicate_object then null; end;
end $$;

-- ---------- 13. Admin tasks (run by hand in the SQL editor) ----------
-- make yourself admin (after you sign in once):   insert into admins select id from auth.users where email = 'you@example.com';
-- verify a provider after checking their selfie:  update pv_profiles set verified = true where id = '...';
-- block a user:                                   update profiles set blocked = true where id = '...'; update pv_profiles set blocked = true, available = false where id = '...';
-- add a mandi price:                              insert into mandi_prices values ('Rawalpindi Mandi','wheat',100,'2026-12-20','PAMRA / AMIS');
