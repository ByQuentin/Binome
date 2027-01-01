create or replace function private.check_quiz_answer(p_question_id text, p_selected_index smallint)
returns table(is_correct boolean, explanation text)
language plpgsql security definer set search_path = ''
as $$
declare today_fr date := (now() at time zone 'Europe/Paris')::date;
begin
  if (select auth.uid()) is null then raise exception 'Authentication required'; end if;
  if p_selected_index < 0 or p_selected_index > 3 then raise exception 'Réponse invalide'; end if;
  if p_question_id = private.daily_question_for_date(today_fr)
     and not exists (
       select 1 from public.daily_quiz_answers a
       where a.user_id = (select auth.uid()) and a.question_date = today_fr
     ) then
    raise exception 'La question du jour doit être validée depuis son espace dédié';
  end if;
  return query
    select (q.correct_index = p_selected_index), q.explanation
    from public.quiz_questions q where q.id = p_question_id;
  if not found then raise exception 'Question introuvable'; end if;
end;
$$;
