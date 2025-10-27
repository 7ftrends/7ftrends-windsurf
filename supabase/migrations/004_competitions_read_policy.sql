-- Allow moderators to read competitions (admins already covered)
drop policy if exists moderator_read_competitions on competitions;

create policy moderator_read_competitions on competitions
for select using (
  exists (
    select 1 from role_grants rg
    where rg.user_id = auth.uid()
      and rg.role in ('admin','super_admin','moderator')
  )
);
