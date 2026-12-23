begin;

create schema if not exists extensions;
create extension if not exists btree_gist with schema extensions;
set local search_path = pg_catalog, extensions, public;
create schema kampuskopru_private;
revoke all on schema kampuskopru_private from public, anon, authenticated;
grant usage on schema kampuskopru_private to authenticated;

create type public.kampus_role as enum ('student', 'alumni', 'admin');
create type public.kampus_publication as enum ('draft', 'published', 'archived');
create type public.kampus_opportunity_type as enum ('internship', 'job', 'case_study');
create type public.kampus_appointment_status as enum ('pending', 'confirmed', 'rejected', 'cancelled', 'completed');
create type public.kampus_application_status as enum ('submitted', 'reviewed', 'withdrawn');
create type public.kampus_registration_status as enum ('registered', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 100),
  role public.kampus_role not null,
  department text not null check (length(btrim(department)) between 2 and 120),
  class text check (class in ('Preparatory','1','2','3','4','5','6','Graduate')),
  graduation_year smallint check (graduation_year between 1950 and 2200),
  skills text[] not null default '{}' check (cardinality(skills) <= 30),
  interests text[] not null default '{}' check (cardinality(interests) <= 30),
  phone text check (length(phone) <= 32),
  bio text check (length(bio) <= 1000),
  cv text check (length(cv) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (role = 'student' or class is null)
);

-- This table contains directory-safe fields only. Account email stays in Auth.
create table public.alumni_profiles (
  id uuid primary key references public.profiles(id) on delete cascade,
  company text check (length(company) <= 120),
  job_title text check (length(job_title) <= 120),
  city text check (length(city) <= 80),
  industry text check (length(industry) <= 80),
  is_visible boolean not null default false,
  mentoring_enabled boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index kampus_alumni_directory on public.alumni_profiles(city, industry) where is_visible;

create table public.mentoring_availability (
  id uuid primary key default gen_random_uuid(),
  alumni_id uuid not null references public.alumni_profiles(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  check (ends_at - starts_at between interval '15 minutes' and interval '20 minutes'),
  unique (id, alumni_id, starts_at, ends_at),
  exclude using gist (alumni_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
);
create index kampus_availability_upcoming on public.mentoring_availability(alumni_id, starts_at);

create table public.mentoring_appointments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  alumni_id uuid not null references public.alumni_profiles(id) on delete cascade,
  availability_id uuid,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.kampus_appointment_status not null default 'pending',
  note text check (length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (availability_id, alumni_id, starts_at, ends_at)
    references public.mentoring_availability(id, alumni_id, starts_at, ends_at),
  -- Active reservations retain the exact slot FK; history keeps its own times.
  check ((availability_id is not null) = (status in ('pending','confirmed'))),
  check (student_id <> alumni_id),
  check (ends_at - starts_at between interval '15 minutes' and interval '20 minutes'),
  exclude using gist (alumni_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
    where (status in ('pending','confirmed')),
  exclude using gist (student_id with =, tstzrange(starts_at, ends_at, '[)') with &&)
    where (status in ('pending','confirmed'))
);
create index kampus_appointments_student on public.mentoring_appointments(student_id, starts_at);
create index kampus_appointments_alumni on public.mentoring_appointments(alumni_id, starts_at);
create index kampus_appointments_slot on public.mentoring_appointments(availability_id);

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 160),
  kind public.kampus_opportunity_type not null,
  company text not null check (length(btrim(company)) between 1 and 120),
  city text not null check (length(btrim(city)) between 1 and 80),
  description text not null check (length(btrim(description)) between 1 and 8000),
  status public.kampus_publication not null default 'draft',
  closes_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index kampus_opportunity_directory on public.opportunities(kind, city, created_at desc) where status = 'published';

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete restrict,
  status public.kampus_application_status not null default 'submitted',
  note text not null check (length(btrim(note)) between 1 and 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, opportunity_id)
);
create index kampus_applications_opportunity on public.applications(opportunity_id, status);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 160),
  kind text not null check (length(btrim(kind)) between 1 and 80),
  starts_at timestamptz not null,
  location text not null check (length(btrim(location)) between 1 and 250),
  description text not null check (length(btrim(description)) between 1 and 8000),
  status public.kampus_publication not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index kampus_events_upcoming on public.events(starts_at) where status = 'published';

create table public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete restrict,
  status public.kampus_registration_status not null default 'registered',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, event_id)
);
create index kampus_registrations_event on public.event_registrations(event_id, status);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  subject_kind text not null check (subject_kind in ('appointment','application','registration')),
  subject_id uuid not null,
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index kampus_notifications_inbox on public.notifications(user_id, created_at desc);
create index kampus_notifications_unread on public.notifications(user_id) where read_at is null;

