-- Step 12: settings fix, AI doubt-solving usage log.

-- Students can edit their own profile but not change their role. The old check blocked admins from editing
-- their own settings, so compare against the stored role instead of the literal 'student'.
create or replace function public.my_role() returns text
language sql security definer set search_path = public stable as $$
  select role from public.profiles where id = auth.uid();
$$;

drop policy if exists "own profile update" on public.profiles;
create policy "own profile update" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = public.my_role());

-- AI doubt-solving usage (limited free use, unlimited on paid plans). Written by the server only.
create table public.doubt_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index on public.doubt_messages (user_id, created_at desc);

alter table public.doubt_messages enable row level security;
create policy "own doubt usage" on public.doubt_messages
  for select to authenticated using (user_id = auth.uid());
