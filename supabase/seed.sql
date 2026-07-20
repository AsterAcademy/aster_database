-- Fictional development data only. All accounts use the reserved .test domain.
-- Password for every local account: AsterDemo!2026

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change, email_change_token_new
)
select
  '00000000-0000-0000-0000-000000000000',
  user_id,
  'authenticated',
  'authenticated',
  email,
  crypt('AsterDemo!2026', gen_salt('bf')),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  jsonb_build_object('display_name', display_name),
  now(),
  now(),
  '',
  '',
  '',
  ''
from (values
  ('00000000-0000-0000-0000-000000000001'::uuid, 'admin@aster-academy.example.test', 'Samir Cole'),
  ('00000000-0000-0000-0000-000000000011'::uuid, 'elena.park@aster-academy.example.test', 'Dr. Elena Park'),
  ('00000000-0000-0000-0000-000000000012'::uuid, 'adrian.cole@aster-academy.example.test', 'Mr. Adrian Cole'),
  ('00000000-0000-0000-0000-000000000101'::uuid, 'maya.rivera@aster-academy.example.test', 'Maya Rivera'),
  ('00000000-0000-0000-0000-000000000102'::uuid, 'theo.brooks@aster-academy.example.test', 'Theo Brooks'),
  ('00000000-0000-0000-0000-000000000103'::uuid, 'nia.patel@aster-academy.example.test', 'Nia Patel'),
  ('00000000-0000-0000-0000-000000000104'::uuid, 'jordan.lee@aster-academy.example.test', 'Jordan Lee')
) as users(user_id, email, display_name)
on conflict (id) do nothing;

insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
select id::text, id, jsonb_build_object('sub', id::text, 'email', email), 'email', now(), now(), now()
from auth.users
where email like '%@aster-academy.example.test'
on conflict (provider_id, provider) do nothing;

insert into public.organizations (id, name, slug)
values ('01000000-0000-0000-0000-000000000001', 'Aster Academy', 'aster-academy')
on conflict (id) do nothing;

insert into public.organization_branding (
  id, organization_id, logo_path, logo_alt_text, primary_color, secondary_color, accent_color
) values (
  '02000000-0000-0000-0000-000000000001',
  '01000000-0000-0000-0000-000000000001',
  '/branding/aster-academy-logo.svg',
  'Aster Academy.',
  '#17324D',
  '#2F6F5E',
  '#A85F26'
) on conflict (id) do nothing;

insert into public.profiles (id, organization_id, first_name, last_name, display_name, role, timezone)
values
  ('00000000-0000-0000-0000-000000000001','01000000-0000-0000-0000-000000000001','Samir','Cole','Samir Cole','administrator','America/New_York'),
  ('00000000-0000-0000-0000-000000000011','01000000-0000-0000-0000-000000000001','Elena','Park','Dr. Elena Park','instructor','America/New_York'),
  ('00000000-0000-0000-0000-000000000012','01000000-0000-0000-0000-000000000001','Adrian','Cole','Mr. Adrian Cole','instructor','America/New_York'),
  ('00000000-0000-0000-0000-000000000101','01000000-0000-0000-0000-000000000001','Maya','Rivera','Maya Rivera','student','America/New_York'),
  ('00000000-0000-0000-0000-000000000102','01000000-0000-0000-0000-000000000001','Theo','Brooks','Theo Brooks','student','America/New_York'),
  ('00000000-0000-0000-0000-000000000103','01000000-0000-0000-0000-000000000001','Nia','Patel','Nia Patel','student','America/New_York'),
  ('00000000-0000-0000-0000-000000000104','01000000-0000-0000-0000-000000000001','Jordan','Lee','Jordan Lee','student','America/New_York')
on conflict (id) do nothing;

insert into public.user_preferences (profile_id)
select id from public.profiles
on conflict (profile_id) do nothing;

insert into public.courses (
  id, organization_id, title, slug, section, description, status, constellation_seed, created_by
) values
  ('10000000-0000-0000-0000-000000000001','01000000-0000-0000-0000-000000000001','Mathematics','mathematics','MATH','Algebra, functions, modeling, and mathematical reasoning.','active',17,'00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000002','01000000-0000-0000-0000-000000000001','Computer Science','computer-science','CS','Programming fundamentals, problem solving, and responsible computing.','active',31,'00000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000003','01000000-0000-0000-0000-000000000001','Humanities','humanities','HUM','History, literature, evidence, and cultural interpretation.','active',53,'00000000-0000-0000-0000-000000000012')
on conflict (id) do nothing;

insert into public.course_memberships (course_id, profile_id, membership_role, enrollment_status, enrolled_at)
values
  ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000011','instructor','active',now()),
  ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000012','instructor','active',now()),
  ('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000011','instructor','active',now()),
  ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000101','student','active',now()),
  ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000102','student','active',now()),
  ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000103','student','active',now()),
  ('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000104','student','active',now()),
  ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000101','student','active',now()),
  ('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000102','student','active',now()),
  ('10000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000103','student','active',now())
