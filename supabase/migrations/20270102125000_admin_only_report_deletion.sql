-- Restrict permanent report deletion to administrators.
-- Editors retain their existing ability to update report status and notes.
create policy "Admins can delete reports"
on public.user_reports
for delete
to authenticated
using ((select private.is_admin()));
