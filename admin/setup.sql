-- Laal Panda: visitor counts and enquiries. Paste all of this into the Supabase SQL editor and press Run.
create table if not exists lp_events (id bigint generated always as identity primary key, at timestamptz not null default now(), visitor text not null, visit text not null, kind text not null, name text, n int default 0, source text, device text, place text);
create index if not exists lp_events_at on lp_events (at);
create table if not exists lp_enquiries (id bigint generated always as identity primary key, at timestamptz not null default now(), data jsonb not null, status text not null default 'new');
create table if not exists lp_admin (one int primary key default 1 check (one = 1), hash text not null);
alter table lp_events enable row level security;
alter table lp_enquiries enable row level security;
alter table lp_admin enable row level security;
revoke all on lp_events, lp_enquiries, lp_admin from anon, authenticated;
insert into lp_admin (one, hash) values (1, '__HASH__') on conflict (one) do update set hash = excluded.hash;

create or replace function lp_ok(k text) returns void language plpgsql security definer set search_path = public as $$
begin if not exists (select 1 from lp_admin where hash = encode(sha256(convert_to(coalesce(k,''), 'UTF8')), 'hex')) then raise exception 'wrong key'; end if; end $$;

create or replace function lp_track(b jsonb, e jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if jsonb_typeof(e) <> 'array' or jsonb_array_length(e) > 40 or coalesce(length(b->>'visitor'), 0) < 6 then return; end if;
  if (select count(*) from lp_events where at > now() - interval '1 minute') > 3000 then return; end if;
  insert into lp_events (visitor, visit, kind, name, n, source, device, place)
  select left(b->>'visitor', 40), left(coalesce(b->>'visit',''), 40), x->>'kind', left(x->>'name', 80), case when x->>'n' ~ '^\d{1,4}$' then (x->>'n')::int else 0 end, left(b->>'source', 60), left(b->>'device', 12), left(b->>'place', 40)
  from jsonb_array_elements(e) x where x->>'kind' in ('view', 'section', 'click', 'time');
end $$;

create or replace function lp_enquire(d jsonb) returns void language plpgsql security definer set search_path = public as $$
begin
  if length(d::text) > 8000 then raise exception 'too long'; end if;
  if (select count(*) from lp_enquiries where at > now() - interval '10 minutes') > 60 then raise exception 'busy'; end if;
  insert into lp_enquiries (data) values (d);
end $$;

create or replace function lp_report(k text, days int) returns jsonb language plpgsql security definer set search_path = public as $$
declare a timestamptz := (date_trunc('day', now() at time zone 'Asia/Kolkata') - make_interval(days => greatest(days, 1) - 1)) at time zone 'Asia/Kolkata'; p timestamptz := a - make_interval(days => greatest(days, 1)); r jsonb;
begin
  perform lp_ok(k);
  select jsonb_build_object(
    'live', (select count(distinct visitor) from lp_events where at > now() - interval '5 minutes'),
    'now', (select jsonb_build_object('visitors', count(distinct visitor), 'visits', count(distinct visit), 'views', count(*) filter (where kind = 'view'), 'fresh', count(distinct visitor) filter (where kind = 'view' and name = 'new'), 'clicks', count(*) filter (where kind = 'click'), 'secs', coalesce(sum(n) filter (where kind = 'time'), 0)) from lp_events where at >= a),
    'before', (select jsonb_build_object('visitors', count(distinct visitor), 'visits', count(distinct visit), 'views', count(*) filter (where kind = 'view'), 'clicks', count(*) filter (where kind = 'click'), 'secs', coalesce(sum(n) filter (where kind = 'time'), 0)) from lp_events where at >= p and at < a),
    'enquiries', (select count(*) from lp_enquiries where at >= a), 'enquiriesBefore', (select count(*) from lp_enquiries where at >= p and at < a),
    'days', (select coalesce(jsonb_agg(jsonb_build_object('d', g.d, 'visitors', coalesce(x.v, 0), 'visits', coalesce(x.s, 0), 'views', coalesce(x.w, 0)) order by g.d), '[]') from (select (a at time zone 'Asia/Kolkata')::date + i as d from generate_series(0, greatest(days, 1) - 1) i) g left join (select (at at time zone 'Asia/Kolkata')::date d, count(distinct visitor) v, count(distinct visit) s, count(*) filter (where kind = 'view') w from lp_events where at >= a group by 1) x on x.d = g.d),
    'sources', (select coalesce(jsonb_agg(jsonb_build_array(z.k, z.c)), '[]') from (select source k, count(distinct visit) c from lp_events where at >= a group by 1 order by 2 desc limit 10) z),
    'devices', (select coalesce(jsonb_agg(jsonb_build_array(z.k, z.c)), '[]') from (select device k, count(distinct visit) c from lp_events where at >= a group by 1 order by 2 desc) z),
    'places', (select coalesce(jsonb_agg(jsonb_build_array(z.k, z.c)), '[]') from (select place k, count(distinct visit) c from lp_events where at >= a group by 1 order by 2 desc limit 10) z),
    'sections', (select coalesce(jsonb_agg(jsonb_build_array(z.k, z.c)), '[]') from (select name k, count(distinct visit) c from lp_events where at >= a and kind = 'section' group by 1 order by 2 desc limit 40) z),
    'clicks', (select coalesce(jsonb_agg(jsonb_build_array(z.k, z.c)), '[]') from (select name k, count(*) c from lp_events where at >= a and kind = 'click' group by 1 order by 2 desc limit 15) z),
    'hours', (select coalesce(jsonb_agg(jsonb_build_array(h, coalesce(z.c, 0)) order by h), '[]') from generate_series(0, 23) h left join (select extract(hour from at at time zone 'Asia/Kolkata')::int hh, count(distinct visit) c from lp_events where at >= a group by 1) z on z.hh = h)
  ) into r; return r;
end $$;

create or replace function lp_inbox(k text) returns jsonb language plpgsql security definer set search_path = public as $$
begin perform lp_ok(k); return (select coalesce(jsonb_agg(to_jsonb(q) order by q.id desc), '[]') from (select * from lp_enquiries order by id desc limit 500) q); end $$;
create or replace function lp_mark(k text, i bigint, s text) returns void language plpgsql security definer set search_path = public as $$
begin perform lp_ok(k); if s = 'delete' then delete from lp_enquiries where id = i; else update lp_enquiries set status = left(s, 20) where id = i; end if; end $$;

revoke execute on function lp_ok(text) from public, anon, authenticated;
grant execute on function lp_track(jsonb, jsonb), lp_enquire(jsonb), lp_report(text, int), lp_inbox(text), lp_mark(text, bigint, text) to anon, authenticated;
notify pgrst, 'reload schema';
