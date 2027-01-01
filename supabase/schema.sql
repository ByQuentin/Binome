-- BINÔME — complete database schema.
-- Run on a fresh project. The live project also has a follow-up migration
-- protecting self-service role changes and moving trigger functions to private.

begin;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

do $$
begin
  create type public.app_role as enum ('admin', 'editeur', 'vip', 'pompier', 'association', 'civil');
exception
  when duplicate_object then null;
end
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  role public.app_role not null default 'civil',
  organization_name text,
  created_at timestamptz not null default now(),
  constraint profiles_display_name_length check (display_name is null or char_length(display_name) <= 80),
  constraint profiles_organization_name_length check (organization_name is null or char_length(organization_name) <= 120)
);

alter table public.profiles enable row level security;
revoke all on table public.profiles from anon, authenticated, public;
grant select on table public.profiles to authenticated;
grant update (display_name, organization_name, role) on table public.profiles to authenticated;
revoke all on type public.app_role from anon, public;
grant usage on type public.app_role to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
on public.profiles for select to authenticated
using ((select auth.uid()) = id);

drop policy if exists "Users can update their own editable profile fields" on public.profiles;
create policy "Users can update their own editable profile fields"
on public.profiles for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create or replace function private.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  safe_role public.app_role;
  requested_name text;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'civil');

  if requested_role in ('pompier', 'association', 'civil') then
    safe_role := requested_role::public.app_role;
  else
    safe_role := 'civil'::public.app_role;
  end if;

  requested_name := coalesce(
    new.raw_user_meta_data ->> 'display_name',
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    ''
  );

  insert into public.profiles (id, display_name, role, organization_name)
  values (
    new.id,
    nullif(left(requested_name, 80), ''),
    case
      when safe_role = 'association'
       and nullif(btrim(coalesce(new.raw_user_meta_data ->> 'organization_name', '')), '') is null
      then 'civil'::public.app_role
      else safe_role
    end,
    case
      when safe_role = 'association'
       and nullif(btrim(coalesce(new.raw_user_meta_data ->> 'organization_name', '')), '') is not null
      then nullif(left(btrim(new.raw_user_meta_data ->> 'organization_name'), 120), '')
      else null
    end
  );

  return new;
end;
$$;

revoke execute on function private.handle_new_user_profile() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function private.handle_new_user_profile();

create or replace function private.protect_profile_updates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    if auth.uid() <> old.id then
      raise exception 'You can only update your own profile';
    end if;
    if old.role in ('admin', 'editeur', 'vip') and new.role <> old.role then
      raise exception 'Privileged roles can only be changed by an administrator';
    end if;
    if new.role not in ('pompier', 'association', 'civil') and new.role <> old.role then
      raise exception 'You cannot assign a privileged role to yourself';
    end if;
  end if;

  if new.role = 'association' and nullif(btrim(coalesce(new.organization_name, '')), '') is null then
    raise exception 'Association name is required for the Association profile';
  end if;
  if new.role <> 'association' then
    new.organization_name := null;
  end if;
  return new;
end;
$$;

revoke execute on function private.protect_profile_updates() from public, anon, authenticated;
drop trigger if exists protect_profile_updates on public.profiles;
create trigger protect_profile_updates
before update of role, organization_name on public.profiles
for each row execute function private.protect_profile_updates();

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
revoke all on table public.user_favorites from anon, authenticated, public;
revoke all on table public.daily_quiz_answers from anon, authenticated, public;
grant select, insert, delete on table public.user_favorites to authenticated;
grant select, insert on table public.daily_quiz_answers to authenticated;

drop policy if exists "Members can read their own favourites" on public.user_favorites;
create policy "Members can read their own favourites"
on public.user_favorites for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Members can add their own favourites" on public.user_favorites;
create policy "Members can add their own favourites"
on public.user_favorites for insert to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Members can delete their own favourites" on public.user_favorites;
create policy "Members can delete their own favourites"
on public.user_favorites for delete to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Members can read their own daily answers" on public.daily_quiz_answers;
create policy "Members can read their own daily answers"
on public.daily_quiz_answers for select to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Members can submit one daily answer" on public.daily_quiz_answers;
create policy "Members can submit one daily answer"
on public.daily_quiz_answers for insert to authenticated
with check ((select auth.uid()) = user_id);

commit;


-- BINÔME 0.5.0 — editor and member management
begin;

alter table public.profiles add column if not exists email text;
update public.profiles p set email=u.email from auth.users u where u.id=p.id and p.email is distinct from u.email;

create table if not exists public.content_sheets (
  id text primary key, category text not null,
  kind text check (kind is null or kind in ('Révision','Formation','Urgence')),
  title text not null, summary text not null default '',
  body jsonb not null default '[]'::jsonb check (jsonb_typeof(body)='array'),
  tag text not null default '', source text, sort_order integer not null default 0,
  updated_at timestamptz not null default now(), updated_by uuid references auth.users(id) on delete set null
);
alter table public.content_sheets drop constraint if exists content_sheets_kind_check;
update public.content_sheets set kind='Urgence' where kind='Situation';
alter table public.content_sheets add constraint content_sheets_kind_check check (kind is null or kind in ('Révision','Formation','Urgence'));
create table if not exists public.quiz_questions (
  id text primary key, category text not null, question text not null,
  answers jsonb not null check (jsonb_typeof(answers)='array' and jsonb_array_length(answers)>=2),
  correct_index smallint not null check (correct_index>=0), explanation text not null default '',
  sort_order integer not null default 0, updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null,
  constraint quiz_questions_correct_index_valid check (correct_index < jsonb_array_length(answers))
);

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='admin'::public.app_role) $$;
create or replace function private.is_editor_or_admin()
returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role in ('admin'::public.app_role,'editeur'::public.app_role)) $$;
revoke all on function private.is_admin() from public, anon;
revoke all on function private.is_editor_or_admin() from public, anon;
grant usage on schema private to authenticated;
grant execute on function private.is_admin() to authenticated;
grant execute on function private.is_editor_or_admin() to authenticated;

alter table public.content_sheets enable row level security;
alter table public.quiz_questions enable row level security;
revoke all on table public.content_sheets, public.quiz_questions from public, anon, authenticated;
grant select on table public.content_sheets, public.quiz_questions to anon, authenticated;
grant insert, update, delete on table public.content_sheets, public.quiz_questions to authenticated;
drop policy if exists "Public can read content sheets" on public.content_sheets;
create policy "Public can read content sheets" on public.content_sheets for select to anon, authenticated using (true);
drop policy if exists "Editors can insert content sheets" on public.content_sheets;
create policy "Editors can insert content sheets" on public.content_sheets for insert to authenticated with check ((select private.is_editor_or_admin()));
drop policy if exists "Editors can update content sheets" on public.content_sheets;
create policy "Editors can update content sheets" on public.content_sheets for update to authenticated using ((select private.is_editor_or_admin())) with check ((select private.is_editor_or_admin()));
drop policy if exists "Editors can delete content sheets" on public.content_sheets;
create policy "Editors can delete content sheets" on public.content_sheets for delete to authenticated using ((select private.is_editor_or_admin()));
drop policy if exists "Public can read quiz questions" on public.quiz_questions;
create policy "Public can read quiz questions" on public.quiz_questions for select to anon, authenticated using (true);
drop policy if exists "Editors can insert quiz questions" on public.quiz_questions;
create policy "Editors can insert quiz questions" on public.quiz_questions for insert to authenticated with check ((select private.is_editor_or_admin()));
drop policy if exists "Editors can update quiz questions" on public.quiz_questions;
create policy "Editors can update quiz questions" on public.quiz_questions for update to authenticated using ((select private.is_editor_or_admin())) with check ((select private.is_editor_or_admin()));
drop policy if exists "Editors can delete quiz questions" on public.quiz_questions;
create policy "Editors can delete quiz questions" on public.quiz_questions for delete to authenticated using ((select private.is_editor_or_admin()));

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile" on public.profiles for select to authenticated using ((select auth.uid())=id or (select private.is_editor_or_admin()));
drop policy if exists "Users can update their own editable profile fields" on public.profiles;
create policy "Users can update their own editable profile fields" on public.profiles for update to authenticated using ((select auth.uid())=id or (select private.is_editor_or_admin())) with check ((select auth.uid())=id or (select private.is_editor_or_admin()));

