-- A current unit is explicitly chosen by the teacher. NULL means not configured yet.
alter table public.tribeca_class_subjects
  add column if not exists current_unit_id uuid references public.tribeca_class_units(id) on delete set null;

create table if not exists public.tribeca_student_unit_positions (
  user_id uuid not null references public.profiles(id) on delete cascade,
  class_subject_id uuid not null references public.tribeca_class_subjects(id) on delete cascade,
  current_unit_id uuid not null references public.tribeca_class_units(id) on delete cascade,
  updated_at timestamptz not null default now(),
  primary key (user_id,class_subject_id)
);
alter table public.tribeca_student_unit_positions enable row level security;
grant select on public.tribeca_student_unit_positions to authenticated;
grant insert,update,delete on public.tribeca_student_unit_positions to authenticated;
create policy tribeca_student_unit_positions_student_read on public.tribeca_student_unit_positions
  for select to authenticated using (user_id=auth.uid());
create policy tribeca_student_unit_positions_teacher_all on public.tribeca_student_unit_positions
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

create or replace function public.tribeca_unit_accessible(p_user uuid,p_unit uuid)
returns boolean language sql stable security definer set search_path=public,pg_temp as $$
  select case when public.is_teacher() then true else coalesce((
    select case when s.current_unit_id is null and pos.current_unit_id is null then true
      else u.sort_order <= current_unit.sort_order end
    from public.tribeca_class_units u
    join public.tribeca_class_subjects s on s.id=u.class_subject_id
    left join public.tribeca_student_unit_positions pos on pos.user_id=p_user and pos.class_subject_id=s.id
    left join public.tribeca_class_units current_unit on current_unit.id=coalesce(pos.current_unit_id,s.current_unit_id)
      and current_unit.class_subject_id=s.id
    where u.id=p_unit
  ),false) end
$$;
revoke all on function public.tribeca_unit_accessible(uuid,uuid) from public;
grant execute on function public.tribeca_unit_accessible(uuid,uuid) to authenticated;

-- Restrictive policies are ANDed with every existing permissive SELECT policy.
create policy tribeca_future_unit_gate on public.subject_materials as restrictive
  for select to authenticated using (
    class_unit_id is null or public.tribeca_unit_accessible(auth.uid(),class_unit_id)
  );

-- Keep historic manual rows for audit, but prevent students creating new ones.
drop policy if exists material_completions_student_own on public.material_completions;
create policy material_completions_student_read_own on public.material_completions
  for select to authenticated using (user_id=auth.uid());

create or replace function public.tribeca_complete_submitted_exam()
returns trigger language plpgsql security definer set search_path=public,pg_temp as $$
begin
  if new.deleted_at is null and new.material_id is not null then
    insert into public.material_completions(user_id,material_id,subject,completed,completed_at,updated_at)
    values(new.user_id,new.material_id,new.subject,true,coalesce(new.completed_at,now()),now())
    on conflict(user_id,material_id) do update set
      completed=true,completed_at=excluded.completed_at,updated_at=now();
  end if;
  return new;
end $$;
revoke all on function public.tribeca_complete_submitted_exam() from public;
drop trigger if exists tribeca_exam_verified_completion on public.exam_attempts;
create trigger tribeca_exam_verified_completion after insert on public.exam_attempts
  for each row execute function public.tribeca_complete_submitted_exam();
