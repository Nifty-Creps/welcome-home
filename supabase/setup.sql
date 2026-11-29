create table if not exists public.community_questions (
 id uuid primary key default gen_random_uuid(),
 question text not null check (char_length(btrim(question)) between 12 and 500),
 category text not null check (category in ('Family','Prayer','First steps','Fasting')),
 display_name text not null default 'Anonymous' check (char_length(btrim(display_name)) between 1 and 40),
 status text not null default 'pending' check (status in ('pending','published','rejected')),
 is_featured boolean not null default false,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);

create table if not exists public.community_answers (
 id uuid primary key default gen_random_uuid(),
 question_id uuid not null references public.community_questions(id) on delete cascade,
 body text not null check (char_length(btrim(body)) between 1 and 4000),
 display_name text not null default 'Revert Guide' check (char_length(btrim(display_name)) between 1 and 60),
 is_published boolean not null default true,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);

create index if not exists community_questions_status_created_at_idx
 on public.community_questions(status,created_at desc);
create index if not exists community_questions_category_created_at_idx
 on public.community_questions(category,created_at desc);
create index if not exists community_answers_question_id_idx
 on public.community_answers(question_id,created_at);

alter table public.community_questions enable row level security;
alter table public.community_answers enable row level security;

grant select on public.community_questions,public.community_answers to anon,authenticated;
grant insert on public.community_questions to authenticated;

drop policy if exists "Anyone can read published questions" on public.community_questions;
create policy "Anyone can read published questions"
 on public.community_questions for select to anon,authenticated
 using (status='published');

drop policy if exists "Members can submit questions for review" on public.community_questions;
create policy "Members can submit questions for review"
 on public.community_questions for insert to authenticated
 with check (
  created_by=(select auth.uid())
  and status='pending'
  and is_featured=false
 );

drop policy if exists "Anyone can read answers to published questions" on public.community_answers;
create policy "Anyone can read answers to published questions"
 on public.community_answers for select to anon,authenticated
 using (
  is_published=true
  and exists (
   select 1 from public.community_questions q
   where q.id=question_id and q.status='published'
  )
 );

insert into public.community_questions (id,question,category,display_name,status,is_featured)
values
 ('10000000-0000-4000-8000-000000000001','My parents don''t want me to pray. What should I do?','Family','Revert Guide','published',true),
 ('10000000-0000-4000-8000-000000000002','Can I pray sitting down at work?','Prayer','Revert Guide','published',false),
 ('10000000-0000-4000-8000-000000000003','I forgot and ate during a fast. Is it broken?','Fasting','Revert Guide','published',false),
 ('10000000-0000-4000-8000-000000000004','I only know a few surahs. Can I still learn to pray?','First steps','Revert Guide','published',false),
 ('10000000-0000-4000-8000-000000000005','Do I have to tell my family that I converted?','Family','Revert Guide','published',false),
 ('10000000-0000-4000-8000-000000000006','Where should I begin after taking my shahada?','First steps','Revert Guide','published',false)
on conflict (id) do nothing;

insert into public.community_answers (id,question_id,body,display_name,is_published)
values
 ('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','That can feel difficult when people you love do not understand. You can take time, share only what feels safe, and seek support from someone you trust. If you are worried about your safety or housing, prioritize your safety and contact a trusted local support service.','Revert Guide',true),
 ('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000002','If you can, look for a clean, quiet place and ask your workplace about a short break. If illness or a genuine barrier makes standing difficult, there are accommodations; details depend on your circumstances and teaching tradition, so ask a trusted local teacher.','Revert Guide',true),
 ('20000000-0000-4000-8000-000000000003','10000000-0000-4000-8000-000000000003','Many Islamic teachings say that eating or drinking forgetfully does not invalidate the fast. Stop when you remember and continue. If your circumstances are different or you are unsure, ask a trusted teacher from your community.','Revert Guide',true),
 ('20000000-0000-4000-8000-000000000004','10000000-0000-4000-8000-000000000004','Learning takes time. Keep building your recitation a little at a time and ask a trusted teacher what to focus on first. You do not need to master everything before seeking support or beginning to learn prayer.','Revert Guide',true),
 ('20000000-0000-4000-8000-000000000005','10000000-0000-4000-8000-000000000005','You can take time to decide what to share and when. Consider your safety, readiness, and circumstances, and speak with someone trustworthy if you need support planning the conversation.','Revert Guide',true),
 ('20000000-0000-4000-8000-000000000006','10000000-0000-4000-8000-000000000006','Start with the essentials and learn gradually: find a supportive, trustworthy community, learn how to pray, and make space for questions. A knowledgeable teacher can help you choose a calm first step.','Revert Guide',true)
on conflict (id) do nothing;
