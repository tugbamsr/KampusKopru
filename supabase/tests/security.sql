-- Run only in an isolated local database. Fixtures are rolled back.
begin;
create function pg_temp.assert_true(ok boolean, detail text) returns void language plpgsql as $$
begin if not coalesce(ok, false) then raise exception 'FAIL: %', detail; end if; end;
$$;
create function pg_temp.expect_error(command text, expected text) returns void language plpgsql as $$
begin
  execute command;
  raise exception 'Expected SQLSTATE %: %', expected, command;
exception when others then
  if sqlstate <> expected then raise; end if;
end;
$$;

select pg_temp.assert_true((select count(*) = 9 and bool_and(relrowsecurity) from pg_class
  where relnamespace = 'public'::regnamespace and relkind = 'r'), 'nine RLS tables');
select pg_temp.assert_true(not exists(select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where (n.nspname='kampuskopru_private' or (n.nspname='public' and p.proname like 'kampus%'))
    and (has_function_privilege('anon',p.oid,'EXECUTE') or not coalesce('search_path=""'=any(p.proconfig),false))),
  'no anonymous function grants and pinned search paths');
select pg_temp.expect_error($q$insert into auth.users values ('00000000-0000-0000-0000-000000000099', now(),
  '{"app":"kampuskopru","role":"admin","name":"Fixture","department":"Fixture"}')$q$, '22023');
insert into auth.users values
 ('00000000-0000-0000-0000-000000000001', now(), '{"app":"kampuskopru","role":"student","name":"Student One","department":"Fixture"}'),
 ('00000000-0000-0000-0000-000000000002', now(), '{"app":"kampuskopru","role":"student","name":"Student Two","department":"Fixture"}'),
 ('00000000-0000-0000-0000-000000000003', now(), '{"app":"kampuskopru","role":"alumni","name":"Alumni One","department":"Fixture"}'),
 ('00000000-0000-0000-0000-000000000004', now(), '{}'),
 ('00000000-0000-0000-0000-000000000005', null, '{"app":"kampuskopru","role":"student","name":"Pending Member","department":"Fixture"}'),
 ('00000000-0000-0000-0000-000000000006', now(), '{"app":"kampuskopru","role":"alumni","name":"Alumni Two","department":"Fixture"}');
insert into public.profiles(id,name,department,role)
values('00000000-0000-0000-0000-000000000004','Local Admin Fixture','Fixture','admin');
insert into public.mentoring_availability(alumni_id,starts_at,ends_at)
  values('00000000-0000-0000-0000-000000000003',now()-interval '1 day',now()-interval '1 day'+interval '20 minutes')
  returning id as past_slot \gset

set local role anon;
select pg_temp.expect_error('select * from public.profiles', '42501');
select pg_temp.expect_error('select public.kampus_alumni_directory()', '42501');
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000005","aal":"aal1"}',true);
select pg_temp.assert_true((select count(*) = 0 from public.profiles), 'unverified user denied');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","aal":"aal1"}',true);
select pg_temp.expect_error($q$insert into public.events(title,kind,starts_at,location,description) values('Event','Fixture',now()+interval '2 days','Fixture','Fixture')$q$, '42501');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","aal":"aal2"}',true);
insert into public.events(title,kind,starts_at,location,description,status)
  values('Event','Fixture',now()+interval '2 days','Fixture','Fixture','published') returning id as event_id \gset
insert into public.opportunities(title,kind,company,city,description,status) values
  ('Published','internship','Fixture','Fixture','Fixture','published'),
  ('Draft','job','Fixture','Fixture','Fixture','draft');
select id as job_id from public.opportunities where status='published' \gset
select set_config('test.event', :'event_id', true), set_config('test.job', :'job_id', true);

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003","aal":"aal1"}',true);
update public.alumni_profiles set is_visible=true, mentoring_enabled=true;
select pg_temp.expect_error($q$insert into public.mentoring_availability(alumni_id,starts_at,ends_at)
  values(auth.uid(),now()+interval '1 day',now()+interval '1 day 10 minutes')$q$, '23514');