create function kampuskopru_private.current_role() returns public.kampus_role
language sql stable security definer set search_path = '' as $$
  select p.role from public.profiles p join auth.users u on u.id = p.id
  where p.id = auth.uid() and u.email_confirmed_at is not null;
$$;
create function kampuskopru_private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(kampuskopru_private.current_role() = 'admin' and auth.jwt()->>'aal' = 'aal2', false);
$$;

create function kampuskopru_private.on_signup() returns trigger
language plpgsql security definer set search_path = '' as $$
declare metadata jsonb := new.raw_user_meta_data;
declare member_role public.kampus_role;
declare grad smallint;
begin
  if metadata->>'app' is distinct from 'kampuskopru' then return new; end if;
  case metadata->>'role'
    when 'student' then member_role := 'student';
    when 'alumni' then member_role := 'alumni';
    else raise exception 'Geçersiz kayıt rolü.' using errcode = '22023';
  end case;
  if coalesce(metadata->>'graduation_year', '') <> '' then
    if metadata->>'graduation_year' !~ '^[0-9]{4}$' then
      raise exception 'Geçersiz mezuniyet yılı.' using errcode = '22023';
    end if;
    grad := (metadata->>'graduation_year')::smallint;
  end if;
  insert into public.profiles(id, name, role, department, class, graduation_year)
    values(new.id, btrim(metadata->>'name'), member_role, btrim(metadata->>'department'),
      case when member_role = 'student' then nullif(metadata->>'class', '') end, grad);
  if member_role = 'alumni' then
    insert into public.alumni_profiles(id, company, job_title, city)
      values(new.id, metadata->>'company', metadata->>'job_title', metadata->>'city');
  end if;
  return new;
end;
$$;
create trigger kampuskopru_on_signup after insert on auth.users
  for each row execute function kampuskopru_private.on_signup();

create function kampuskopru_private.touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;

create function kampuskopru_private.release_mentoring_slot() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status not in ('pending','confirmed') then new.availability_id := null; end if;
  return new;
end;
$$;
create trigger kampus_release_mentoring_slot before update of status on public.mentoring_appointments
  for each row execute function kampuskopru_private.release_mentoring_slot();

-- Invoker trigger: alumni can already read their own appointments. The FK
-- is the final guard even if a concurrent reservation is not yet visible here.
create function kampuskopru_private.guard_mentoring_slot() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (select 1 from public.mentoring_appointments a where a.availability_id = old.id) then
    raise exception 'Aktif randevusu olan saat değiştirilemez.' using errcode = '23503';
  end if;
  return new;
end;
$$;
create trigger kampus_guard_mentoring_slot before update on public.mentoring_availability
  for each row execute function kampuskopru_private.guard_mentoring_slot();