create or replace function private.protect_profile_updates()
returns trigger language plpgsql set search_path=''
as $$
begin
  if auth.uid() is not null then
    if auth.uid() = old.id then
      if new.role is distinct from old.role and not (select private.is_admin()) then
        raise exception 'Only an administrator can change a member status';
      end if;
    else
      if not (select private.is_editor_or_admin()) then
        raise exception 'Only editors and administrators can manage other members';
      end if;
      if new.role is distinct from old.role and not (select private.is_admin()) then
        raise exception 'Only an administrator can change a member status';
      end if;
    end if;
  end if;
  if new.role='association' and nullif(btrim(coalesce(new.organization_name,'')),'') is null then
    raise exception 'Association name is required for the Association profile';
  end if;
  if new.role<>'association' then new.organization_name:=null; end if;
  return new;
end;
$$;
revoke execute on function private.protect_profile_updates() from public, anon, authenticated;
drop trigger if exists protect_profile_updates on public.profiles;
create trigger protect_profile_updates before update on public.profiles for each row execute function private.protect_profile_updates();

create or replace function private.handle_new_user_profile()
returns trigger language plpgsql security definer set search_path=''
as $$
declare requested_name text;
begin
  requested_name:=coalesce(new.raw_user_meta_data->>'display_name',new.raw_user_meta_data->>'full_name',new.raw_user_meta_data->>'name','');
  insert into public.profiles(id,email,display_name,role,organization_name)
  values(new.id,new.email,nullif(left(requested_name,80),''),'civil'::public.app_role,null)
  on conflict(id) do update set email=excluded.email;
  return new;
end;
$$;
revoke execute on function private.handle_new_user_profile() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile after insert on auth.users for each row execute function private.handle_new_user_profile();

create or replace function private.sync_profile_email()
returns trigger language plpgsql security definer set search_path=''
as $$ begin update public.profiles set email=new.email where id=new.id; return new; end; $$;
revoke execute on function private.sync_profile_email() from public, anon, authenticated;
drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated after update of email on auth.users for each row when (old.email is distinct from new.email) execute function private.sync_profile_email();

create index if not exists content_sheets_category_order_idx on public.content_sheets(category,sort_order);
create index if not exists quiz_questions_category_order_idx on public.quiz_questions(category,sort_order);