insert into public.mentoring_availability(alumni_id,starts_at,ends_at)
  values(auth.uid(),now()+interval '1 day',now()+interval '1 day 20 minutes') returning id as slot_id \gset
select set_config('test.slot', :'slot_id', true);
select pg_temp.expect_error($q$select public.kampus_reserve_mentoring(current_setting('test.slot')::uuid)$q$, '42501');
select pg_temp.expect_error($q$update public.mentoring_availability set alumni_id=auth.uid()$q$, '42501');
with changed as (update public.mentoring_availability set starts_at=starts_at+interval '1 hour', ends_at=ends_at+interval '1 hour'
  where id=:'slot_id' returning id) select pg_temp.assert_true((select count(*)=1 from changed),'owner can move unused future slot');
with changed as (delete from public.mentoring_availability where id=:'past_slot' returning id)
  select pg_temp.assert_true((select count(*)=0 from changed),'owner cannot remove past slot');
with changed as (update public.mentoring_availability set starts_at=now()+interval '10 days',ends_at=now()+interval '10 days 20 minutes'
  where id=:'past_slot' returning id) select pg_temp.assert_true((select count(*)=0 from changed),'owner cannot move past slot');
select pg_temp.expect_error($q$update public.mentoring_availability set starts_at=now()-interval '2 days',ends_at=now()-interval '2 days'+interval '20 minutes'
  where id=current_setting('test.slot')::uuid$q$, '42501');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000006","aal":"aal1"}',true);
select pg_temp.assert_true((select count(*)=1 from public.mentoring_availability where id=:'slot_id'), 'unowned published slot visible');
with changed as (update public.mentoring_availability set starts_at=starts_at+interval '1 hour',ends_at=ends_at+interval '1 hour'
  where id=:'slot_id' returning id) select pg_temp.assert_true((select count(*)=0 from changed),'other alumni cannot move slot');