create function kampuskopru_private.notify_operation() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and old.status::text = new.status::text then return new; end if;
  if tg_table_name = 'mentoring_appointments' then
    insert into public.notifications(user_id, message, subject_kind, subject_id)
    values
      (new.student_id, case new.status when 'pending' then 'Mentorluk talebin alındı.' when 'confirmed' then 'Mentorluk randevun onaylandı.' when 'rejected' then 'Mentorluk talebin reddedildi.' when 'completed' then 'Mentorluk görüşmen tamamlandı.' else 'Mentorluk randevun iptal edildi.' end, 'appointment', new.id),
      (new.alumni_id, case new.status when 'pending' then 'Yeni bir mentorluk talebin var.' when 'confirmed' then 'Mentorluk randevusu onaylandı.' when 'rejected' then 'Mentorluk talebi reddedildi.' when 'completed' then 'Mentorluk görüşmesi tamamlandı.' else 'Mentorluk randevusu iptal edildi.' end, 'appointment', new.id);
  elsif tg_table_name = 'applications' then
    insert into public.notifications(user_id, message, subject_kind, subject_id)
    values(new.user_id, case new.status when 'submitted' then 'Başvurun alındı.' when 'reviewed' then 'Başvurun incelendi.' else 'Başvurun geri çekildi.' end, 'application', new.id);
  else
    insert into public.notifications(user_id, message, subject_kind, subject_id)
    values(new.user_id, case new.status when 'registered' then 'Etkinliğe kaydoldun.' else 'Etkinlik kaydın iptal edildi.' end, 'registration', new.id);
  end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['profiles','alumni_profiles','mentoring_availability','mentoring_appointments','opportunities','applications','events','event_registrations','notifications'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on table public.%I from public, anon, authenticated', t);
    execute format('grant select on table public.%I to authenticated', t);
  end loop;
  foreach t in array array['profiles','alumni_profiles','mentoring_appointments','opportunities','applications','events','event_registrations'] loop
    execute format('create trigger kampus_touch before update on public.%I for each row execute function kampuskopru_private.touch()', t);
  end loop;
  foreach t in array array['mentoring_appointments','applications','event_registrations'] loop
    execute format('create trigger kampus_notify after insert or update of status on public.%I for each row execute function kampuskopru_private.notify_operation()', t);
  end loop;
end;
$$;

revoke execute on all functions in schema kampuskopru_private from public, anon, authenticated;
grant execute on function kampuskopru_private.current_role(), kampuskopru_private.is_admin() to authenticated;
grant update(name, department, class, graduation_year, skills, interests, phone, bio, cv) on public.profiles to authenticated;
grant update(company, job_title, city, industry, is_visible, mentoring_enabled) on public.alumni_profiles to authenticated;
grant insert(alumni_id, starts_at, ends_at) on public.mentoring_availability to authenticated;
grant update(starts_at, ends_at), delete on public.mentoring_availability to authenticated;
grant insert(title, kind, company, city, description, status, closes_at), update(title, kind, company, city, description, status, closes_at) on public.opportunities to authenticated;
grant insert(title, kind, starts_at, location, description, status), update(title, kind, starts_at, location, description, status) on public.events to authenticated;

create policy profile_self_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) and (select kampuskopru_private.current_role()) is not null);
create policy profile_self_edit on public.profiles for update to authenticated
  using (id = (select auth.uid()) and (select kampuskopru_private.current_role()) is not null)
  with check (id = (select auth.uid()) and (select kampuskopru_private.current_role()) is not null);
create policy alumni_read on public.alumni_profiles for select to authenticated
  using ((select kampuskopru_private.current_role()) is not null and (is_visible or id = (select auth.uid())));
