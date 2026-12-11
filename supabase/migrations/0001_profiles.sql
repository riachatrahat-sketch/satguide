-- Step 1: every signed-up student becomes a profile (= a lead for the funnel).
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  role text not null default 'student' check (role in ('student','admin')),
  target_score int check (target_score between 400 and 1600),
  test_date date,
  time_zone text,
  marketing_opt_in boolean not null default false,  -- consent for email/WhatsApp reminders
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "own profile read" on public.profiles
  for select using (auth.uid() = id);

-- Students may edit their own row but cannot promote themselves to admin.
create policy "own profile update" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = 'student');

-- Admin check helper used by later admin-panel policies.
create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "admin read all profiles" on public.profiles
  for select using (public.is_admin());

-- Auto-create the profile on sign-up (email or Google).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email,
          coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'));
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
