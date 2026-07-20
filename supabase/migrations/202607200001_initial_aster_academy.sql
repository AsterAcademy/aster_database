begin;

create extension if not exists pgcrypto;
create extension if not exists citext;

create type public.app_role as enum ('student', 'instructor', 'administrator');
create type public.profile_status as enum ('active', 'invited', 'deactivated');
create type public.course_status as enum ('draft', 'active', 'archived');
create type public.membership_role as enum ('student', 'instructor');
create type public.enrollment_status as enum ('invited', 'active', 'withdrawn');
create type public.publication_status as enum ('draft', 'scheduled', 'published', 'archived');
create type public.submission_status as enum ('draft', 'submitted', 'late', 'returned', 'graded', 'missing', 'excused');
create type public.submission_version_state as enum ('draft', 'submitted', 'locked');
create type public.grade_status as enum ('draft', 'released');
create type public.invitation_role as enum ('student', 'instructor');

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 160),
  slug citext not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_branding (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations(id) on delete cascade,
  logo_path text,
  logo_alt_text text not null default 'Aster Academy.',
  primary_color text not null default '#4338CA' check (primary_color ~ '^#[0-9A-Fa-f]{6}$'),
  secondary_color text not null default '#0F766E' check (secondary_color ~ '^#[0-9A-Fa-f]{6}$'),
  accent_color text not null default '#F59E0B' check (accent_color ~ '^#[0-9A-Fa-f]{6}$'),
  interface_theme jsonb not null default '{"name":"aster-learning-sky","roundedCards":true}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete restrict,
  organization_id uuid not null references public.organizations(id) on delete restrict,
  first_name text not null check (char_length(first_name) between 1 and 80),
  last_name text not null check (char_length(last_name) between 1 and 80),
  display_name text not null check (char_length(display_name) between 1 and 160),
  avatar_path text,
  role public.app_role not null,
  status public.profile_status not null default 'active',
  timezone text not null default 'America/New_York',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_preferences (
  profile_id uuid primary key references public.profiles(id) on delete cascade,
  reduced_motion boolean not null default false,
  notification_preferences jsonb not null default '{"deadlines":true,"announcements":true,"returnedWork":true}'::jsonb,
  theme_preference text not null default 'system' check (theme_preference in ('system', 'light', 'dark')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  title text not null check (char_length(title) between 3 and 160),
  slug citext not null,
  section text,
  description text,
  status public.course_status not null default 'draft',
  constellation_seed integer not null default floor(random() * 2147483647)::integer,
  banner_asset_path text,
  start_date date,
  end_date date,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz,
  unique (organization_id, slug),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.course_memberships (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  profile_id uuid not null references public.profiles(id) on delete restrict,
  membership_role public.membership_role not null,
  enrollment_status public.enrollment_status not null default 'active',
  enrolled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index course_memberships_one_active_idx
  on public.course_memberships(course_id, profile_id)
  where enrollment_status in ('invited', 'active');

create table public.course_invitations (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  email citext not null,
  intended_role public.invitation_role not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  invited_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  check (expires_at > created_at)
);

create table public.course_units (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  title text not null,
  description text,
  position integer not null check (position >= 0),
  publication_status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, position)
);

create table public.course_materials (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  unit_id uuid references public.course_units(id) on delete set null,
  title text not null,
  body text,
  position integer not null check (position >= 0),
  publication_status public.publication_status not null default 'draft',
  published_at timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.material_attachments (
  id uuid primary key default gen_random_uuid(),
  material_id uuid not null references public.course_materials(id) on delete cascade,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 52428800),
  created_at timestamptz not null default now()
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  unit_id uuid references public.course_units(id) on delete set null,
  title text not null check (char_length(title) between 3 and 240),
  instructions text,
  position integer not null default 0 check (position >= 0),
  points_possible numeric(9,2) check (points_possible is null or points_possible >= 0),
  grading_type text not null default 'points' check (grading_type in ('points', 'ungraded')),
  accepted_submission_types text[] not null default array['text','url','file'],
  max_file_size bigint not null default 52428800 check (max_file_size between 1 and 52428800),
  allow_late_submission boolean not null default true,
  allow_unsubmit boolean not null default false,
  assigned_at timestamptz,
  published_at timestamptz,
  due_at timestamptz,
  closes_at timestamptz,
  publication_status public.publication_status not null default 'draft',
  created_by uuid not null references public.profiles(id) on delete restrict,
  instructor_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (closes_at is null or due_at is null or closes_at >= due_at)
);

create table public.assignment_attachments (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 52428800),
  created_at timestamptz not null default now()
);

create table public.assignment_overrides (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete restrict,
  assigned_at_override timestamptz,
  due_at_override timestamptz,
  closes_at_override timestamptz,
  points_possible_override numeric(9,2) check (points_possible_override is null or points_possible_override >= 0),
  excused boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assignment_id, profile_id)
);

create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete restrict,
  student_id uuid not null references public.profiles(id) on delete restrict,
  current_status public.submission_status not null default 'draft',
  latest_version_number integer not null default 0 check (latest_version_number >= 0),
  submitted_at timestamptz,
  returned_at timestamptz,
  graded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assignment_id, student_id)
);