create policy alumni_edit on public.alumni_profiles for update to authenticated
  using (id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni')
  with check (id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni');
create policy availability_read on public.mentoring_availability for select to authenticated using (
  (select kampuskopru_private.current_role()) is not null and (
    alumni_id = (select auth.uid()) or (starts_at > now() and exists (
      select 1 from public.alumni_profiles a where a.id = alumni_id and a.is_visible and a.mentoring_enabled
    ))
  )
);
create policy availability_add on public.mentoring_availability for insert to authenticated with check (
  alumni_id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni' and starts_at > statement_timestamp()
);
create policy availability_edit on public.mentoring_availability for update to authenticated using (
  alumni_id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni' and starts_at > statement_timestamp()
) with check (
  alumni_id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni' and starts_at > statement_timestamp()
);
create policy availability_remove on public.mentoring_availability for delete to authenticated using (
  alumni_id = (select auth.uid()) and (select kampuskopru_private.current_role()) = 'alumni' and starts_at > statement_timestamp()
);
create policy appointment_participants on public.mentoring_appointments for select to authenticated using (
  ((select kampuskopru_private.current_role()) = 'student' and student_id = (select auth.uid()))
  or ((select kampuskopru_private.current_role()) = 'alumni' and alumni_id = (select auth.uid()))
);
create policy appointment_admin_read on public.mentoring_appointments for select to authenticated
  using ((select kampuskopru_private.is_admin()));
create policy opportunity_read on public.opportunities for select to authenticated
  using ((status = 'published' and (select kampuskopru_private.current_role()) is not null) or (select kampuskopru_private.is_admin()));
create policy opportunity_add on public.opportunities for insert to authenticated with check ((select kampuskopru_private.is_admin()));
create policy opportunity_edit on public.opportunities for update to authenticated using ((select kampuskopru_private.is_admin())) with check ((select kampuskopru_private.is_admin()));
create policy event_read on public.events for select to authenticated
  using ((status = 'published' and (select kampuskopru_private.current_role()) is not null) or (select kampuskopru_private.is_admin()));
create policy event_add on public.events for insert to authenticated with check ((select kampuskopru_private.is_admin()));
create policy event_edit on public.events for update to authenticated using ((select kampuskopru_private.is_admin())) with check ((select kampuskopru_private.is_admin()));
create policy application_read on public.applications for select to authenticated
  using ((user_id = (select auth.uid()) and (select kampuskopru_private.current_role()) in ('student','alumni')) or (select kampuskopru_private.is_admin()));
create policy registration_read on public.event_registrations for select to authenticated
  using ((user_id = (select auth.uid()) and (select kampuskopru_private.current_role()) in ('student','alumni')) or (select kampuskopru_private.is_admin()));
create policy notification_read on public.notifications for select to authenticated
  using (user_id = (select auth.uid()) and (select kampuskopru_private.current_role()) is not null);

-- The only cross-user profile projection deliberately omits private information.
create function public.kampus_alumni_directory() returns table (
  id uuid, name text, department text, graduation_year smallint, skills text[], interests text[],
  bio text, company text, job_title text, city text, industry text, mentoring_enabled boolean
) language sql stable security definer set search_path = '' as $$
  select p.id,p.name,p.department,p.graduation_year,p.skills,p.interests,p.bio,
         a.company,a.job_title,a.city,a.industry,a.mentoring_enabled
  from public.alumni_profiles a join public.profiles p on p.id = a.id
  join auth.users u on u.id = a.id
  where a.is_visible and p.role = 'alumni' and u.email_confirmed_at is not null
    and kampuskopru_private.current_role() is not null;
$$;

create function public.kampus_reserve_mentoring(p_slot uuid, p_note text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare slot public.mentoring_availability;
declare result uuid;
begin
  if kampuskopru_private.current_role() is distinct from 'student' then
    raise exception 'Bu işlem için öğrenci hesabı gerekir.' using errcode = '42501';
  end if;
  select s.* into slot from public.mentoring_availability s
  join public.alumni_profiles a on a.id = s.alumni_id
  join public.profiles p on p.id = a.id join auth.users u on u.id = a.id
  where s.id = p_slot and s.starts_at > now() and a.is_visible and a.mentoring_enabled
    and p.role = 'alumni' and u.email_confirmed_at is not null
  for update of s for share of a, p, u;
  if not found or slot.starts_at <= clock_timestamp() then
    raise exception 'Bu saat rezervasyona açık değil.' using errcode = '22023';
  end if;
  insert into public.mentoring_appointments(student_id, alumni_id, availability_id, starts_at, ends_at, note)
    values(auth.uid(), slot.alumni_id, slot.id, slot.starts_at, slot.ends_at, nullif(btrim(p_note), ''))
    returning id into result;
  return result;
exception when exclusion_violation then
  raise exception 'Seçilen saat dolu veya başka bir randevunla çakışıyor.' using errcode = '23P01';
end;
$$;

create function public.kampus_appointment_status(p_id uuid, p_status public.kampus_appointment_status)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.mentoring_appointments a set status = p_status
  where a.id = p_id and (
    (a.starts_at > now() and a.status in ('pending','confirmed') and p_status = 'cancelled' and (
      (a.student_id = auth.uid() and kampuskopru_private.current_role() = 'student') or
      (a.alumni_id = auth.uid() and kampuskopru_private.current_role() = 'alumni')
    )) or (
      a.alumni_id = auth.uid() and kampuskopru_private.current_role() = 'alumni' and (
        (a.starts_at > now() and a.status = 'pending' and p_status in ('confirmed','rejected'))
        or (a.ends_at <= now() and a.status = 'confirmed' and p_status = 'completed')
      )
    )
  );
  if not found then raise exception 'Randevu bulunamadı veya durum değiştirilemez.' using errcode = '42501'; end if;
end;
$$;

create function public.kampus_apply(p_opportunity uuid, p_note text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if not coalesce(kampuskopru_private.current_role() in ('student','alumni'), false) then raise exception 'Bu işlem için üye hesabı gerekir.' using errcode = '42501'; end if;
  perform 1 from public.opportunities where id = p_opportunity and status = 'published'
    and (closes_at is null or closes_at > now()) for share;
  if not found then raise exception 'İlan başvuruya açık değil.' using errcode = '22023'; end if;
  insert into public.applications(user_id, opportunity_id, note) values(auth.uid(), p_opportunity, btrim(p_note)) returning id into result;
  return result;
exception when unique_violation then
  raise exception 'Bu ilana zaten başvurdun.' using errcode = '23505';
end;
$$;

create function public.kampus_application_status(p_id uuid, p_status public.kampus_application_status)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.applications set status = p_status where id = p_id and status = 'submitted' and (
    (p_status = 'withdrawn' and user_id = auth.uid() and kampuskopru_private.current_role() in ('student','alumni'))
    or (p_status = 'reviewed' and kampuskopru_private.is_admin())
  );
  if not found then raise exception 'Başvuru bulunamadı veya durum değiştirilemez.' using errcode = '42501'; end if;
end;
$$;

create function public.kampus_event_registration(p_event uuid, p_register boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare result uuid;
begin
  if not coalesce(kampuskopru_private.current_role() in ('student','alumni'), false) then raise exception 'Bu işlem için üye hesabı gerekir.' using errcode = '42501'; end if;
  if p_register is true then
    perform 1 from public.events where id = p_event and status = 'published' and starts_at > now() for share;
    if not found then raise exception 'Etkinlik kayda açık değil.' using errcode = '22023'; end if;
    insert into public.event_registrations(user_id, event_id) values(auth.uid(), p_event)
    on conflict (user_id, event_id) do update set status = 'registered' where event_registrations.status = 'cancelled'
    returning id into result;
  elsif p_register is false then
    update public.event_registrations set status = 'cancelled'
    where user_id = auth.uid() and event_id = p_event and status = 'registered' returning id into result;
  end if;
  if result is null then raise exception 'Etkinlik kaydı bulunamadı veya zaten mevcut.' using errcode = '22023'; end if;
  return result;
end;
$$;

create function public.kampus_mark_notification_read(p_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.notifications set read_at = coalesce(read_at, now())
  where id = p_id and user_id = auth.uid() and kampuskopru_private.current_role() is not null;
  if not found then raise exception 'Bildirim bulunamadı.' using errcode = '42501'; end if;
end;
$$;

revoke execute on function public.kampus_alumni_directory(), public.kampus_reserve_mentoring(uuid,text),
  public.kampus_appointment_status(uuid,public.kampus_appointment_status), public.kampus_apply(uuid,text),
  public.kampus_application_status(uuid,public.kampus_application_status), public.kampus_event_registration(uuid,boolean),
  public.kampus_mark_notification_read(uuid) from public, anon, authenticated;
grant execute on function public.kampus_alumni_directory(), public.kampus_reserve_mentoring(uuid,text),
  public.kampus_appointment_status(uuid,public.kampus_appointment_status), public.kampus_apply(uuid,text),
  public.kampus_application_status(uuid,public.kampus_application_status), public.kampus_event_registration(uuid,boolean),
  public.kampus_mark_notification_read(uuid) to authenticated;

commit;