insert into public.content_sheets(id,category,kind,title,summary,body,tag,source,sort_order) values
('suap-bilan-situation','SUAP','Urgence','Bilan initial','Les premiers repères à recueillir et transmettre.','["Sécuriser la zone et rechercher les dangers immédiats. Ne vous exposez pas et signalez tout danger non maîtrisable.","Identifier la nature de l’intervention, le nombre de victimes et les circonstances.","Au contact de la victime, rechercher une plainte et les menaces vitales selon les regards prévus au référentiel.","Traiter sans délai une hémorragie grave ou une obstruction des voies aériennes, dans le cadre de votre formation.","Transmettre un bilan structuré et demander les moyens ou avis nécessaires selon l’organisation de votre service.","Poursuivre les bilans et la surveillance : toute évolution peut modifier les priorités."]','PSE1','RTN PSE — juillet 2026, processus général pour toute intervention.',0),
('suap-bilan-formation','SUAP','Formation','Bilan initial','Comprendre la logique des regards et la hiérarchisation.','["Le bilan s’inscrit dans une démarche progressive et répétée : il ne s’agit pas d’une simple liste de questions, mais d’une recherche hiérarchisée des informations utiles.","Le premier regard porte notamment sur le danger et le contexte : sécurité, nombre de victimes, informations disponibles et besoin de renforts.","Le deuxième regard permet d’identifier la plainte principale et de rechercher en priorité les menaces vitales, notamment l’hémorragie et la liberté des voies aériennes.","Les regards suivants approfondissent l’appréciation de l’état de la victime, les mesures utiles et la recherche d’éléments complémentaires selon le référentiel.","Le bilan doit être transmis de façon claire, concise et actualisée. Les informations importantes sont réévaluées après chaque action et pendant la surveillance.","Les logigrammes aident à visualiser la démarche ; ils ne remplacent pas le texte des références techniques nationales, qui prévaut."]','PSE1','RTN PSE — juillet 2026, chapitre Bilans et logigramme « Pour toute intervention ».',1),
('suap-hemorragie-situation','SUAP','Urgence','Hémorragie','Reconnaître le saignement et agir sans délai.','["Protégez-vous du sang et identifiez s’il s’agit d’une hémorragie externe ou extériorisée.","Pour une hémorragie externe, écartez les vêtements afin de localiser le saignement.","Si la compression est possible, commencez par une compression manuelle. Si elle est inefficace, posez un pansement compressif ; si elle est efficace et que vous devez libérer vos mains, posez également un pansement compressif.","Si la compression est impossible, recherchez une zone garrottable : si oui, posez un garrot ; sinon, utilisez une gaze hémostatique (SH) puis un pansement compressif.","Allongez la victime, réchauffez-la et surveillez l’apparition de signes de détresse circulatoire ainsi que l’efficacité du geste.","En cas de reprise du saignement, reprenez la prise en charge. Pour une hémorragie extériorisée, appliquez la conduite spécifique à sa localisation."]','PSE1','RTN PSE — juillet 2026, LOGI/03 « Arrêter l’hémorragie ».',2),
('suap-hemorragie-formation','SUAP','Formation','Hémorragie','Comprendre les types de saignement et les moyens d’arrêt.','["Une hémorragie est une perte de sang pouvant entraîner une défaillance circulatoire. La priorité est de limiter rapidement cette perte tout en protégeant le secouriste du contact avec le sang.","Le référentiel distingue les hémorragies externes, visibles à travers une plaie, et les hémorragies extériorisées, dont le sang provient d’un orifice naturel. La conduite à tenir dépend de cette distinction et de la localisation.","Pour une hémorragie externe, le parcours dépend de la possibilité de compression, de son efficacité et de la possibilité de poser un garrot sur la zone concernée.","Le garrot et le méchage avec gaze hémostatique sont des techniques encadrées : connaître les indications, le matériel et la réalisation enseignés dans votre formation. Ne pas improviser une technique.","L’allongement, le réchauffement et la surveillance complètent l’arrêt du saignement. Rechercher une dégradation circulatoire et contrôler l’absence de reprise de l’hémorragie.","Une hémorragie extériorisée nécessite une conduite adaptée à l’orifice concerné ; ne pas transposer automatiquement les gestes d’une hémorragie externe."]','PSE1','RTN PSE — juillet 2026, LOGI/03 et fiches techniques associées.',3),
('suap-obstruction-situation','SUAP','Urgence','Obstruction des voies aériennes','Distinguer toux efficace et obstruction sévère.','["Recherchez une obstruction par corps étranger et appréciez l’efficacité de la toux.","Si la victime tousse efficacement : encouragez-la à tousser, installez-la dans une position adaptée et poursuivez l’intervention en surveillant son état.","Si la toux est inefficace ou absente et que la victime reste consciente : alternez 1 à 5 claques dans le dos et 1 à 5 compressions adaptées à la personne, en réévaluant après chaque séquence.","Les compressions sont abdominales chez l’adulte et l’enfant ; elles sont thoraciques chez le nourrisson et dans les situations particulières prévues par le référentiel (grossesse, obésité, personne alitée ou difficile à mobiliser).","En cas de perte de connaissance : alertez et engagez la réanimation selon le référentiel et votre niveau de formation."]','PSE1','RTN PSE — juillet 2026, LOGI/04 « Libérer les voies aériennes ».',4),
('suap-obstruction-formation','SUAP','Formation','Obstruction des voies aériennes','Comprendre les signes de gravité et les techniques adaptées.','["L’obstruction des voies aériennes par un corps étranger peut être partielle ou complète. L’efficacité de la toux est un repère essentiel pour orienter la conduite à tenir.","Lorsque la toux est efficace, elle reste le mécanisme à préserver : encourager la victime à tousser et éviter les gestes qui pourraient aggraver l’obstruction.","Lorsque la toux devient inefficace, le référentiel prévoit une alternance de claques dans le dos et de compressions. Le nombre de gestes par séquence et leur alternance doivent être respectés.","La technique de compression varie selon l’âge et la situation : abdominale pour l’adulte et l’enfant ; thoracique pour le nourrisson et certaines situations particulières. Les techniques doivent être maîtrisées en formation pratique.","Une perte de connaissance impose de basculer vers la prise en charge d’une victime inconsciente et la réanimation prévue par le référentiel, avec alerte.","L’obstruction peut aussi être liée à un œdème de Quincke : il s’agit d’une situation distincte, qui nécessite une évaluation de la détresse respiratoire et l’application des conduites et aides médicamenteuses prévues par le référentiel et les habilitations."]','PSE1','RTN PSE — juillet 2026, LOGI/04 et fiches techniques associées.',5),
('suap-inconscience-situation','SUAP','Urgence','Victime inconsciente','Vérifier la respiration et maintenir les voies aériennes libres.','["Vérifiez la sécurité, approchez-vous et appréciez l’état de conscience selon la technique enseignée.","Si la victime ne répond pas, recherchez immédiatement sa respiration et les autres signes prévus par le bilan.","Si elle respire : adaptez la conduite à l’origine. Si l’origine est connue et non traumatique, mettez-la en PLS. Si l’origine est inconnue ou traumatique, maintenez-la allongée, stabilisez le rachis cervical, libérez les voies aériennes par élévation du menton et demandez un avis médical ; suivez ensuite les consignes reçues pour la position.","Si elle ne respire pas normalement ou présente les signes d’un arrêt cardiaque : faites alerter et engagez sans délai la réanimation et le défibrillateur selon le référentiel.","Transmettez les informations utiles et réévaluez régulièrement l’état de la victime."]','PSE1','RTN PSE — juillet 2026, processus général et LOGI/04 à 06.',6),
('suap-inconscience-formation','SUAP','Formation','Victime inconsciente','Comprendre l’évaluation de la conscience et de la respiration.','["L’inconscience correspond à l’absence de réponse adaptée aux stimulations. Elle expose notamment à une obstruction des voies aériennes par perte du tonus musculaire ou encombrement.","Après avoir vérifié la sécurité, l’évaluation doit rapidement distinguer une victime inconsciente qui respire normalement d’une victime qui ne respire pas normalement. Cette distinction conditionne la suite de la prise en charge.","Chez une victime qui respire, la liberté des voies aériennes doit être assurée par la technique adaptée au contexte et au niveau de formation. Un traumatisme suspecté modifie les gestes à privilégier.","Une respiration absente ou anormale fait suspecter un arrêt cardiaque : la réanimation et l’utilisation du défibrillateur ne doivent pas être retardées.","La surveillance est continue : une victime initialement respirante peut évoluer vers un arrêt cardiaque. Toute modification doit entraîner une réévaluation et une adaptation immédiate de la conduite à tenir."]','PSE1','RTN PSE — juillet 2026, chapitres Bilans, Libérer les voies aériennes et Réanimer.',7),
('suap-acr-situation','SUAP','Urgence','Arrêt cardiaque','Déclencher immédiatement la chaîne de réanimation.','["Confirmez l’absence de respiration normale selon la méthode enseignée et faites alerter immédiatement.","Demandez un défibrillateur dès que possible et faites débuter la réanimation sans délai.","Réalisez la réanimation et utilisez le défibrillateur en suivant ses consignes vocales et le référentiel en vigueur.","Limitez les interruptions et organisez le relais entre intervenants selon votre formation et les consignes du défibrillateur.","Poursuivez jusqu’au relais, à la reprise de signes de vie ou à une consigne différente, en réévaluant selon le référentiel."]','PSE1','RTN PSE — juillet 2026, LOGI/00 « Pour toute intervention » et processus de réanimation.',8),
('suap-acr-formation','SUAP','Formation','Arrêt cardiaque','Comprendre la reconnaissance et la chaîne de survie.','["L’arrêt cardiaque est une urgence vitale. La reconnaissance repose sur l’évaluation de la conscience et de la respiration ; une respiration absente ou anormale doit conduire à engager la conduite à tenir prévue.","La précocité de l’alerte, de la réanimation cardio-pulmonaire et de la défibrillation est déterminante. Les actions doivent être coordonnées au sein de l’équipe.","La réanimation associe les compressions thoraciques et, selon la formation, les insufflations. Les paramètres techniques doivent être appris et entretenus en formation pratique ; cette fiche ne remplace pas leur apprentissage.","Le défibrillateur analyse le rythme et indique les actions à réaliser. Il faut suivre ses messages, s’assurer que personne ne touche la victime lors des analyses et des chocs, puis reprendre immédiatement la réanimation lorsque l’appareil le demande.","La qualité de la coordination, la limitation des interruptions, l’organisation des relais et la transmission au service receveur font partie intégrante de la prise en charge."]','PSE1','RTN PSE — juillet 2026, chapitre Réanimer la victime.',9),
('suap-avc-situation','SUAP','Urgence','Suspicion d’AVC','Repérer les signes et noter l’heure de début.','["Recherchez les signes neurologiques évocateurs : asymétrie du visage, faiblesse d’un membre, trouble de la parole ou de la compréhension.","Relevez l’heure de début des signes et leur évolution.","Allongez strictement la victime, sur le dos ou sur le côté selon la situation.","Réalisez une glycémie capillaire et évaluez le score AVC selon votre formation et le matériel disponible.","Alertez et transmettez rapidement les signes, les résultats du bilan et les informations temporelles. Surveillez l’évolution et appliquez les consignes reçues."]','PSE2','RTN PSE — juillet 2026, LOGI/12 « Prendre en charge un malaise », complément « AVC ou AIT » (PSE2).',10),
('suap-avc-formation','SUAP','Formation','Suspicion d’AVC','Comprendre les signes neurologiques et l’importance du temps.','["L’AVC et l’accident ischémique transitoire (AIT) relèvent d’une prise en charge spécifique indiquée dans le référentiel PSE2.","Les signes neurologiques peuvent comprendre une asymétrie faciale, un déficit moteur, des troubles de la parole ou de la compréhension. Ils peuvent être transitoires : leur disparition ne suffit pas à écarter une urgence.","La conduite complémentaire indiquée dans le logigramme est d’allonger strictement la victime (sur le dos ou sur le côté), de réaliser une glycémie capillaire et d’évaluer le score AVC.","Le secouriste décrit les signes, précise leur début et leur évolution, transmet les résultats du bilan et applique les consignes du médecin régulateur et les protocoles de son service."]','PSE2','RTN PSE — juillet 2026, LOGI/12, complément « AVC ou AIT » (PSE2).',11),
('incendie-etablissement','INCENDIE',null,'Reconnaissance initiale','Repères généraux pour organiser une reconnaissance.','["Prendre connaissance des informations disponibles.","Repérer les accès, les volumes et les risques apparents.","Rendre compte régulièrement au commandement.","Ne jamais dépasser le cadre de formation, des procédures et des ordres reçus."]','Mémo',null,12),
('sr-securisation','SECOURS ROUTIER',null,'Sécurisation d’une intervention','Points de vigilance généraux autour d’un accident de circulation.','["Protéger les intervenants et les victimes selon les consignes opérationnelles.","Identifier les risques liés à la circulation et aux véhicules.","Coordonner les actions avec les services présents.","Adapter le dispositif à l’évolution de la situation."]','Terrain',null,13),
('radio-message','DIV',null,'Message radio structuré','Préparer une transmission courte et compréhensible.','["Qui appelle et à qui ?","Où se trouve l’équipe ?","Que constate-t-elle ?","Quels moyens ou actions sont nécessaires ?","Faire confirmer les informations importantes."]','Communication',null,14)
on conflict(id) do nothing;
insert into public.quiz_questions(id,category,question,answers,correct_index,explanation,sort_order) values
('suap-1','SUAP','Lors d’une suspicion d’AVC, quelle information temporelle faut-il rechercher ?','["L’heure du dernier repas","L’heure de début des signes ou la dernière heure connue sans symptôme","L’heure d’arrivée des secours"]',1,'La notion de temps est déterminante pour l’évaluation et l’orientation. Appliquez le référentiel et les protocoles en vigueur.',0),
('suap-2','SUAP','Quel est l’objectif principal d’un bilan transmis au médecin régulateur ?','["Donner des informations structurées et utiles à la décision","Remplacer l’examen médical","Donner uniquement l’âge de la victime"]',0,'Le bilan doit être clair, complet, hiérarchisé et actualisé selon les procédures de votre service.',1),
('inc-1','INCENDIE','Lors d’une reconnaissance, quelle priorité reste permanente ?','["La rapidité à tout prix","La sécurité des intervenants et des personnes","La recherche du matériel"]',1,'La sécurité doit être réévaluée en continu, dans le respect des ordres et procédures opérationnelles.',2),
('inc-2','INCENDIE','À quoi sert un compte rendu régulier au commandement ?','["À partager l’évolution de la situation et les besoins","À clôturer automatiquement l’intervention","À éviter les communications radio"]',0,'Les informations actualisées permettent au commandement d’adapter la réponse opérationnelle.',3),
('sr-1','SECOURS ROUTIER','Sur un accident de circulation, quel élément doit être réévalué en continu ?','["La couleur des véhicules","Le risque lié à la circulation et à l’environnement","La marque des téléphones"]',1,'Les risques peuvent évoluer. La protection des intervenants et des victimes doit être adaptée en permanence.',4),
('sr-2','SECOURS ROUTIER','Pourquoi coordonner les actions avec les autres services présents ?','["Pour éviter les actions contradictoires et partager les informations","Pour multiplier les intervenants au même endroit","Pour retarder la prise en charge"]',0,'La coordination améliore la sécurité et la cohérence de l’intervention.',5),
('div-1','DIV','Quel est le but d’un message radio structuré ?','["Transmettre une information claire et exploitable","Parler le plus longtemps possible","Éviter de préciser sa localisation"]',0,'Une transmission concise, organisée et actualisée facilite la coordination.',6),
('div-2','DIV','Que faire si une information opérationnelle importante n’a pas été comprise ?','["Supposer qu’elle a été reçue","Demander une répétition ou une confirmation","Ne rien signaler"]',1,'Les informations critiques doivent être confirmées afin de limiter les incompréhensions.',7),
('ce-1','CHEF D’ÉQUIPE','Quel rôle est essentiel pour un chef d’équipe ?','["Veiller à la compréhension des missions et à la sécurité de l’équipe","Agir sans rendre compte","Ignorer l’évolution de la situation"]',0,'Le chef d’équipe transmet les consignes, contrôle leur compréhension et rend compte selon l’organisation.',8),
('ce-2','CHEF D’ÉQUIPE','Face à une évolution du risque, quelle attitude adopter ?','["Poursuivre la mission sans changement","Réévaluer, adapter et rendre compte","Attendre la fin de la mission"]',1,'L’analyse de situation est continue. Toute adaptation se fait dans le cadre du commandement et des procédures.',9),
('ca-1','CHEF D’AGRÈS','Quelle est une responsabilité essentielle du chef d’agrès ?','["Conduire et coordonner l’action de son agrès dans le cadre fixé","Remplacer le COS en toute circonstance","Ne jamais communiquer avec son équipe"]',0,'Le chef d’agrès organise l’action de son agrès, veille à la sécurité et rend compte dans la chaîne de commandement.',10),
('ca-2','CHEF D’AGRÈS','Pourquoi réaliser des comptes rendus réguliers ?','["Pour informer le commandement de la situation, des actions et des besoins","Pour éviter toute traçabilité","Uniquement à la fin de l’intervention"]',0,'Les comptes rendus permettent le suivi et l’adaptation du dispositif.',11)
on conflict(id) do nothing;
update public.quiz_questions set sort_order=case id when 'suap-1' then 0 when 'suap-2' then 1 when 'inc-1' then 2 when 'inc-2' then 3 when 'sr-1' then 4 when 'sr-2' then 5 when 'div-1' then 6 when 'div-2' then 7 when 'ce-1' then 8 when 'ce-2' then 9 when 'ca-1' then 10 when 'ca-2' then 11 else sort_order end;
commit;

