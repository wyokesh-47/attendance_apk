-- Approved Staff can read and submit attendance for all shared classes.
-- Principal approval is still required for Staff accounts; HOD scope is unchanged.
begin;

create or replace function attendance_private.can_access_class(p_class uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.classes c
    where c.id = p_class
      and (
        attendance_private.can_manage_department(c.department_id)
        or attendance_private.current_role() = 'staff'
      )
  )
$$;

create or replace function attendance_private.approve_account_with_access(
  p_user uuid,
  p_role public.attendance_role,
  p_class uuid,
  p_department uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_account public.profiles;
begin
  if auth.uid() is null or attendance_private.current_role() is distinct from 'principal' then
    raise exception 'Principal access required';
  end if;
  if p_user is null or p_user = auth.uid() then raise exception 'Cannot approve this account'; end if;
  if p_role is null or p_role not in ('staff', 'hod') then raise exception 'Choose Staff or HOD'; end if;
  if p_role = 'staff' and (p_class is not null or p_department is not null) then
    raise exception 'Staff access is automatic for all shared classes';
  end if;
  if p_role = 'hod' and (p_department is null or p_class is not null) then
    raise exception 'Assign one department to HOD';
  end if;

  select * into v_account from public.profiles where id = p_user for update;
  if not found or v_account.approval_status <> 'pending' then
    raise exception 'Pending account not found';
  end if;

  perform attendance_private.manage_account(p_user, p_role, 'approved');
  if p_role = 'hod' then
    perform attendance_private.assign_access(p_user, null, p_department, true);
  end if;
end;
$$;

create or replace function public.approve_account_with_access(
  p_user uuid,
  p_role public.attendance_role,
  p_class uuid,
  p_department uuid
)
returns void
language sql
security invoker
set search_path = ''
as $$
  select attendance_private.approve_account_with_access(p_user, p_role, p_class, p_department)
$$;

notify pgrst, 'reload schema';
commit;
