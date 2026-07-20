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
  ('00000000-0000-0000-0000-000000000011'::uuid, 'nova.fields@aster-academy.example.test', 'Dr. Nova Fields'),
  ('00000000-0000-0000-0000-000000000012'::uuid, 'lila.quill@aster-academy.example.test', 'Lila Quill'),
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
  '#4338CA',
  '#0F766E',
  '#F59E0B'
) on conflict (id) do nothing;

insert into public.profiles (id, organization_id, first_name, last_name, display_name, role, timezone)
values
  ('00000000-0000-0000-0000-000000000001','01000000-0000-0000-0000-000000000001','Samir','Cole','Samir Cole','administrator','America/New_York'),
  ('00000000-0000-0000-0000-000000000011','01000000-0000-0000-0000-000000000001','Nova','Fields','Dr. Nova Fields','instructor','America/New_York'),
  ('00000000-0000-0000-0000-000000000012','01000000-0000-0000-0000-000000000001','Lila','Quill','Lila Quill','instructor','America/New_York'),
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
  ('10000000-0000-0000-0000-000000000001','01000000-0000-0000-0000-000000000001','Algebra Adventures','algebra-adventures','AA-01','Patterns, equations, and mathematical reasoning.','active',17,'00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000002','01000000-0000-0000-0000-000000000001','Storycraft Studio','storycraft-studio','SS-02','Creative writing through character, setting, and revision.','active',31,'00000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000003','01000000-0000-0000-0000-000000000001','Earth & Orbit','earth-and-orbit','EO-03','Observe Earth systems and our place in space.','active',53,'00000000-0000-0000-0000-000000000011')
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
  ('11000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Patterns and relationships','Describe and generalize visual and numerical patterns.',1,'published',now()),
  ('11000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','Character constellations','Build memorable characters through purposeful detail.',1,'published',now()),
  ('11000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','Observing the Moon','Record patterns in the Moon’s appearance and motion.',1,'published',now())
on conflict (id) do nothing;

insert into public.assignments (
  id, course_id, unit_id, title, instructions, position, points_possible,
  due_at, publication_status, published_at, created_by
) values
  ('20000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001','Patterns in the Night Sky','Describe three patterns and write a rule for each.',1,20,now() - interval '1 day','published',now(),'00000000-0000-0000-0000-000000000011'),
  ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002','11000000-0000-0000-0000-000000000002','Character Constellations','Create a character map and a one-page scene.',1,25,now() + interval '3 days','published',now(),'00000000-0000-0000-0000-000000000012'),
  ('20000000-0000-0000-0000-000000000003','10000000-0000-0000-0000-000000000003','11000000-0000-0000-0000-000000000003','Moon Journal','Record five nights of observations and explain one pattern.',1,15,now() - interval '1 day','published',now(),'00000000-0000-0000-0000-000000000011'),
  ('20000000-0000-0000-0000-000000000004','10000000-0000-0000-0000-000000000001','11000000-0000-0000-0000-000000000001','Equation Gallery','Create an illustrated equation gallery.',2,20,now() + interval '10 days','draft',null,'00000000-0000-0000-0000-000000000011')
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
  ('31000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001',1,'I noticed that each group grows by three.','submitted','00000000-0000-0000-0000-000000000101'),
  ('31000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000002',1,'The difference stays constant across the table.','submitted','00000000-0000-0000-0000-000000000102'),
  ('31000000-0000-0000-0000-000000000003','30000000-0000-0000-0000-000000000003',1,'My character hides uncertainty behind jokes.','locked','00000000-0000-0000-0000-000000000101'),
  ('31000000-0000-0000-0000-000000000004','30000000-0000-0000-0000-000000000004',1,'The illuminated portion increased each night.','locked','00000000-0000-0000-0000-000000000103')
on conflict (id) do nothing;

insert into public.grades (id, submission_id, score, grade_status, private_feedback, graded_by, graded_at, released_at)
values
  ('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000003',22,'draft','Add one more sensory detail before resubmitting.','00000000-0000-0000-0000-000000000012',now(),null),
  ('40000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000004',14,'released','Strong observations and a thoughtful pattern explanation.','00000000-0000-0000-0000-000000000011',now(),now())
on conflict (id) do nothing;

insert into public.rubrics (id, assignment_id, title)
values ('50000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','Pattern reasoning rubric')
on conflict (id) do nothing;
insert into public.rubric_criteria (id, rubric_id, title, description, position, points_possible)
values
  ('51000000-0000-0000-0000-000000000001','50000000-0000-0000-0000-000000000001','Pattern reasoning','Rule matches the evidence and predicts correctly.',1,10),
  ('51000000-0000-0000-0000-000000000002','50000000-0000-0000-0000-000000000001','Mathematical communication','Reasoning is clear and appropriately labeled.',2,10)
on conflict (id) do nothing;

insert into public.announcements (course_id, title, body, status, is_pinned, published_at, created_by)
values
  ('10000000-0000-0000-0000-000000000001','Pattern lab materials are ready','Bring your notebook and curiosity to tomorrow’s lab.','published',true,now(),'00000000-0000-0000-0000-000000000011'),
  ('10000000-0000-0000-0000-000000000002','Studio sharing circle','Our optional sharing circle begins Thursday at 3:30.','published',false,now(),'00000000-0000-0000-0000-000000000012'),
  ('10000000-0000-0000-0000-000000000003','Moon observation reminder','Cloudy nights can be recorded as observations too.','published',false,now(),'00000000-0000-0000-0000-000000000011');

insert into public.notifications (recipient_id, notification_type, title, body, target_path)
values
  ('00000000-0000-0000-0000-000000000101','work_returned','Your instructor returned Character Constellations','Open the assignment to read private feedback.','/assignments/20000000-0000-0000-0000-000000000002'),
  ('00000000-0000-0000-0000-000000000101','upcoming_deadline','Patterns in the Night Sky is due tomorrow','Your draft is saved.','/assignments/20000000-0000-0000-0000-000000000001'),
  ('00000000-0000-0000-0000-000000000103','grade_released','Your Moon Journal grade is ready','Open the assignment to view feedback.','/assignments/20000000-0000-0000-0000-000000000003');