-- Fiches complémentaires — Révision, Formation et Urgence
insert into public.content_sheets(id,category,kind,title,summary,body,tag,source,sort_order) values
('suap-bilan-revision','SUAP','Révision','Bilan initial','Les repères à retenir avant une intervention SUAP.','["Sécurité : dangers, accès, nombre de victimes et renforts nécessaires.","Bilan : plainte principale, recherche des menaces vitales et évaluation selon les regards du référentiel.","Action : traiter les urgences identifiées dans le cadre de sa formation.","Transmission : bilan clair, hiérarchisé et actualisé ; réévaluer après chaque action."]','PSE1','RTN PSE — juillet 2026, processus général.',15),
('suap-hemorragie-revision','SUAP','Révision','Hémorragie','Mémoriser les grandes options de prise en charge.','["Protéger le secouriste et identifier la nature du saignement.","Compression possible : compression manuelle puis pansement compressif selon efficacité.","Compression impossible : appliquer la conduite prévue pour garrot ou gaze hémostatique selon la situation et la formation.","Allonger, réchauffer, surveiller et transmettre ; conduite spécifique pour les hémorragies extériorisées."]','PSE1','RTN PSE — juillet 2026, LOGI/03.',16),
('suap-acr-revision','SUAP','Révision','Arrêt cardiaque','Les priorités à connaître et à entretenir.','["Reconnaître l’absence de respiration normale selon le référentiel.","Faire alerter et demander un défibrillateur sans délai.","Débuter la réanimation et suivre les consignes du défibrillateur.","Limiter les interruptions, coordonner les relais et poursuivre jusqu’au relais ou consigne adaptée."]','PSE1','RTN PSE — juillet 2026, chapitre Réanimer.',17),
('incendie-revision','INCENDIE','Révision','Incendie de structure — repères','Les notions essentielles à réviser avant l’engagement.','["Analyser le bâtiment, son usage, sa structure, ses volumes et les communications possibles.","Comprendre le développement du feu, les transferts thermiques et le comportement des fumées.","Identifier les risques de propagation, les phénomènes thermiques et les signes d’évolution défavorable.","La doctrine aide à construire le raisonnement ; les choix tactiques relèvent du commandement et des procédures locales."]','GDO','DGSCGC — GDO Interventions sur les incendies de structures ; GTO applicables.',18),
('incendie-formation','INCENDIE','Formation','Incendie de structure — comprendre le risque','Développement du feu, fumées et comportement du bâtiment.','["Le risque incendie résulte de l’interaction entre le combustible, le comburant, la source d’énergie et les caractéristiques du local ou du bâtiment.","Le développement dépend notamment de la ventilation, de la géométrie, des matériaux, des charges calorifiques et des communications entre volumes.","Les fumées sont un danger majeur : leur température, leur toxicité, leur opacité et leur dynamique doivent être prises en compte.","Les phénomènes thermiques à cinétique rapide imposent une lecture permanente des signes et une adaptation du dispositif.","Les techniques d’établissement, d’extinction, de ventilation et de sauvetage doivent être étudiées dans les GTO, entraînées et adaptées aux ordres reçus."]','GDO / GTO','DGSCGC — GDO Interventions sur les incendies de structures et GTO correspondants.',19),
('incendie-urgence','INCENDIE','Urgence','Incendie de structure — sécurité et compte rendu','Repères généraux pour une première appréciation et le compte rendu.','["Avant l’engagement : appliquer les consignes de sécurité, vérifier la mission, les moyens de protection et la cohérence de l’équipe.","Observer les fumées, flammes, ouvertures, propagation, personnes menacées, accès et risques particuliers sans s’exposer.","Rendre compte rapidement des constatations, des personnes en danger, des risques et des besoins ; actualiser toute évolution.","Ne pas engager, progresser ou modifier une technique hors formation, ordre reçu et procédures du SDIS."]','GDO / GTO','DGSCGC — GDO Incendies de structures ; consignes SDIS prioritaires.',20),
('sr-revision','SECOURS ROUTIER','Révision','Secours routier — repères','Les grands points à retenir sur un accident de circulation.','["Sécuriser et analyser l’environnement routier avant toute action.","Identifier les véhicules, énergies et risques particuliers, notamment les motorisations alternatives.","Organiser la coordination et les zones de travail selon les consignes opérationnelles.","Adapter la réponse à la situation, aux ressources et aux informations constructeur disponibles."]','GDO SR','DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025.',21),
('sr-formation','SECOURS ROUTIER','Formation','Secours routier — analyse et désincarcération','Comprendre l’environnement, les véhicules et la réponse opérationnelle.','["Le secours routier s’analyse dans son environnement global : circulation, infrastructures, météo, véhicules impliqués et risques induits.","Les nouvelles énergies et technologies imposent d’identifier les véhicules et de rechercher les informations fiables propres au modèle.","La stabilisation, l’accès à la victime, la protection des intervenants et la coordination conditionnent la sécurité des opérations.","Les techniques de dégagement et de désincarcération relèvent de formations, d’équipements et de procédures adaptés ; les guides d’intervention d’urgence constructeurs complètent l’analyse.","Le COS construit la réponse selon les spécificités de l’intervention, les ressources disponibles et les doctrines applicables."]','GDO SR','DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025.',22),
('sr-urgence','SECOURS ROUTIER','Urgence','Secours routier — sécurisation initiale','Repères de sécurité et d’organisation à l’arrivée.','["À l’arrivée, appliquer les consignes de protection et apprécier les dangers liés à la circulation et à l’environnement.","Signaler les risques immédiats et demander les moyens ou renforts nécessaires via la chaîne de commandement.","Identifier les véhicules et les énergies sans manipulation hasardeuse ; rechercher les informations disponibles.","Coordonner les actions avec les autres services et adapter le périmètre de sécurité aux consignes du COS.","Ne commencer les opérations techniques qu’avec les compétences, les équipements et les ordres adaptés."]','GDO SR','DGSCGC — GDO Opérations de secours en milieu routier, juillet 2025 ; consignes locales prioritaires.',23)
on conflict(id) do nothing;