with changed as (delete from public.mentoring_availability where id=:'slot_id' returning id)
  select pg_temp.assert_true((select count(*)=0 from changed),'other alumni cannot remove slot');

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000001","aal":"aal1","user_metadata":{"role":"admin"}}',true);
select pg_temp.assert_true((select count(*)=1 from public.profiles), 'own private profile only');
select pg_temp.assert_true((select count(*)=1 from public.kampus_alumni_directory()), 'opt-in directory');
select pg_temp.expect_error($q$update public.profiles set role='admin' where id=auth.uid()$q$, '42501');
select pg_temp.assert_true((with touched as materialized (select id from public.profiles where id <> auth.uid()) select count(*)=0 from touched), 'other users hidden');
update public.profiles set name='Attempted edit' where id='00000000-0000-0000-0000-000000000002';
select pg_temp.assert_true((select count(*)=1 from public.opportunities), 'draft hidden');
select pg_temp.expect_error($q$insert into public.opportunities(title,kind,company,city,description) values('X','job','X','X','X')$q$, '42501');
select public.kampus_apply(:'job_id','Note') as app_id \gset
select set_config('test.app', :'app_id', true);
select pg_temp.expect_error($q$select public.kampus_apply(current_setting('test.job')::uuid,'Duplicate')$q$, '23505');
select pg_temp.expect_error($q$select public.kampus_application_status(current_setting('test.app')::uuid,'reviewed')$q$, '42501');
select public.kampus_event_registration(:'event_id',true);
select pg_temp.expect_error($q$select public.kampus_event_registration(current_setting('test.event')::uuid,true)$q$, '22023');
select public.kampus_reserve_mentoring(:'slot_id') as appt_id \gset
select set_config('test.appt', :'appt_id', true);
select pg_temp.assert_true((select count(*)=3 from public.notifications), 'only successful operations notify');
select id as notification_id from public.notifications where subject_kind='appointment' \gset
select set_config('test.notification', :'notification_id', true);
select public.kampus_mark_notification_read(:'notification_id');
select pg_temp.assert_true((select read_at is not null from public.notifications where id=:'notification_id'), 'owner marks notification');
select pg_temp.expect_error($q$update public.notifications set message='Override'$q$, '42501');

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000002","aal":"aal1"}',true);
select pg_temp.assert_true((select name='Student Two' from public.profiles), 'private edit denied');
select pg_temp.assert_true((select count(*)=0 from public.mentoring_appointments), 'other student cannot see appointment');
select pg_temp.assert_true((select count(*)=0 from public.applications), 'other student cannot see application');
select pg_temp.assert_true((select count(*)=0 from public.event_registrations), 'other student cannot see registration');
select pg_temp.expect_error($q$select public.kampus_mark_notification_read(current_setting('test.notification')::uuid)$q$, '42501');
select pg_temp.expect_error($q$select public.kampus_reserve_mentoring(current_setting('test.slot')::uuid)$q$, '23P01');
select pg_temp.assert_true((select count(*)=0 from public.notifications), 'failed reservation not notified');

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000002","aal":"aal2","user_metadata":{"role":"admin"},"app_metadata":{"role":"admin"}}',true);
select pg_temp.assert_true((select count(*)=0 from public.mentoring_appointments), 'MFA member cannot escalate via JWT metadata');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","aal":"aal1"}',true);
select pg_temp.assert_true((select count(*)=0 from public.mentoring_appointments), 'administrator without MFA cannot see appointment');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000006","aal":"aal2"}',true);
select pg_temp.assert_true((select count(*)=0 from public.mentoring_appointments), 'unassigned alumni cannot see appointment');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003","aal":"aal1"}',true);
select pg_temp.assert_true((select count(*)=1 from public.mentoring_appointments), 'assigned alumni sees appointment');
select pg_temp.expect_error($q$delete from public.mentoring_availability where id=current_setting('test.slot')::uuid$q$, '23503');
select pg_temp.expect_error($q$update public.mentoring_availability set starts_at=starts_at+interval '1 hour',ends_at=ends_at+interval '1 hour'
  where id=current_setting('test.slot')::uuid$q$, '23503');
select public.kampus_appointment_status(:'appt_id','confirmed');
select pg_temp.assert_true((select status='confirmed' from public.mentoring_appointments), 'assigned alumni confirms');
select pg_temp.expect_error($q$delete from public.mentoring_availability where id=current_setting('test.slot')::uuid$q$, '23503');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000004","aal":"aal2"}',true);
select pg_temp.assert_true((select count(*)=1 from public.mentoring_appointments), 'MFA administrator can see appointment');
select pg_temp.expect_error($q$select public.kampus_appointment_status(current_setting('test.appt')::uuid,'cancelled')$q$, '42501');
select pg_temp.assert_true((select count(*)=0 from public.notifications), 'administrator cannot read another inbox');
select public.kampus_application_status(:'app_id','reviewed');
select pg_temp.assert_true((select status='reviewed' from public.applications), 'authorized review');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-000000000003","aal":"aal1"}',true);
select public.kampus_appointment_status(:'appt_id','cancelled');
with changed as (update public.mentoring_availability set starts_at=starts_at+interval '1 hour',ends_at=ends_at+interval '1 hour'
  where id=:'slot_id' returning id) select pg_temp.assert_true((select count(*)=1 from changed),'owner can move slot after cancellation');
with changed as (delete from public.mentoring_availability where id=:'slot_id' returning id)
  select pg_temp.assert_true((select count(*)=1 from changed),'owner can remove released slot');
select pg_temp.assert_true((select status='cancelled' and availability_id is null and ends_at-starts_at=interval '20 minutes'
  from public.mentoring_appointments where id=:'appt_id'), 'appointment history remains after deletion');
rollback;
