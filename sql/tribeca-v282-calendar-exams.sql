begin;
alter table public.calendar_events add column exam_subject_id uuid, add column exam_units integer[];
-- Canonical structured exam, validated even for legacy clients and direct API calls.
create function tribeca_private_v280.validate_calendar_exam_v282() returns trigger
language plpgsql security definer set search_path='' as $f$
declare actor public.profiles%rowtype; sub public.tribeca_class_subjects%rowtype; cls public.tribeca_classes%rowtype; units integer[];
begin
 if auth.uid() is null then return new; end if;
 select * into actor from public.profiles where id=auth.uid() and active=true and not coalesce(archived,false);
 if not found or actor.role not in ('teacher','student') then raise exception 'Cuenta no autorizada' using errcode='42501';end if;
 if actor.role='student' then
  if new.event_type is distinct from 'exam' or new.exam_subject_id is null or new.exam_units is null then raise exception 'Solo puedes registrar exámenes con asignatura y números de unidad.' using errcode='42501';end if;
  if tg_op='UPDATE' then
   if old.created_by is distinct from auth.uid() or old.event_type is distinct from 'exam' then raise exception 'No puedes modificar este evento' using errcode='42501';end if;
   if old.exam_subject_id is not null and new.exam_subject_id is distinct from old.exam_subject_id then raise exception 'La asignatura de un examen publicado no se puede cambiar. Consulta con la profesora.' using errcode='42501';end if;
  end if;
  new.created_by:=auth.uid(); new.hidden:=false; new.author_name:=null;
 end if;
 if new.exam_subject_id is null then
  if tg_op='UPDATE' and old.exam_subject_id is not null then raise exception 'No se puede quitar la asignatura de un examen estructurado';end if;
  return new;
 end if;
 if new.event_type is distinct from 'exam' then raise exception 'Tipo de evento no válido';end if;
 select * into sub from public.tribeca_class_subjects where id=new.exam_subject_id and active is not false and not coalesce(hidden,false);
 if not found then raise exception 'Asignatura no disponible';end if;
 select * into cls from public.tribeca_classes where id=sub.class_id and active is not false and not coalesce(hidden,false);
 if not found then raise exception 'Clase no disponible';end if;
 if actor.role='student' and not exists(select 1 from public.tribeca_class_students cs where cs.class_id=cls.id and cs.user_id=auth.uid() and cs.active is not false and cs.withdrawn_at is null) then raise exception 'No perteneces a esta clase' using errcode='42501';end if;
 if new.event_date is null or new.exam_units is null or cardinality(new.exam_units)<1 or cardinality(new.exam_units)>30 or exists(select 1 from unnest(new.exam_units) x where x is null or x<0 or x>99) then raise exception 'Indica entre 1 y 30 números de unidad válidos (0–99).';end if;
 select array_agg(distinct x order by x) into units from unnest(new.exam_units) x;
 if length(coalesce(new.body,''))>1500 then raise exception 'La información adicional no puede superar 1500 caracteres.';end if;
 new.exam_units:=units;
 new.title:='Examen de '||sub.subject||' · '||(case when cardinality(units)=1 then 'Unidad ' else 'Unidades ' end)||array_to_string(units,', ');
 new.scope:='classes';new.target_scope:='classes';new.target_class_ids:=jsonb_build_array(cls.id::text);new.target_user_ids:='{}'::uuid[];new.user_id:=null;
 new.center:=cls.center;new.stage:=cls.stage;new.course:=cls.course;new.type:='exam';new.date:=new.event_date;new.description:=new.body;new.updated_at:=now();
 return new;
end $f$;
revoke all on function tribeca_private_v280.validate_calendar_exam_v282() from public,anon,authenticated;
create trigger calendar_exam_validation_v282 before insert or update on public.calendar_events for each row execute function tribeca_private_v280.validate_calendar_exam_v282();
drop policy calendar_v247_student_insert_class on public.calendar_events;
drop policy calendar_v247_student_insert_personal on public.calendar_events;
drop policy calendar_v247_student_update_class on public.calendar_events;
drop policy calendar_v247_student_update_personal on public.calendar_events;
drop policy calendar_v247_student_delete_class on public.calendar_events;
drop policy calendar_v230_student_delete_personal on public.calendar_events;
create policy calendar_v282_student_insert_exam on public.calendar_events for insert to authenticated with check (
 created_by=(select auth.uid()) and event_type='exam' and scope='classes' and exam_subject_id is not null and cardinality(exam_units)>0 and hidden=false and user_id is null
 and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='student' and p.active=true and not coalesce(p.archived,false))
);
create policy calendar_v282_student_update_exam on public.calendar_events for update to authenticated using (
 created_by=(select auth.uid()) and event_type='exam' and not coalesce(hidden,false)
) with check (
 created_by=(select auth.uid()) and event_type='exam' and scope='classes' and exam_subject_id is not null and cardinality(exam_units)>0 and hidden=false and user_id is null
 and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='student' and p.active=true and not coalesce(p.archived,false))
);
-- Shared exams can be corrected by their author, but only the teacher can remove them.
create policy calendar_v282_structured_read on public.calendar_events as restrictive for select to authenticated using (
 exam_subject_id is null or public.is_teacher() or
 (not coalesce(hidden,false) and exists(select 1 from public.tribeca_class_students cs where cs.user_id=(select auth.uid()) and cs.active is not false and cs.withdrawn_at is null and cs.class_id::text in (select jsonb_array_elements_text(calendar_events.target_class_ids))))
);
create unique index calendar_v282_unique_visible_exam on public.calendar_events(exam_subject_id,event_date,exam_units) where exam_subject_id is not null and not coalesce(hidden,false);
commit;