on conflict do nothing;

insert into public.course_units (id, course_id, title, description, position, publication_status, published_at)
values
  ('11000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Linear relationships','Represent change using tables, graphs, and equations.',1,'published',now()),
  ('11000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','Functions and testing','Write reusable Python functions and verify their behavior.',1,'published',now()),
  ('11000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','Reading primary sources','Analyze perspective, context, and evidence in historical documents.',1,'published',now())
on conflict (id) do nothing;

insert into public.assignments (
  id, course_id, unit_id, title, instructions, position, points_possible,
  due_at, publication_status, published_at, created_by
) values
  ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001','Linear Models Checkpoint','Solve the linear-model problems and explain each parameter in context.',1,20,now() + interval '1 day','published',now(),'00000000-0000-0000-0000-000000000011'),
  ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','11000000-0000-0000-0000-000000000002','Python Functions Lab','Complete three functions, include tests, and explain one debugging decision.',1,25,now() + interval '3 days','published',now(),'00000000-0000-0000-0000-000000000012'),
  ('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','11000000-0000-0000-0000-000000000003','Primary Source Reflection','Analyze one source using historical context and two pieces of evidence.',1,15,now() + interval '5 days','published',now(),'00000000-0000-0000-0000-000000000012'),
  ('20000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001','Systems of Equations Practice','Model and solve two systems of equations.',2,20,now() + interval '10 days','draft',null,'00000000-0000-0000-0000-000000000011')
on conflict (id) do nothing;

insert into public.submissions (
  id, assignment_id, student_id, current_status, latest_version_number, submitted_at, returned_at, graded_at
) values
  ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000101','submitted',1,now() - interval '2 days',null,null),
  ('30000000-0000-0000-0000-000000000002','20000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000102','late',1,now() - interval '2 hours',null,null),
  ('30000000-0000-0000-0000-000000000003','20000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000101','returned',1,now() - interval '1 day',now(),null),
  ('30000000-0000-0000-0000-000000000004','20000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000103','graded',1,now() - interval '2 days',now() - interval '1 day',now() - interval '1 day'),
  ('30000000-0000-0000-0000-000000000005','20000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000104','missing',0,null,null,null)
on conflict (id) do nothing;

insert into public.submission_versions (id, submission_id, version_number, text_response, state, created_by)
values
  ('31000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001',1,'The slope is 3 because the output increases by three for every one-unit increase in the input.','submitted','00000000-0000-0000-0000-000000000101'),
  ('31000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000002',1,'I checked the model against all four values in the table.','submitted','00000000-0000-0000-0000-000000000102'),
  ('31000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000002',1,'Each function now has tests for normal input and an edge case.','locked','00000000-0000-0000-0000-000000000101'),
  ('31000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000004',1,'The author’s position shaped which events were emphasized in the account.','locked','00000000-0000-0000-0000-000000000103')
on conflict (id) do nothing;

insert into public.grades (id, submission_id, score, grade_status, private_feedback, graded_by, graded_at, released_at)
values
  ('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003',22,'draft','Add one more sensory detail before resubmitting.','00000000-0000-0000-0000-000000000012',now(),null),
  ('40000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000004',14,'released','Strong observations and a thoughtful pattern explanation.','00000000-0000-0000-0000-000000000011',now(),now())
on conflict (id) do nothing;

insert into public.rubrics (id, assignment_id, title)
values ('50000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Linear models rubric')
on conflict (id) do nothing;
insert into public.rubric_criteria (id, rubric_id, title, description, position, points_possible)
values
  ('51000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','Mathematical reasoning','Model matches the evidence and is interpreted correctly.',1,10),
  ('51000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000001','Clear representation','Work is labeled and the explanation is easy to follow.',2,10)
on conflict (id) do nothing;

insert into public.announcements (course_id, title, body, status, is_pinned, published_at, created_by)
values
  ('10000000-0000-0000-0000-000000000001','Checkpoint review posted','The review sheet and answer-check guide are available in Unit 2.','published',true,now(),'00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000002','Lab starter files updated','Download the latest starter file before beginning the functions lab.','published',false,now(),'00000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000003','Source packet reminder','Bring the annotated source packet to Thursday’s discussion.','published',false,now(),'00000000-0000-0000-0000-000000000012');

insert into public.notifications (recipient_id, notification_type, title, body, target_path)
values
  ('00000000-0000-0000-0000-000000000101','work_returned','Your instructor returned Python Functions Lab','Open the assignment to read private feedback.','/assignments/20000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000101','upcoming_deadline','Linear Models Checkpoint is due tomorrow','Your draft is saved.','/assignments/20000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000103','grade_released','Your Primary Source Reflection grade is ready','Open the assignment to view feedback.','/assignments/20000000-0000-0000-0000-000000000003');
