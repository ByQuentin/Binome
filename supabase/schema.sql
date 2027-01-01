-- BINÔME — complete database schema.
-- Safe to run once on a fresh project; policies and trigger are recreated idempotently.

begin;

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
grant update (display_name, organization_name) on table public.profiles to authenticated;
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

create or replace function public.handle_new_user_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_role text;
  safe_role public.app_role;
begin
  requested_role := coalesce(new.raw_user_meta_data ->> 'role', 'civil');

  if requested_role in ('pompier', 'association', 'civil') then
    safe_role := requested_role::public.app_role;
  else
    safe_role := 'civil'::public.app_role;
  end if;

  insert into public.profiles (id, display_name, role, organization_name)
  values (
    new.id,
    nullif(left(coalesce(new.raw_user_meta_data ->> 'display_name', ''), 80), ''),
    safe_role,
    case
      when safe_role = 'association'
      then nullif(left(coalesce(new.raw_user_meta_data ->> 'organization_name', ''), 120), '')
      else null
    end
  );

  return new;
end;
$$;

revoke execute on function public.handle_new_user_profile() from public, anon, authenticated;
drop trigger if exists on_auth_user_created_create_profile on auth.users;
create trigger on_auth_user_created_create_profile
after insert on auth.users
for each row execute function public.handle_new_user_profile();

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
