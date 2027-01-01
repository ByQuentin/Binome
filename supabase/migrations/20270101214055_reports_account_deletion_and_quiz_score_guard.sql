alter table public.quiz_point_adjustments alter column created_by drop not null;
alter table public.quiz_point_adjustments drop constraint if exists quiz_point_adjustments_created_by_fkey;
alter table public.quiz_point_adjustments
  add constraint quiz_point_adjustments_created_by_fkey
  foreign key (created_by) references auth.users(id) on delete set null;

create table if not exists public.user_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  category text not null check (category in ('Erreur de contenu','Problème technique','Suggestion','Sécurité','Autre')),
  subject text not null check (char_length(btrim(subject)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 3000),
  page_path text check (page_path is null or char_length(page_path) <= 500),
  status text not null default 'Nouveau' check (status in ('Nouveau','En cours','Résolu','Fermé')),
  admin_note text check (admin_note is null or char_length(admin_note) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.user_reports enable row level security;
revoke all on public.user_reports from anon, authenticated;
grant select, insert, update on public.user_reports to authenticated;
drop policy if exists "Members can submit their own reports" on public.user_reports;
create policy "Members can submit their own reports" on public.user_reports
  for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "Members and editors can read reports" on public.user_reports;
create policy "Members and editors can read reports" on public.user_reports
  for select to authenticated using (user_id = (select auth.uid()) or (select private.is_editor_or_admin()));
drop policy if exists "Editors can manage reports" on public.user_reports;
create policy "Editors can manage reports" on public.user_reports
  for update to authenticated using ((select private.is_editor_or_admin()))
  with check ((select private.is_editor_or_admin()));

create or replace function private.enforce_user_report_rate_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare report_count integer;
begin
  if (select auth.uid()) is null or new.user_id is distinct from (select auth.uid()) then
    raise exception 'Authentication required';
  end if;
  select count(*) into report_count
  from public.user_reports r
  where r.user_id = new.user_id and r.created_at > now() - interval '1 hour';
  if report_count >= 5 then
    raise exception 'Limite de signalements atteinte. Réessayez plus tard.';
  end if;
  new.subject := btrim(new.subject);
  new.message := btrim(new.message);
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function private.enforce_user_report_rate_limit() from public, anon, authenticated;
drop trigger if exists enforce_user_report_rate_limit on public.user_reports;
create trigger enforce_user_report_rate_limit
before insert on public.user_reports
for each row execute function private.enforce_user_report_rate_limit();

create or replace function private.validate_daily_quiz_answer()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare expected_index smallint;
begin
  if (select auth.uid()) is not null and new.user_id is distinct from (select auth.uid()) then
    raise exception 'Cannot submit an answer for another member';
  end if;
  select q.correct_index into expected_index
  from public.quiz_questions q where q.id = new.question_id;
  if expected_index is null then
    raise exception 'Question introuvable';
  end if;
  if new.selected_index < 0 or new.selected_index > 3 then
    raise exception 'Réponse invalide';
  end if;
  new.points := 1 + case when new.selected_index = expected_index then 1 else 0 end;
  return new;
end;
$$;
revoke all on function private.validate_daily_quiz_answer() from public, anon, authenticated;
drop trigger if exists validate_daily_quiz_answer on public.daily_quiz_answers;
create trigger validate_daily_quiz_answer
before insert on public.daily_quiz_answers
for each row execute function private.validate_daily_quiz_answer();
