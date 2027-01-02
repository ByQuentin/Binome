alter table public.user_reports
  alter column status set default 'En attente';

alter table public.user_reports
  drop constraint if exists user_reports_status_check;

update public.user_reports
set status = case status
  when 'Nouveau' then 'En attente'
  when 'En cours' then 'Pris en compte'
  when 'Fermé' then 'Non résolu'
  else status
end,
updated_at = now()
where status in ('Nouveau', 'En cours', 'Fermé');

alter table public.user_reports
  add constraint user_reports_status_check
  check (status in (
    'En attente',
    'Pris en compte',
    'Besoin assistance',
    'Non résolu',
    'Pas un bug',
    'Résolu'
  ));

drop policy if exists "Editors can manage reports" on public.user_reports;

create policy "Editors can manage reports"
on public.user_reports
for update
to authenticated
using (
  (select private.is_editor_or_admin())
  and (
    status <> 'Besoin assistance'
    or (select private.is_admin())
  )
)
with check ((select private.is_editor_or_admin()));