-- Bibliothèque opérationnelle enrichie — 84 fiches en Révision, Formation et Urgence.
-- Source de données et contenus complets : library.ts ; le seed ci-dessous est maintenu pour les déploiements neufs.


-- Seed BINÔME 0.7.0 — bibliothèque opérationnelle étendue (84 fiches).
insert into public.content_sheets (id,category,kind,title,summary,body,tag,source,sort_order)
values
('lib-incendie-fumees-révision','INCENDIE','Révision','Fumées d’incendie','Comprendre le danger des fumées et ses conséquences.','["Toute fumée est dangereuse, quelle que soit sa couleur ou son opacité apparente.","Les risques comprennent toxicité, chaleur, irritants, particules et réduction de visibilité.","La composition dépend des combustibles, des conditions de combustion et de la ventilation.","L’absence de fumée visible ne signifie pas absence de danger."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',100),
('lib-incendie-fumees-formation','INCENDIE','Formation','Fumées d’incendie','Comprendre le danger des fumées et ses conséquences.','["Les fumées résultent de la combustion et de la pyrolyse ; leur composition varie selon les matériaux et les conditions du feu.","Le monoxyde de carbone et d’autres composés peuvent provoquer une intoxication grave ; certains effets peuvent être retardés.","Les particules et aérosols contribuent aux atteintes respiratoires et peuvent transporter des substances toxiques.","La couleur ne permet pas d’identifier de façon fiable la composition ni le niveau de toxicité.","La protection respiratoire, la limitation de l’exposition, la décontamination adaptée et le suivi post-exposition s’inscrivent dans la doctrine et les procédures du service."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',101),
('lib-incendie-fumees-urgence','INCENDIE','Urgence','Fumées d’incendie','Comprendre le danger des fumées et ses conséquences.','["Considérer toute fumée comme dangereuse et éviter toute exposition non protégée.","Signaler immédiatement toute suspicion d’intoxication ou exposition, même si les signes sont faibles ou absents.","Ne pas retirer une protection respiratoire ni pénétrer dans une zone enfumée hors mission, équipement, formation et ordre adaptés.","Rendre compte au commandement et appliquer les consignes de prise en charge et de décontamination du service."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',102),
('lib-incendie-ventilation-révision','INCENDIE','Révision','Ventilation opérationnelle','Comprendre les flux d’air, les fumées et la coordination.','["La ventilation agit sur les flux gazeux et thermiques d’un bâtiment.","Les notions d’entrant, de sortant et de veine d’air sont fondamentales.","Ventiler peut protéger, désenfumer ou participer à l’attaque : l’objectif doit être explicite.","Une action de ventilation isolée peut aggraver la situation si elle n’est pas coordonnée."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',103),
('lib-incendie-ventilation-formation','INCENDIE','Formation','Ventilation opérationnelle','Comprendre les flux d’air, les fumées et la coordination.','["La ventilation opérationnelle agit sur les différences de pression et les mouvements de gaz dans les volumes.","L’ouverture ou la fermeture des ouvrants modifie les cheminements de l’air, des fumées et des gaz chauds.","Le GTO distingue plusieurs objectifs : protéger un volume, désenfumer un volume non touché par le feu ou agir sur les fumées et le foyer dans une tactique d’attaque.","La reconnaissance prend en compte la structure des volumes, les cheminements, le vent, les ouvrants, les sortants et le cloisonnement.","Le COS précise l’objectif, les moyens, les emplacements, les actions concomitantes, la chronologie et les règles de sécurité."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',104),
('lib-incendie-ventilation-urgence','INCENDIE','Urgence','Ventilation opérationnelle','Comprendre les flux d’air, les fumées et la coordination.','["Ne pas ouvrir, fermer ou mettre en œuvre un ventilateur de sa propre initiative si cela modifie les flux de fumées.","Rendre compte des ouvrants, du vent, des cheminements de fumées et de toute évolution observée.","Ne pas se placer dans un cheminement de fumées ni dans un sortant ; respecter les consignes de sécurité et l’ordre de ventilation.","La ventilation d’attaque et l’antiventilation sont des choix tactiques coordonnés par le commandement, pas des gestes isolés."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',105),
('lib-incendie-etablissements-révision','INCENDIE','Révision','Établissements et alimentation en eau','Repères sur la continuité hydraulique et la défense incendie.','["Un établissement doit répondre à la mission, au débit et à la durée nécessaires.","L’alimentation en eau doit être anticipée et surveillée dans la durée.","Les besoins en eau dépendent du risque et des règles départementales de DECI.","Les valeurs indicatives ne remplacent pas le RDDECI ni les consignes du SDIS."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',106),
('lib-incendie-etablissements-formation','INCENDIE','Formation','Établissements et alimentation en eau','Repères sur la continuité hydraulique et la défense incendie.','["Le choix d’un établissement dépend de la distance, du dénivelé, des débits attendus, des pertes de charge et des contraintes du terrain.","Le GTO distingue les établissements, les alimentations de dispositifs hydrauliques et les configurations particulières.","Une ressource cartographiée peut être indisponible ou insuffisante le jour de l’intervention ; sa disponibilité doit être confirmée.","Les besoins en eau sont fixés par le règlement départemental de défense extérieure contre l’incendie (RDDECI).","Les valeurs de débit ou de volume des guides sont indicatives et adaptées par chaque département."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',107),
('lib-incendie-etablissements-urgence','INCENDIE','Urgence','Établissements et alimentation en eau','Repères sur la continuité hydraulique et la défense incendie.','["Rendre compte rapidement d’une alimentation insuffisante, instable ou interrompue.","Ne pas modifier un établissement ou une alimentation sans coordination avec le chef d’agrès et le commandement.","Surveiller les risques liés aux engins, aux tuyaux, aux circulations et aux variations de pression.","Appliquer les consignes hydrauliques du service et les ordres reçus."]'::jsonb,'GDO / GTO','DGSCGC — GDO Incendies de structures (2026), GTO Engagement en milieu vicié, Établissements et techniques d’extinction, Ventilation opérationnelle ; GDO Toxicité des fumées.',108),
('lib-feux-espaces-naturels-lecture-feu-révision','FEUX ESPACES NATURELS','Révision','Lecture d’un feu d’espace naturel','Facteurs de propagation et lecture générale du terrain.','["La propagation dépend du combustible, de la topographie et des conditions météorologiques.","Le vent, la pente, l’exposition et la continuité de la végétation modifient le comportement du feu.","La situation peut évoluer rapidement ; l’observation doit être continue.","La sécurité et les possibilités de repli restent prioritaires."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',109),
('lib-feux-espaces-naturels-lecture-feu-formation','FEUX ESPACES NATURELS','Formation','Lecture d’un feu d’espace naturel','Facteurs de propagation et lecture générale du terrain.','["Le comportement d’un feu d’espace naturel résulte de l’interaction entre combustible, relief et météorologie.","La nature, la quantité, l’humidité et la continuité des végétaux influencent l’intensité et la vitesse de propagation.","La pente peut accélérer la propagation vers l’amont ; le vent peut modifier brutalement la direction et l’intensité du front.","Les changements météorologiques, les sautes de feu, les fumées et la visibilité doivent être intégrés à l’analyse.","Les choix tactiques, les distances de sécurité, les zones de sécurité et les itinéraires relèvent des guides, de la formation et des ordres du COS."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',110),
('lib-feux-espaces-naturels-lecture-feu-urgence','FEUX ESPACES NATURELS','Urgence','Lecture d’un feu d’espace naturel','Facteurs de propagation et lecture générale du terrain.','["Avant tout engagement, identifier les consignes, le secteur, les communications, les itinéraires et les possibilités de repli.","Surveiller en permanence le vent, la pente, les fumées, les changements de comportement et les évolutions du terrain.","Rendre compte sans délai de toute évolution défavorable ou perte de visibilité/communication.","Ne pas s’engager dans une zone exposée sans mission, qualification, protection et dispositif de sécurité définis."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',111),
('lib-feux-espaces-naturels-securite-fdf-révision','FEUX ESPACES NATURELS','Révision','Sécurité des intervenants en feu de végétation','Préparation, vigilance et gestion de l’exposition.','["La sécurité repose sur la connaissance du secteur, les communications et l’anticipation.","Le feu et la météo peuvent changer plus vite que le dispositif ne se déplace.","Les personnels doivent connaître les consignes de repli et les zones de sécurité.","La fatigue, la chaleur, la fumée et l’hydratation influencent la capacité opérationnelle."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',112),
('lib-feux-espaces-naturels-securite-fdf-formation','FEUX ESPACES NATURELS','Formation','Sécurité des intervenants en feu de végétation','Préparation, vigilance et gestion de l’exposition.','["La préparation de l’engagement comprend la compréhension de la mission, du secteur, des risques, des moyens de protection et des communications.","Le relief et les voies d’accès conditionnent les déplacements et les possibilités de repli.","La chaleur, la fumée, la déshydratation et l’effort prolongé peuvent dégrader les capacités des intervenants.","Les zones de sécurité et les itinéraires de repli doivent être définis, connus, accessibles et réévalués selon la situation.","La doctrine FDF et les consignes du SDIS déterminent les dispositifs et conduites spécifiques."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',113),
('lib-feux-espaces-naturels-securite-fdf-urgence','FEUX ESPACES NATURELS','Urgence','Sécurité des intervenants en feu de végétation','Préparation, vigilance et gestion de l’exposition.','["Respecter strictement les consignes de secteur, les communications et les ordres de repli.","Signaler immédiatement fatigue anormale, malaise, exposition à la fumée, blessure ou perte de contact.","En cas d’évolution menaçante, rendre compte et appliquer la procédure de repli prévue par le commandement.","Ne jamais improviser un itinéraire ni franchir une zone de feu ou de fumée sans ordre et conditions de sécurité adaptés."]'::jsonb,'GNR FDF / GTO','DGSCGC — GNR Feux de forêts, version 1.2 (2024) et GTO Lutte contre les feux de forêts et d’espaces naturels.',114),
('lib-secours-routier-reconnaissance-sr-révision','SECOURS ROUTIER','Révision','Reconnaissance d’un accident de circulation','Structurer l’analyse initiale d’une scène routière.','["La scène routière est dynamique : circulation, météo, infrastructures et véhicules évoluent.","Identifier le nombre de véhicules, les occupants, les énergies et les risques secondaires.","Rechercher les informations fiables sur les modèles et leurs systèmes de sécurité.","La protection des intervenants et des victimes conditionne toute action."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',115),
('lib-secours-routier-reconnaissance-sr-formation','SECOURS ROUTIER','Formation','Reconnaissance d’un accident de circulation','Structurer l’analyse initiale d’une scène routière.','["La reconnaissance prend en compte l’environnement routier, les voies de circulation, les obstacles, la visibilité, la météo et les risques de suraccident.","Identifier les véhicules, leur motorisation, les énergies embarquées, les dispositifs de sécurité et les éventuelles marchandises dangereuses.","Le nombre de victimes, leur localisation, leur état et les contraintes d’accès orientent l’organisation des secours.","Les guides d’intervention d’urgence constructeurs apportent des informations spécifiques au modèle ; les pictogrammes et informations de secours doivent être recherchés lorsque disponibles.","La sectorisation et la coordination des actions sont organisées dans la chaîne de commandement."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',116),
('lib-secours-routier-reconnaissance-sr-urgence','SECOURS ROUTIER','Urgence','Reconnaissance d’un accident de circulation','Structurer l’analyse initiale d’une scène routière.','["Se protéger de la circulation et appliquer le balisage et le dispositif prévus par le commandement.","Rendre compte du nombre de véhicules et de victimes, des risques de circulation, des énergies et des dangers particuliers.","Ne pas manipuler un véhicule ou un système inconnu sans compétence, information et ordre adaptés.","Signaler toute évolution du trafic, incendie, fuite, instabilité ou danger secondaire."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',117),
('lib-secours-routier-energies-sr-révision','SECOURS ROUTIER','Révision','Véhicules et énergies embarquées','Identifier les motorisations et éviter les risques électriques et mécaniques.','["Ne pas déduire la motorisation uniquement de l’apparence du véhicule.","Les véhicules hybrides et électriques comportent des circuits haute tension et des batteries spécifiques.","Identifier le modèle et consulter les informations de secours du constructeur.","Ne pas sectionner, percer ou manipuler des éléments sans procédure spécialisée."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',118),
('lib-secours-routier-energies-sr-formation','SECOURS ROUTIER','Formation','Véhicules et énergies embarquées','Identifier les motorisations et éviter les risques électriques et mécaniques.','["Les véhicules modernes peuvent associer plusieurs sources d’énergie : carburant, gaz, hydrogène, batteries haute tension, systèmes pyrotechniques et dispositifs de retenue.","L’identification du modèle et de la motorisation est essentielle ; les informations de secours du constructeur précisent les zones et précautions propres au véhicule.","Les batteries peuvent présenter des risques électriques, thermiques, de dégagement gazeux et de ré-inflammation.","Les airbags, prétensionneurs et autres dispositifs pyrotechniques peuvent rester dangereux après le choc.","Les techniques de stabilisation, de neutralisation et de dégagement sont réservées aux personnels formés, aux outils adaptés et aux consignes du COS."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',119),
('lib-secours-routier-energies-sr-urgence','SECOURS ROUTIER','Urgence','Véhicules et énergies embarquées','Identifier les motorisations et éviter les risques électriques et mécaniques.','["Identifier le véhicule sans toucher aux câbles, batteries, réservoirs ou composants endommagés.","Signaler tout dégagement de fumée, bruit, chaleur, fuite, odeur ou évolution inhabituelle.","Éloigner les personnes des zones de danger selon les consignes du commandement et demander les spécialistes nécessaires.","Utiliser les informations de secours constructeur ; ne jamais improviser une neutralisation électrique ou mécanique."]'::jsonb,'GDO SR','DGSCGC — GDO Opérations de secours en milieu routier (2025).',120),
('lib-inondation-types-inondation-révision','INONDATION','Révision','Comprendre les phénomènes d’inondation','Identifier la cinétique, l’emprise et l’évolution des eaux.','["Une inondation peut provenir d’un débordement, du ruissellement, d’une remontée de nappe ou d’une submersion.","La vitesse de montée, la hauteur, le courant et la durée sont des paramètres différents.","Une eau apparemment calme peut masquer un danger important.","Les évolutions doivent être suivies à partir de données fiables et d’observations sûres."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',145),
('lib-inondation-types-inondation-formation','INONDATION','Formation','Comprendre les phénomènes d’inondation','Identifier la cinétique, l’emprise et l’évolution des eaux.','["Le risque d’inondation se caractérise par son origine, son emprise géographique, la vitesse de montée, la hauteur d’eau, la vitesse du courant et la durée de submersion.","Les inondations à cinétique rapide laissent peu de temps pour anticiper ; les inondations lentes peuvent durer et affecter durablement les infrastructures.","Plusieurs phénomènes peuvent se combiner, notamment ruissellement et débordement de cours d’eau.","Les informations hydrométriques, météorologiques et de terrain doivent être croisées ; VigiCrues et les services compétents peuvent contribuer à l’analyse.","L’évaluation de la situation doit être réalisée depuis des points sûrs, sans exposition inutile."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',146),
('lib-inondation-types-inondation-urgence','INONDATION','Urgence','Comprendre les phénomènes d’inondation','Identifier la cinétique, l’emprise et l’évolution des eaux.','["Ne pas pénétrer à pied ou en véhicule dans une zone inondée ou un courant dont la sécurité n’est pas établie.","Se méfier des regards, fossés, obstacles, câbles, réseaux et chaussées endommagées sous l’eau.","Rendre compte de la hauteur observée, de la vitesse de montée, du courant, des personnes menacées et des accès coupés depuis un point sûr.","Respecter le périmètre et les consignes du COS ; les sauvetages aquatiques relèvent des personnels et moyens qualifiés."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',147),
('lib-inondation-organisation-inondation-révision','INONDATION','Révision','Organisation des secours en inondation','Priorités humaines, secteurs et suivi de la situation.','["La priorité est la sauvegarde des vies humaines et la mise en sécurité des personnes.","L’évolution des eaux peut couper les itinéraires et isoler des secteurs.","Le recensement des personnes, l’accessibilité et les besoins doivent être actualisés.","La coordination interservices et la transmission sont déterminantes."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',148),
('lib-inondation-organisation-inondation-formation','INONDATION','Formation','Organisation des secours en inondation','Priorités humaines, secteurs et suivi de la situation.','["La réponse opérationnelle tient compte de la cinétique de l’événement, de l’emprise, des enjeux humains, des accès et de la disponibilité des moyens.","Le recensement des personnes menacées, des personnes isolées, des établissements sensibles et des besoins d’évacuation doit être actualisé.","La sectorisation et les points de situation facilitent la coordination entre secours, autorités, gestionnaires de réseaux et services techniques.","Les itinéraires doivent être réévalués ; une voie accessible à un instant donné peut devenir impraticable.","Les opérations spécialisées en eaux vives, sauvetage aquatique et pompage lourd nécessitent personnels, matériels et commandement adaptés."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',149),
('lib-inondation-organisation-inondation-urgence','INONDATION','Urgence','Organisation des secours en inondation','Priorités humaines, secteurs et suivi de la situation.','["Prioriser l’alerte et la mise en sécurité des personnes sans exposer les intervenants.","Ne pas franchir une route submergée, un pont fermé ou une zone dont la portance et le courant sont inconnus.","Transmettre les personnes menacées, les accès coupés, les risques électriques et l’évolution du niveau d’eau.","Demander les moyens spécialisés et suivre la sectorisation et les ordres du COS."]'::jsonb,'CEREMA / gestion de crise','Cerema — Se préparer à faire face aux inondations, guide pratique PCS (2019) ; Ministère de l’Intérieur, exercice Hydros 2026.',150),
('lib--lectricit--risque-electrique-révision','ÉLECTRICITÉ','Révision','Comprendre le risque électrique','Repérer les sources et les situations dangereuses.','["Le danger électrique peut être invisible et ne nécessite pas de contact direct.","Une ligne tombée au sol, un équipement endommagé ou une eau en contact avec l’électricité sont des situations à risque.","La mise hors tension doit être confirmée par le gestionnaire ou le personnel habilité.","Ne pas toucher la victime ou l’installation tant que le danger électrique n’est pas écarté."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',151),
('lib--lectricit--risque-electrique-formation','ÉLECTRICITÉ','Formation','Comprendre le risque électrique','Repérer les sources et les situations dangereuses.','["Le risque dépend notamment de la tension, du chemin du courant, de l’environnement, de l’humidité et des possibilités de contact ou d’arc électrique.","Les réseaux aériens, souterrains, installations photovoltaïques, batteries et équipements de stockage présentent des configurations particulières.","Une installation supposée coupée peut rester alimentée par une autre source ou se réalimenter automatiquement.","La mise en sécurité, la consignation et la vérification d’absence de tension relèvent du gestionnaire de réseau ou du personnel habilité selon l’installation.","Le GDO encadre la coordination entre secours et exploitants ; les distances et périmètres ne doivent pas être improvisés."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',152),
('lib--lectricit--risque-electrique-urgence','ÉLECTRICITÉ','Urgence','Comprendre le risque électrique','Repérer les sources et les situations dangereuses.','["Ne pas approcher une ligne électrique tombée au sol, un équipement endommagé ou une zone potentiellement sous tension.","Empêcher l’accès du public et signaler précisément le danger au commandement.","Ne pas toucher une victime en contact potentiel avec une source électrique tant que la mise en sécurité n’est pas confirmée.","Demander le gestionnaire de réseau et les personnels habilités ; appliquer le périmètre défini."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',153),
('lib--lectricit--installations-electriques-révision','ÉLECTRICITÉ','Révision','Installations photovoltaïques et stockage','Identifier les sources multiples et les risques persistants.','["Les panneaux photovoltaïques peuvent produire de l’électricité en présence de lumière.","Les batteries de stockage peuvent présenter des risques électriques et thermiques persistants.","L’arrêt d’un onduleur ne garantit pas la mise hors tension de tous les conducteurs.","Rechercher les informations du site et du fabricant via les personnes compétentes."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',154),
('lib--lectricit--installations-electriques-formation','ÉLECTRICITÉ','Formation','Installations photovoltaïques et stockage','Identifier les sources multiples et les risques persistants.','["Une installation photovoltaïque comprend des modules, des câbles en courant continu, des onduleurs et parfois des batteries de stockage.","La production peut persister en présence de lumière ; la mise à l’arrêt d’un équipement ne signifie pas nécessairement que toutes les parties sont hors tension.","Les systèmes de stockage électrochimique peuvent présenter des risques de choc électrique, d’incendie, de dégagement gazeux et de ré-inflammation.","L’identification des organes de coupure, des schémas et des procédures propres au site nécessite l’intervention de personnes compétentes.","Les opérations doivent être coordonnées avec le gestionnaire, l’exploitant et les personnels habilités selon le GDO et les consignes locales."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',155),
('lib--lectricit--installations-electriques-urgence','ÉLECTRICITÉ','Urgence','Installations photovoltaïques et stockage','Identifier les sources multiples et les risques persistants.','["Ne pas manipuler les panneaux, câbles, onduleurs, batteries ou coffrets endommagés.","Considérer qu’une installation peut rester sous tension malgré une coupure apparente.","Signaler la présence de photovoltaïque ou de stockage d’énergie et demander l’exploitant ou les spécialistes.","Ne pas engager d’action technique sur l’installation hors compétence et consigne explicite."]'::jsonb,'GDO Électricité','DGSCGC — GDO Opérations de secours en présence d’électricité (2026).',156),
('lib-commandement-analyse-situation-révision','COMMANDEMENT','Révision','Analyse et réévaluation de la situation','Construire une compréhension partagée de l’intervention.','["Comprendre la mission, les enjeux, les risques et les moyens disponibles.","La situation évolue : l’analyse doit être réactualisée.","Un compte rendu utile décrit faits, actions, besoins et évolution.","La sécurité des intervenants et des personnes reste prioritaire."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',169),
('lib-commandement-analyse-situation-formation','COMMANDEMENT','Formation','Analyse et réévaluation de la situation','Construire une compréhension partagée de l’intervention.','["L’analyse opérationnelle confronte les informations de l’alerte, les constatations terrain, les enjeux humains, les risques et les ressources disponibles.","Une représentation partagée de la situation permet de fixer des objectifs, répartir les missions et coordonner les moyens.","Les comptes rendus distinguent les faits observés, les hypothèses, les actions engagées, les résultats et les besoins.","L’évolution du sinistre, des conditions météo, des victimes ou des ressources impose une réévaluation régulière.","Les décisions et adaptations se font dans la chaîne de commandement, conformément aux responsabilités et au règlement opérationnel."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',170),
('lib-commandement-analyse-situation-urgence','COMMANDEMENT','Urgence','Analyse et réévaluation de la situation','Construire une compréhension partagée de l’intervention.','["Identifier son chef, sa mission, son secteur, ses limites et les modalités de compte rendu.","Signaler immédiatement tout danger, changement de situation, besoin de renfort ou difficulté à réaliser la mission.","Ne pas modifier une mission ou engager un moyen sans l’autorité et la coordination prévues.","En cas de doute sur un ordre ou un risque, demander clarification et rendre compte avant de poursuivre si la sécurité est en jeu."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',171),
('lib-commandement-transmissions-révision','COMMANDEMENT','Révision','Transmissions opérationnelles','Faire circuler une information claire et exploitable.','["Une transmission utile est courte, précise, hiérarchisée et adressée au bon interlocuteur.","Indiquer qui parle, où, ce qui est constaté et ce qui est demandé.","Distinguer observation, interprétation et demande.","Faire confirmer les informations critiques."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',172),
('lib-commandement-transmissions-formation','COMMANDEMENT','Formation','Transmissions opérationnelles','Faire circuler une information claire et exploitable.','["Une transmission opérationnelle contribue à la compréhension commune et à la coordination des moyens.","Les informations prioritaires sont la localisation, l’identité de l’émetteur, les faits constatés, les risques, les actions engagées et les besoins.","Le vocabulaire doit être clair, les messages structurés et les informations non confirmées présentées comme telles.","Les communications respectent les règles radio, les indicatifs, les canaux et les procédures du réseau départemental.","La confirmation d’un message critique limite les erreurs de compréhension et les actions contradictoires."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',173),
('lib-commandement-transmissions-urgence','COMMANDEMENT','Urgence','Transmissions opérationnelles','Faire circuler une information claire et exploitable.','["Utiliser les indicatifs et canaux prévus par le service.","Transmettre d’abord la localisation et le danger immédiat, puis les faits et les besoins.","Rester concis, écouter les réponses et demander une répétition si le message est incompris.","Ne pas diffuser de données personnelles inutiles ni d’informations non vérifiées."]'::jsonb,'GDO Commandement','DGSCGC — GDO Exercice du commandement et conduite des opérations (2026) et GDO Préparation et soutien de l’intervenant en opération.',174),
on conflict (id) do update set category=excluded.category,kind=excluded.kind,title=excluded.title,summary=excluded.summary,body=excluded.body,tag=excluded.tag,source=excluded.source,sort_order=excluded.sort_order,updated_at=now();


-- Retire les anciennes fiches de spécialités qui ne font plus partie de la bibliothèque généraliste.
delete from public.content_sheets where id like 'lib-%' and category in ('RISQUES CHIMIQUES','RISQUES RADIOLOGIQUES','SAUVETAGE-DÉBLAIEMENT','GRIMP','CYNOTECHNIE','SECOURS AQUATIQUE','MILIEU AGRICOLE','GAZ ET SILOS');
