-- Re-assign roles to the specified emails (idempotent)

-- Ensure region exists
insert into regions(code, name) values ('IN','India') on conflict (code) do nothing;

-- Pranjal Jain (super_admin, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'super_admin', 'IN'
from auth.users u
where u.email = 'pranjal17pokharna@gmail.com'
  and not exists (
    select 1 from role_grants rg where rg.user_id = u.id and rg.role = 'super_admin' and coalesce(rg.region_code,'') = 'IN'
  );

-- Priya Jain (admin, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'admin', 'IN'
from auth.users u
where u.email = 'priyajain.jain5@gmail.com'
  and not exists (
    select 1 from role_grants rg where rg.user_id = u.id and rg.role = 'admin' and coalesce(rg.region_code,'') = 'IN'
  );

-- Priya Jain (moderator, IN)
insert into role_grants(user_id, role, region_code)
select u.id, 'moderator', 'IN'
from auth.users u
where u.email = 'development.pr15@gmail.com'
  and not exists (
    select 1 from role_grants rg where rg.user_id = u.id and rg.role = 'moderator' and coalesce(rg.region_code,'') = 'IN'
  );
