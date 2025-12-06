-- Set the specified user as admin
update public.users
set role = 'admin'
where email = 'biniyam.be.go@gmail.com';
