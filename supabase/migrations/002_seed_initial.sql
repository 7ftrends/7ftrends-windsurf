-- Seed initial regions and role grants by email (inserts only if users exist)

insert into regions(code, name) values ('IN','India') on conflict (code) do nothing;

-- Pranjal Jain (super_admin, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'super_admin', 'IN' from auth.users u where u.email = 'pranjal17pokharna@gmail.com'
on conflict do nothing;

-- Priya Jain (admin, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'admin', 'IN' from auth.users u where u.email = 'priyajain.jain5@gmail.com'
on conflict do nothing;

-- Priya Jain (moderator, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'moderator', 'IN' from auth.users u where u.email = 'development.pr15@gmail.com'
on conflict do nothing;
