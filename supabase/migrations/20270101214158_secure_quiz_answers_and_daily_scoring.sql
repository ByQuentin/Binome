create or replace view public.quiz_questions_public
with (security_invoker = true)
as
select id, category, question, answers, explanation, sort_order, updated_at, updated_by
from public.quiz_questions;

revoke select on public.quiz_questions from anon, authenticated;
grant select (id, category, question, answers, explanation, sort_order, updated_at, updated_by)
  on public.quiz_questions to anon, authenticated;
grant select on public.quiz_questions_public to anon, authenticated;

create or replace function private.fnv1a_ascii(input_text text)
returns bigint language plpgsql immutable set search_path = ''
as $$
declare hash_value bigint := 2166136261;
declare i integer;
begin
  for i in 1..char_length(input_text) loop
    hash_value := (hash_value # ascii(substr(input_text, i, 1)));
    hash_value := (hash_value * 16777619) % 4294967296;
  end loop;
  return hash_value;
end;
$$;
revoke all on function private.fnv1a_ascii(text) from public, anon, authenticated;

create or replace function private.daily_question_for_date(p_date date)
returns text language plpgsql stable security definer set search_path = ''
as $$
declare total integer;
declare multiplier bigint;
declare offset_value bigint;
declare day_number bigint;
declare question_index bigint;
declare a bigint;
declare b bigint;
declare temp bigint;
declare question_identifier text;
begin
  select count(*) into total from public.quiz_questions;
  if total <= 0 then return null; end if;
  if total = 52 then
    multiplier := 37;
    offset_value := 21;
  else
    multiplier := mod(private.fnv1a_ascii('binome-daily-' || total::text), total);
    if multiplier = 0 then multiplier := 1; end if;
    a := multiplier;
    b := total;
    while b <> 0 loop
      temp := mod(a,b);
      a := b;
      b := temp;
    end loop;
    while a <> 1 loop
      multiplier := mod(multiplier + 1, total);
      if multiplier = 0 then multiplier := 1; end if;
      a := multiplier;
      b := total;
      while b <> 0 loop
        temp := mod(a,b);
        a := b;
        b := temp;
      end loop;
    end loop;
    offset_value := mod(private.fnv1a_ascii('binome-offset-' || total::text), total);
  end if;
  day_number := p_date - date '1970-01-01';
  question_index := mod(mod(day_number,total) * multiplier + offset_value,total);
  select q.id into question_identifier
  from public.quiz_questions q
  order by q.category collate "fr-FR-x-icu", q.question collate "fr-FR-x-icu"
  offset question_index limit 1;
  return question_identifier;
end;
$$;
revoke all on function private.daily_question_for_date(date) from public, anon, authenticated;

create or replace function private.check_quiz_answer(p_question_id text, p_selected_index smallint)
returns table(is_correct boolean, explanation text)
language plpgsql security definer set search_path = ''
as $$
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if p_selected_index < 0 or p_selected_index > 3 then raise exception 'Réponse invalide'; end if;
  return query
    select (q.correct_index = p_selected_index), q.explanation
    from public.quiz_questions q where q.id = p_question_id;
  if not found then raise exception 'Question introuvable'; end if;
end;
$$;
revoke all on function private.check_quiz_answer(text,smallint) from public, anon, authenticated;
grant execute on function private.check_quiz_answer(text,smallint) to authenticated;

create or replace function public.check_quiz_answer(p_question_id text, p_selected_index smallint)
returns table(is_correct boolean, explanation text)
language sql security invoker set search_path = ''
as $$ select * from private.check_quiz_answer(p_question_id,p_selected_index); $$;
revoke all on function public.check_quiz_answer(text,smallint) from public, anon;
grant execute on function public.check_quiz_answer(text,smallint) to authenticated;

create or replace function private.submit_daily_quiz_answer(p_question_id text, p_selected_index smallint, p_question_date date)
returns table(selected_index smallint, points smallint, question_date date, is_correct boolean, explanation text)
language plpgsql security definer set search_path = ''
as $$
declare expected_question text;
declare inserted_row public.daily_quiz_answers%rowtype;
declare expected_index smallint;
declare answer_explanation text;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if p_question_date <> (now() at time zone 'Europe/Paris')::date then raise exception 'La date de la question du jour est invalide'; end if;
  if p_selected_index < 0 or p_selected_index > 3 then raise exception 'Réponse invalide'; end if;
  expected_question := private.daily_question_for_date(p_question_date);
  if expected_question is distinct from p_question_id then raise exception 'Cette question ne correspond pas à la question du jour'; end if;
  select q.correct_index,q.explanation into expected_index,answer_explanation
  from public.quiz_questions q where q.id = p_question_id;
  if expected_index is null then raise exception 'Question introuvable'; end if;
  insert into public.daily_quiz_answers(user_id,question_date,question_id,selected_index,points)
  values ((select auth.uid()),p_question_date,p_question_id,p_selected_index,1)
  returning * into inserted_row;
  return query select inserted_row.selected_index,inserted_row.points,inserted_row.question_date,
    (inserted_row.selected_index=expected_index),coalesce(answer_explanation,'');
exception
  when unique_violation then raise exception 'Vous avez déjà répondu à la question du jour';
end;
$$;
revoke all on function private.submit_daily_quiz_answer(text,smallint,date) from public, anon, authenticated;
grant execute on function private.submit_daily_quiz_answer(text,smallint,date) to authenticated;

create or replace function public.submit_daily_quiz_answer(p_question_id text, p_selected_index smallint, p_question_date date)
returns table(selected_index smallint, points smallint, question_date date, is_correct boolean, explanation text)
language sql security invoker set search_path = ''
as $$ select * from private.submit_daily_quiz_answer(p_question_id,p_selected_index,p_question_date); $$;
revoke all on function public.submit_daily_quiz_answer(text,smallint,date) from public, anon;
grant execute on function public.submit_daily_quiz_answer(text,smallint,date) to authenticated;
revoke insert on public.daily_quiz_answers from anon, authenticated;

create or replace function private.get_editor_quiz_questions()
returns table(id text, category text, question text, answers jsonb, correct_index smallint, explanation text, sort_order integer, updated_at timestamptz, updated_by uuid)
language plpgsql security definer set search_path = ''
as $$
begin
  if not (select private.is_editor_or_admin()) then raise exception 'Accès réservé aux éditeurs et administrateurs'; end if;
  return query select q.id,q.category,q.question,q.answers,q.correct_index,q.explanation,q.sort_order,q.updated_at,q.updated_by
    from public.quiz_questions q
    order by q.category collate "fr-FR-x-icu", q.question collate "fr-FR-x-icu";
end;
$$;
revoke all on function private.get_editor_quiz_questions() from public, anon, authenticated;
grant execute on function private.get_editor_quiz_questions() to authenticated;

create or replace function public.get_editor_quiz_questions()
returns table(id text, category text, question text, answers jsonb, correct_index smallint, explanation text, sort_order integer, updated_at timestamptz, updated_by uuid)
language sql security invoker set search_path = ''
as $$ select * from private.get_editor_quiz_questions(); $$;
revoke all on function public.get_editor_quiz_questions() from public, anon;
grant execute on function public.get_editor_quiz_questions() to authenticated;
