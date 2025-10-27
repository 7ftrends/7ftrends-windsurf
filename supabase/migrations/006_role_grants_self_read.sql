-- Allow each user to read their own role grants (needed for admin-whoami with anon key)
create policy role_grants_self_read on role_grants
for select using (auth.uid() = user_id);