create table public.submission_versions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete restrict,
  version_number integer not null check (version_number > 0),
  text_response text,
  submitted_url text check (submitted_url is null or submitted_url ~ '^https?://'),
  state public.submission_version_state not null default 'draft',
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  unique (submission_id, version_number)
);

create table public.submission_attachments (
  id uuid primary key default gen_random_uuid(),
  submission_version_id uuid not null references public.submission_versions(id) on delete restrict,
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 52428800),
  checksum text,
  uploaded_at timestamptz not null default now()
);

create table public.submission_events (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete restrict,
  submission_version_id uuid references public.submission_versions(id) on delete restrict,
  actor_id uuid not null references public.profiles(id) on delete restrict,
  event_type text not null check (event_type in ('draft_created','file_uploaded','submitted','unsubmitted','marked_late','returned','resubmission_requested','graded')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.grades (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.submissions(id) on delete restrict,
  score numeric(9,2) check (score is null or score >= 0),
  grade_status public.grade_status not null default 'draft',
  private_feedback text,
  graded_by uuid references public.profiles(id) on delete restrict,
  graded_at timestamptz,
  released_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rubrics (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null unique references public.assignments(id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rubric_criteria (
  id uuid primary key default gen_random_uuid(),
  rubric_id uuid not null references public.rubrics(id) on delete cascade,
  title text not null,
  description text,
  position integer not null check (position >= 0),
  points_possible numeric(9,2) not null check (points_possible >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (rubric_id, position)
);

create table public.rubric_levels (
  id uuid primary key default gen_random_uuid(),
  criterion_id uuid not null references public.rubric_criteria(id) on delete cascade,
  title text not null,
  description text,
  points numeric(9,2) not null check (points >= 0),
  position integer not null check (position >= 0),
  unique (criterion_id, position)
);

create table public.rubric_scores (
  id uuid primary key default gen_random_uuid(),
  grade_id uuid not null references public.grades(id) on delete cascade,
  criterion_id uuid not null references public.rubric_criteria(id) on delete restrict,
  rubric_level_id uuid references public.rubric_levels(id) on delete set null,
  points_awarded numeric(9,2) not null check (points_awarded >= 0),
  feedback text,
  unique (grade_id, criterion_id)
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete restrict,
  title text not null,
  body text not null,
  status public.publication_status not null default 'draft',
  is_pinned boolean not null default false,
  published_at timestamptz,
  scheduled_for timestamptz,
  created_by uuid not null references public.profiles(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  archived_at timestamptz
);

create table public.private_comments (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 10000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  deleted_at timestamptz
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  notification_type text not null,
  title text not null,
  body text,
  target_path text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations(id) on delete restrict,
  actor_id uuid references public.profiles(id) on delete restrict,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index profiles_organization_idx on public.profiles(organization_id, status);
create index memberships_profile_idx on public.course_memberships(profile_id, enrollment_status);
create index memberships_course_idx on public.course_memberships(course_id, membership_role, enrollment_status);
create index units_course_position_idx on public.course_units(course_id, position);
create index materials_course_status_idx on public.course_materials(course_id, publication_status, position);
create index assignments_course_due_idx on public.assignments(course_id, due_at) where publication_status = 'published';
create index assignments_unit_position_idx on public.assignments(unit_id, position);
create index submissions_assignment_status_idx on public.submissions(assignment_id, current_status);
create index submissions_student_idx on public.submissions(student_id, updated_at desc);
create index versions_submission_idx on public.submission_versions(submission_id, version_number desc);
create index submission_events_submission_idx on public.submission_events(submission_id, created_at desc);
create index notifications_recipient_unread_idx on public.notifications(recipient_id, read_at, created_at desc);
create index audit_events_actor_time_idx on public.audit_events(actor_id, created_at desc);
create index audit_events_org_time_idx on public.audit_events(organization_id, created_at desc);

create function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array[
    'organizations','organization_branding','profiles','user_preferences','courses',
    'course_memberships','course_units','course_materials','assignments',
    'assignment_overrides','submissions','grades','rubrics','rubric_criteria','announcements'
  ] loop
    execute format('create trigger %I_touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t, t);
  end loop;
end;
$$;

create function public.current_organization_id()
returns uuid language sql stable security definer set search_path = public as $$
  select organization_id from public.profiles where id = auth.uid() and status = 'active'
$$;

create function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() and status = 'active'
$$;

create function public.is_org_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_app_role() = 'administrator', false)
$$;

create function public.enrolled_in_course(p_course_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.course_memberships
    where course_id = p_course_id and profile_id = auth.uid() and enrollment_status = 'active'
  )
$$;

create function public.teaches_course(p_course_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.course_memberships
    where course_id = p_course_id and profile_id = auth.uid()
      and membership_role = 'instructor' and enrollment_status = 'active'
  )
$$;

grant execute on function public.current_organization_id() to authenticated;
grant execute on function public.current_app_role() to authenticated;
grant execute on function public.is_org_admin() to authenticated;
grant execute on function public.enrolled_in_course(uuid) to authenticated;
grant execute on function public.teaches_course(uuid) to authenticated;

create function public.guard_profile_authority()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.organization_id is distinct from old.organization_id or new.role is distinct from old.role then
    if not public.is_org_admin() or old.organization_id <> public.current_organization_id() then
      raise exception 'Role and organization changes require administrator authorization';
    end if;
  end if;
  return new;
end;
$$;
create trigger profiles_guard_authority before update on public.profiles
for each row execute function public.guard_profile_authority();

create function public.prevent_event_mutation()
returns trigger language plpgsql as $$
begin
  raise exception 'Submission and audit events are immutable';
end;
$$;
create trigger submission_events_immutable before update or delete on public.submission_events
for each row execute function public.prevent_event_mutation();
create trigger audit_events_immutable before update or delete on public.audit_events
for each row execute function public.prevent_event_mutation();

create function public.submit_assignment(
  p_assignment_id uuid,
  p_text_response text default null,
  p_submitted_url text default null
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assignment public.assignments;
  v_submission public.submissions;
  v_version public.submission_versions;
  v_due_at timestamptz;
  v_status public.submission_status;
begin
  select * into v_assignment from public.assignments where id = p_assignment_id;
  if v_assignment.id is null or v_assignment.publication_status <> 'published' then
    raise exception 'Assignment unavailable';
  end if;
  if not public.enrolled_in_course(v_assignment.course_id) or public.current_app_role() <> 'student' then
    raise exception 'Not authorized';
  end if;
  select coalesce(o.due_at_override, v_assignment.due_at)
    into v_due_at
    from (select 1) x
    left join public.assignment_overrides o
      on o.assignment_id = v_assignment.id and o.profile_id = auth.uid();
  if v_assignment.closes_at is not null and now() > v_assignment.closes_at then
    raise exception 'Assignment is closed';
  end if;
  if not v_assignment.allow_late_submission and v_due_at is not null and now() > v_due_at then
    raise exception 'Late submissions are not permitted';
  end if;
  v_status := case when v_due_at is not null and now() > v_due_at then 'late' else 'submitted' end;

  insert into public.submissions(assignment_id, student_id, current_status, latest_version_number, submitted_at)
  values (p_assignment_id, auth.uid(), v_status, 1, now())
  on conflict (assignment_id, student_id) do update
    set current_status = excluded.current_status,
        latest_version_number = public.submissions.latest_version_number + 1,
        submitted_at = now(),
        updated_at = now()
  returning * into v_submission;

  insert into public.submission_versions(submission_id, version_number, text_response, submitted_url, state, created_by)
  values (v_submission.id, v_submission.latest_version_number, nullif(trim(p_text_response), ''), nullif(trim(p_submitted_url), ''), 'submitted', auth.uid())
  returning * into v_version;

  insert into public.submission_events(submission_id, submission_version_id, actor_id, event_type, metadata)
  values (v_submission.id, v_version.id, auth.uid(), 'submitted', jsonb_build_object('server_time', now(), 'late', v_status = 'late'));
  return v_submission.id;
end;
$$;
grant execute on function public.submit_assignment(uuid,text,text) to authenticated;

create function public.return_graded_submission(
  p_submission_id uuid,
  p_score numeric,
  p_feedback text,
  p_release boolean default false
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_submission public.submissions;
  v_course_id uuid;
  v_grade public.grades;
begin
  select s, a.course_id into v_submission, v_course_id
  from public.submissions s join public.assignments a on a.id = s.assignment_id
  where s.id = p_submission_id;
  if v_submission.id is null or (not public.teaches_course(v_course_id) and not public.is_org_admin()) then
    raise exception 'Not authorized';
  end if;

  insert into public.grades(submission_id, score, grade_status, private_feedback, graded_by, graded_at, released_at)
  values (p_submission_id, p_score, case when p_release then 'released' else 'draft' end, p_feedback, auth.uid(), now(), case when p_release then now() end)
  on conflict (submission_id) do update set
    score = excluded.score,
    grade_status = excluded.grade_status,
    private_feedback = excluded.private_feedback,
    graded_by = auth.uid(),
    graded_at = now(),
    released_at = case when p_release then now() else public.grades.released_at end,
    updated_at = now()
  returning * into v_grade;

  update public.submissions set
    current_status = case when p_release then 'graded' else 'returned' end,
    graded_at = now(),
    returned_at = case when p_release then now() else returned_at end
  where id = p_submission_id;

  insert into public.submission_events(submission_id, actor_id, event_type, metadata)
  values (p_submission_id, auth.uid(), 'graded', jsonb_build_object('released', p_release));

  insert into public.notifications(recipient_id, notification_type, title, body, target_path)
  values (v_submission.student_id, case when p_release then 'grade_released' else 'work_returned' end,
    case when p_release then 'Your grade is ready' else 'Your instructor returned this assignment' end,
    'Open the assignment to read private feedback.', '/assignments/' || v_submission.assignment_id::text);
  return v_grade.id;
end;
$$;
grant execute on function public.return_graded_submission(uuid,numeric,text,boolean) to authenticated;

alter table public.organizations enable row level security;
alter table public.organization_branding enable row level security;
alter table public.profiles enable row level security;
alter table public.user_preferences enable row level security;
alter table public.courses enable row level security;
alter table public.course_memberships enable row level security;
alter table public.course_invitations enable row level security;
alter table public.course_units enable row level security;
alter table public.course_materials enable row level security;
alter table public.material_attachments enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_attachments enable row level security;
alter table public.assignment_overrides enable row level security;
alter table public.submissions enable row level security;
alter table public.submission_versions enable row level security;
alter table public.submission_attachments enable row level security;
alter table public.submission_events enable row level security;
alter table public.grades enable row level security;
alter table public.rubrics enable row level security;
alter table public.rubric_criteria enable row level security;
alter table public.rubric_levels enable row level security;
alter table public.rubric_scores enable row level security;
alter table public.announcements enable row level security;
alter table public.private_comments enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_events enable row level security;

create policy organizations_read on public.organizations for select to authenticated
using (id = public.current_organization_id());
create policy organizations_admin_update on public.organizations for update to authenticated
using (id = public.current_organization_id() and public.is_org_admin())
with check (id = public.current_organization_id() and public.is_org_admin());

create policy branding_read on public.organization_branding for select to authenticated
using (organization_id = public.current_organization_id());
create policy branding_admin_manage on public.organization_branding for all to authenticated
using (organization_id = public.current_organization_id() and public.is_org_admin())
with check (organization_id = public.current_organization_id() and public.is_org_admin());

create policy profiles_read on public.profiles for select to authenticated
using (
  id = auth.uid()
  or (organization_id = public.current_organization_id() and public.is_org_admin())
  or exists (
    select 1 from public.course_memberships mine
    join public.course_memberships theirs on theirs.course_id = mine.course_id
    where mine.profile_id = auth.uid() and mine.enrollment_status = 'active'
      and theirs.profile_id = profiles.id and theirs.enrollment_status = 'active'
  )
);
create policy profiles_self_update on public.profiles for update to authenticated
using (id = auth.uid()) with check (id = auth.uid());
create policy profiles_admin_manage on public.profiles for all to authenticated
using (organization_id = public.current_organization_id() and public.is_org_admin())
with check (organization_id = public.current_organization_id() and public.is_org_admin());

create policy preferences_own on public.user_preferences for all to authenticated
using (profile_id = auth.uid()) with check (profile_id = auth.uid());

create policy courses_read on public.courses for select to authenticated
using (organization_id = public.current_organization_id() and (public.enrolled_in_course(id) or public.is_org_admin()));
create policy courses_manage on public.courses for all to authenticated
using (organization_id = public.current_organization_id() and (public.teaches_course(id) or public.is_org_admin()))
with check (organization_id = public.current_organization_id() and (created_by = auth.uid() or public.is_org_admin()));

create policy memberships_read on public.course_memberships for select to authenticated
using (public.enrolled_in_course(course_id) or public.is_org_admin());
create policy memberships_manage on public.course_memberships for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());

create policy invitations_manage on public.course_invitations for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());

create policy units_read on public.course_units for select to authenticated
using (public.enrolled_in_course(course_id) and (publication_status = 'published' or public.teaches_course(course_id) or public.is_org_admin()));
create policy units_manage on public.course_units for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());

create policy materials_read on public.course_materials for select to authenticated
using (public.enrolled_in_course(course_id) and (publication_status = 'published' or public.teaches_course(course_id) or public.is_org_admin()));
create policy materials_manage on public.course_materials for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());
create policy material_attachments_read on public.material_attachments for select to authenticated
using (exists (select 1 from public.course_materials m where m.id = material_id and public.enrolled_in_course(m.course_id) and (m.publication_status = 'published' or public.teaches_course(m.course_id) or public.is_org_admin())));
create policy material_attachments_manage on public.material_attachments for all to authenticated
using (exists (select 1 from public.course_materials m where m.id = material_id and (public.teaches_course(m.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.course_materials m where m.id = material_id and (public.teaches_course(m.course_id) or public.is_org_admin())));

create policy assignments_read on public.assignments for select to authenticated
using (public.enrolled_in_course(course_id) and (publication_status = 'published' or public.teaches_course(course_id) or public.is_org_admin()));
create policy assignments_manage on public.assignments for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());
create policy assignment_attachments_read on public.assignment_attachments for select to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and public.enrolled_in_course(a.course_id) and (a.publication_status = 'published' or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy assignment_attachments_manage on public.assignment_attachments for all to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy assignment_overrides_read on public.assignment_overrides for select to authenticated
using (profile_id = auth.uid() or exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy assignment_overrides_manage on public.assignment_overrides for all to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())));

create policy submissions_read on public.submissions for select to authenticated
using (student_id = auth.uid() or exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy submission_versions_read on public.submission_versions for select to authenticated
using (exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (s.student_id = auth.uid() or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy submission_attachments_read on public.submission_attachments for select to authenticated
using (exists (select 1 from public.submission_versions v join public.submissions s on s.id = v.submission_id join public.assignments a on a.id = s.assignment_id where v.id = submission_version_id and (s.student_id = auth.uid() or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy submission_events_read on public.submission_events for select to authenticated
using (exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (s.student_id = auth.uid() or public.teaches_course(a.course_id) or public.is_org_admin())));

create policy grades_read on public.grades for select to authenticated
using (
  (grade_status = 'released' and exists (select 1 from public.submissions s where s.id = submission_id and s.student_id = auth.uid()))
  or exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (public.teaches_course(a.course_id) or public.is_org_admin()))
);
create policy grades_manage on public.grades for all to authenticated
using (exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (public.teaches_course(a.course_id) or public.is_org_admin())));

create policy rubrics_read on public.rubrics for select to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and public.enrolled_in_course(a.course_id)));
create policy rubrics_manage on public.rubrics for all to authenticated
using (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.assignments a where a.id = assignment_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy rubric_criteria_read on public.rubric_criteria for select to authenticated
using (exists (select 1 from public.rubrics r join public.assignments a on a.id = r.assignment_id where r.id = rubric_id and public.enrolled_in_course(a.course_id)));
create policy rubric_criteria_manage on public.rubric_criteria for all to authenticated
using (exists (select 1 from public.rubrics r join public.assignments a on a.id = r.assignment_id where r.id = rubric_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.rubrics r join public.assignments a on a.id = r.assignment_id where r.id = rubric_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy rubric_levels_read on public.rubric_levels for select to authenticated
using (exists (select 1 from public.rubric_criteria c join public.rubrics r on r.id = c.rubric_id join public.assignments a on a.id = r.assignment_id where c.id = criterion_id and public.enrolled_in_course(a.course_id)));
create policy rubric_levels_manage on public.rubric_levels for all to authenticated
using (exists (select 1 from public.rubric_criteria c join public.rubrics r on r.id = c.rubric_id join public.assignments a on a.id = r.assignment_id where c.id = criterion_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.rubric_criteria c join public.rubrics r on r.id = c.rubric_id join public.assignments a on a.id = r.assignment_id where c.id = criterion_id and (public.teaches_course(a.course_id) or public.is_org_admin())));
create policy rubric_scores_read on public.rubric_scores for select to authenticated
using (exists (select 1 from public.grades g join public.submissions s on s.id = g.submission_id join public.assignments a on a.id = s.assignment_id where g.id = grade_id and ((s.student_id = auth.uid() and g.grade_status = 'released') or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy rubric_scores_manage on public.rubric_scores for all to authenticated
using (exists (select 1 from public.grades g join public.submissions s on s.id = g.submission_id join public.assignments a on a.id = s.assignment_id where g.id = grade_id and (public.teaches_course(a.course_id) or public.is_org_admin())))
with check (exists (select 1 from public.grades g join public.submissions s on s.id = g.submission_id join public.assignments a on a.id = s.assignment_id where g.id = grade_id and (public.teaches_course(a.course_id) or public.is_org_admin())));

create policy announcements_read on public.announcements for select to authenticated
using (public.enrolled_in_course(course_id) and (status = 'published' or public.teaches_course(course_id) or public.is_org_admin()));
create policy announcements_manage on public.announcements for all to authenticated
using (public.teaches_course(course_id) or public.is_org_admin())
with check (public.teaches_course(course_id) or public.is_org_admin());

create policy comments_read on public.private_comments for select to authenticated
using (exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (s.student_id = auth.uid() or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy comments_create on public.private_comments for insert to authenticated
with check (author_id = auth.uid() and exists (select 1 from public.submissions s join public.assignments a on a.id = s.assignment_id where s.id = submission_id and (s.student_id = auth.uid() or public.teaches_course(a.course_id) or public.is_org_admin())));
create policy comments_update_own on public.private_comments for update to authenticated
using (author_id = auth.uid()) with check (author_id = auth.uid());

create policy notifications_own_read on public.notifications for select to authenticated
using (recipient_id = auth.uid());
create policy notifications_own_update on public.notifications for update to authenticated
using (recipient_id = auth.uid()) with check (recipient_id = auth.uid());
create policy audit_admin_read on public.audit_events for select to authenticated
using (organization_id = public.current_organization_id() and public.is_org_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'course-files',
  'course-files',
  false,
  52428800,
  array['application/pdf','image/jpeg','image/png','image/webp','text/plain','text/csv','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
)
on conflict (id) do update set public = false;

create policy storage_authorized_read on storage.objects for select to authenticated
using (
  bucket_id = 'course-files'
  and (storage.foldername(name))[1] = 'organizations'
  and (storage.foldername(name))[2] = public.current_organization_id()::text
);
create policy storage_authorized_upload on storage.objects for insert to authenticated
with check (
  bucket_id = 'course-files'
  and (storage.foldername(name))[1] = 'organizations'
  and (storage.foldername(name))[2] = public.current_organization_id()::text
  and owner_id = auth.uid()::text
);
create policy storage_owner_delete on storage.objects for delete to authenticated
using (bucket_id = 'course-files' and owner_id = auth.uid()::text);

commit;
