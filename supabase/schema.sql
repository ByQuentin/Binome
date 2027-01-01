-- BINÔME — tables for member-only favourites and daily quiz scoring.
-- Run this file in the Supabase SQL Editor after creating your project.

create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  sheet_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, sheet_id)
);

create table if not exists public.daily_quiz_answers (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_date date not null,
  question_id text not null,
  selected_index smallint not null check (selected_index between 0 and 5),
  points smallint not null check (points between 1 and 2),
  created_at timestamptz not null default now(),
  primary key (user_id, question_date)
);

alter table public.user_favorites enable row level security;
alter table public.daily_quiz_answers enable row level security;

drop policy if exists "Members can read their own favourites" on public.user_favorites;
create policy "Members can read their own favourites"
  on public.user_favorites for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Members can add their own favourites" on public.user_favorites;
create policy "Members can add their own favourites"
  on public.user_favorites for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Members can delete their own favourites" on public.user_favorites;
create policy "Members can delete their own favourites"
  on public.user_favorites for delete
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Members can read their own daily answers" on public.daily_quiz_answers;
create policy "Members can read their own daily answers"
  on public.daily_quiz_answers for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Members can submit one daily answer" on public.daily_quiz_answers;
create policy "Members can submit one daily answer"
  on public.daily_quiz_answers for insert
  to authenticated
  with check (auth.uid() = user_id);
