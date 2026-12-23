-- Bağlı projenin SQL Editor'ünde, geçişten önce ayrı olarak çalıştırın.
-- Rapor yalnızca şema metadatası okur; hesapları veya satır verilerini okumaz.
begin read only;

select current_database() as database_name,
       current_setting('server_version') as postgres_version,
       to_regclass('auth.users') is not null as supabase_auth_present,
       exists(select 1 from pg_available_extensions where name = 'btree_gist') as btree_gist_available;

-- NULL olmayan oid, ad çakışması veya daha önce uygulanmış geçiş olabilir.
select candidate, to_regclass('public.' || candidate) as existing_object
from unnest(array[
  'profiles','alumni_profiles','mentoring_availability','mentoring_appointments',
  'opportunities','applications','events','event_registrations','notifications'
]) as wanted(candidate);

select nspname as existing_private_schema
from pg_namespace where nspname = 'kampuskopru_private';

select t.typname as existing_type
from pg_type t where t.typnamespace = 'public'::regnamespace
  and t.typname in ('kampus_role','kampus_publication','kampus_opportunity_type',
    'kampus_appointment_status','kampus_application_status','kampus_registration_status');

select p.oid::regprocedure as existing_function
from pg_proc p where p.pronamespace = 'public'::regnamespace
  and p.proname in ('kampus_alumni_directory','kampus_reserve_mentoring',
    'kampus_appointment_status','kampus_apply','kampus_application_status',
    'kampus_event_registration','kampus_mark_notification_read');

-- Birlikte çalışan mevcut signup tetikleyicileri test ortamında incelenmelidir.
select tgname as existing_auth_trigger
from pg_trigger where tgrelid = to_regclass('auth.users') and not tgisinternal;

rollback;
