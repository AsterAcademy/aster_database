begin;

-- Return the immutable version id so the server can associate a validated upload
-- with the exact submission attempt created by this transaction.
create or replace function public.submit_assignment(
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

  insert into public.submission_versions(
    submission_id, version_number, text_response, submitted_url, state, created_by
  )
  values (
    v_submission.id,
    v_submission.latest_version_number,
    nullif(trim(p_text_response), ''),
    nullif(trim(p_submitted_url), ''),
    'submitted',
    auth.uid()
  )
  returning * into v_version;

  insert into public.submission_events(
    submission_id, submission_version_id, actor_id, event_type, metadata
  )
  values (
    v_submission.id,
    v_version.id,
    auth.uid(),
    'submitted',
    jsonb_build_object('server_time', now(), 'late', v_status = 'late')
  );

  return v_version.id;
end;
$$;

grant execute on function public.submit_assignment(uuid,text,text) to authenticated;

create policy submission_attachments_create_own
on public.submission_attachments
for insert
to authenticated
with check (
  exists (
    select 1
    from public.submission_versions v
    join public.submissions s on s.id = v.submission_id
    where v.id = submission_version_id
      and s.student_id = auth.uid()
      and v.created_by = auth.uid()
  )
);

drop policy if exists storage_authorized_read on storage.objects;
create policy storage_authorized_read
on storage.objects
for select
to authenticated
using (
  bucket_id = 'course-files'
  and (storage.foldername(name))[1] = 'organizations'
  and (storage.foldername(name))[2] = public.current_organization_id()::text
  and (
    (storage.foldername(name))[3] is distinct from 'submissions'
    or exists (
      select 1
      from public.submission_versions v
      join public.submissions s on s.id = v.submission_id
      join public.assignments a on a.id = s.assignment_id
      where v.id::text = (storage.foldername(name))[4]
        and (
          s.student_id = auth.uid()
          or public.teaches_course(a.course_id)
          or public.is_org_admin()
        )
    )
  )
);

drop policy if exists storage_authorized_upload on storage.objects;
create policy storage_authorized_upload
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'course-files'
  and (storage.foldername(name))[1] = 'organizations'
  and (storage.foldername(name))[2] = public.current_organization_id()::text
  and owner_id = auth.uid()::text
  and (
    (storage.foldername(name))[3] is distinct from 'submissions'
    or exists (
      select 1
      from public.submission_versions v
      join public.submissions s on s.id = v.submission_id
      where v.id::text = (storage.foldername(name))[4]
        and s.student_id = auth.uid()
        and v.created_by = auth.uid()
    )
  )
);

commit;
