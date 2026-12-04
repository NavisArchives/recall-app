-- 063 — The Archive Service has its own doorstep.
--
-- A request for a hands-on archiving visit is not an invitation to the Recall
-- software. Keeping the leads in separate tables prevents the two services'
-- workflows and personal data from being mixed.

create table if not exists archive_service_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  full_name text not null,
  phone text,
  location text not null,
  availability text[] not null default '{}',
  note text,
  preferred_language text not null default 'en'
    check (preferred_language in ('fr', 'nl', 'en')),
  status text not null default 'new'
    check (status in ('new', 'contacted', 'meeting_booked', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table archive_service_requests enable row level security;

create index if not exists archive_service_requests_work_queue
  on archive_service_requests (status, created_at desc);

comment on table archive_service_requests is
  'Contact requests for the done-for-you Archive Service. Separate from software invitation requests.';

comment on column archive_service_requests.availability is
  'One or more public-form time windows: weekday_morning, weekday_afternoon, weekday_evening, saturday.';

select 'archive-service requests are separate' as check,
       case when to_regclass('public.archive_service_requests') is not null then 'OK' else 'MISSING' end as result
union all
select 'public access is closed',
       case when c.relrowsecurity and not exists (
         select 1 from pg_policy where polrelid = c.oid
       ) then 'OK' else 'MISSING' end
from pg_class c
where c.oid = 'archive_service_requests'::regclass
union all
select 'one open record per email',
       case when exists (
         select 1 from pg_constraint
         where conrelid = 'archive_service_requests'::regclass
           and contype = 'u'
       ) then 'OK' else 'MISSING' end;
