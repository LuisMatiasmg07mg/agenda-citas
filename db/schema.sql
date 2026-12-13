-- Esquema de Agenda Citas (PostgreSQL 14+)
create extension if not exists btree_gist;

create table if not exists bookings (
  id            uuid primary key default gen_random_uuid(),
  service_id    text        not null,
  date          date        not null,
  start_time    time        not null,
  end_time      time        not null,
  customer_name text        not null,
  email         text        not null,
  phone         text        not null,
  notes         text        not null default '',
  status        text        not null default 'confirmed' check (status in ('confirmed', 'cancelled')),
  created_at    timestamptz not null default now(),
  check (end_time > start_time)
);

-- La base de datos impide que dos reservas confirmadas se crucen, incluso con solicitudes simultáneas.
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'no_overlap') then
    alter table bookings add constraint no_overlap exclude using gist (
      tsrange(date + start_time, date + end_time) with &&
    ) where (status = 'confirmed');
  end if;
end $$;

create index if not exists bookings_date_idx on bookings (date);
