create or replace function private.enforce_user_report_rate_limit()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare report_count integer;
begin
  if (select auth.uid()) is null or new.user_id is distinct from (select auth.uid()) then
    raise exception 'Authentication required';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text,0));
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
