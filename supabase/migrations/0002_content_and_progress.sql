-- Steps 2-9: questions, solutions, practice, mock tests, subscriptions, tutor requests.
-- Answers live in question_keys, which students can NOT read. Only the server (service role) grades answers.

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  section text not null check (section in ('rw','math')),
  domain text not null,
  skill text not null,
  difficulty smallint not null check (difficulty between 1 and 3),
  question_type text not null check (question_type in ('mcq','spr')),
  passage text,
  stem text not null,
  choices jsonb,
  status text not null default 'published' check (status in ('draft','published')),
  -- Only original or properly licensed material is allowed (see brief). Never leaked or reconstructed real SAT questions.
  source text not null default 'original' check (source in ('original','licensed')),
  created_at timestamptz not null default now()
);
create index on public.questions (section, domain, difficulty);

create table public.question_keys (
  question_id uuid primary key references public.questions(id) on delete cascade,
  correct_answer text not null,
  explanation text not null,
  wrong_explanations jsonb not null default '{}'::jsonb
);

create table public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected text,
  is_correct boolean not null,
  time_spent_sec int not null default 0,
  created_at timestamptz not null default now()
);
create index on public.practice_attempts (user_id, created_at desc);

create table public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now()
);

-- Module 1 ('router') is the same for everyone. Module 2 has an 'easy' and a 'hard' version (adaptive).
create table public.mock_modules (
  id uuid primary key default gen_random_uuid(),
  test_id uuid not null references public.mock_tests(id) on delete cascade,
  section text not null check (section in ('rw','math')),
  module_no smallint not null check (module_no in (1,2)),
  variant text not null check (variant in ('router','easy','hard')),
  question_ids uuid[] not null default '{}',
  unique (test_id, section, module_no, variant),
  check ((module_no = 1 and variant = 'router') or (module_no = 2 and variant in ('easy','hard')))
);

create table public.mock_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  test_id uuid not null references public.mock_tests(id),
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  stage smallint not null default 0,            -- 0 RW m1, 1 RW m2, 2 Math m1, 3 Math m2, 4 done
  module_started_at timestamptz not null default now(),
  rw_route text check (rw_route in ('easy','hard')),
  math_route text check (math_route in ('easy','hard')),
  rw_score int,
  math_score int,
  total_score int,                              -- 400-1600 ESTIMATE
  report jsonb,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create index on public.mock_sessions (user_id, started_at desc);

create table public.mock_answers (
  session_id uuid not null references public.mock_sessions(id) on delete cascade,
  question_id uuid not null references public.questions(id),
  stage smallint not null,
  selected text,
  flagged boolean not null default false,
  time_spent_sec int not null default 0,
  is_correct boolean not null default false,
  primary key (session_id, question_id)
);

create table public.subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  status text not null,                         -- active, trialing, past_due, canceled, paused
  plan text,
  provider text not null default 'paddle',
  provider_customer_id text,
  provider_subscription_id text,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

create table public.tutor_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  email text not null,
  target_score int check (target_score between 400 and 1600),
  test_date date,
  time_zone text,
  budget text,
  provider text not null default 'either' check (provider in ('managed_tutors','afterbell','either')),
  notes text,
  session_id uuid references public.mock_sessions(id) on delete set null,
  status text not null default 'new' check (status in ('new','contacted','booked','closed')),
  created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
alter table public.questions enable row level security;
alter table public.question_keys enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.mock_tests enable row level security;
alter table public.mock_modules enable row level security;
alter table public.mock_sessions enable row level security;
alter table public.mock_answers enable row level security;
alter table public.subscriptions enable row level security;
alter table public.tutor_requests enable row level security;

create policy "read published questions" on public.questions
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "admin manage questions" on public.questions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- No student policy on question_keys on purpose.
create policy "admin manage keys" on public.question_keys
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "own attempts" on public.practice_attempts
  for select to authenticated using (user_id = auth.uid());
create policy "admin read attempts" on public.practice_attempts
  for select to authenticated using (public.is_admin());

create policy "read published tests" on public.mock_tests
  for select to authenticated using (status = 'published' or public.is_admin());
create policy "admin manage tests" on public.mock_tests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "read modules" on public.mock_modules
  for select to authenticated using (true);
create policy "admin manage modules" on public.mock_modules
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Sessions and answers are written only by the server (service role) so scores cannot be tampered with.
create policy "own sessions" on public.mock_sessions
  for select to authenticated using (user_id = auth.uid());
create policy "admin read sessions" on public.mock_sessions
  for select to authenticated using (public.is_admin());
create policy "own mock answers" on public.mock_answers
  for select to authenticated
  using (exists (select 1 from public.mock_sessions s where s.id = session_id and s.user_id = auth.uid()));

create policy "own subscription" on public.subscriptions
  for select to authenticated using (user_id = auth.uid());
create policy "admin read subscriptions" on public.subscriptions
  for select to authenticated using (public.is_admin());

create policy "own tutor requests read" on public.tutor_requests
  for select to authenticated using (user_id = auth.uid());
create policy "own tutor requests insert" on public.tutor_requests
  for insert to authenticated with check (user_id = auth.uid());
create policy "admin manage tutor requests" on public.tutor_requests
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
