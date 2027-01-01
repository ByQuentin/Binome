revoke insert on public.user_reports from anon, authenticated;
grant insert (user_id, category, subject, message, page_path) on public.user_reports to authenticated;
revoke update on public.user_reports from anon, authenticated;
grant update (status, admin_note, updated_at) on public.user_reports to authenticated;
