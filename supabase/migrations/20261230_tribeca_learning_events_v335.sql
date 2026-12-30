-- Historial de actividades. El registro es independiente de las notas y del progreso editable.
create table public.tribeca_learning_events (
 id uuid primary key,
 user_id uuid not null references public.profiles(id) on delete cascade,
 material_id uuid not null,
 session_id uuid not null,
 seq integer not null check (seq > 0),
 occurred_at timestamptz not null check (isfinite(occurred_at)),
 created_at timestamptz not null default clock_timestamp(),
 kind text not null check (kind in ('draft','selection','hint','solution','check','review','retry','submit','feedback','reset')),
 exercise_key text not null check (length(btrim(exercise_key)) between 1 and 300),
 version text not null check (length(version) between 1 and 256),
 detail jsonb not null check (jsonb_typeof(detail)='object' and octet_length(detail::text)<=262144),
 unique(user_id,session_id,seq)
);
create index tribeca_learning_events_date on public.tribeca_learning_events (occurred_at desc, id desc);
create index tribeca_learning_events_student on public.tribeca_learning_events (user_id, occurred_at desc, id desc);
create index tribeca_learning_events_question on public.tribeca_learning_events (user_id, material_id, exercise_key, occurred_at, id);
create index tribeca_learning_events_material on public.tribeca_learning_events (material_id, occurred_at desc, id desc);
alter table public.tribeca_learning_events enable row level security;
revoke all on public.tribeca_learning_events from public, anon, authenticated;
grant select on public.tribeca_learning_events to authenticated;
grant insert (id,user_id,material_id,session_id,seq,occurred_at,kind,exercise_key,version,detail)
 on public.tribeca_learning_events to authenticated;

create policy teacher_read_events on public.tribeca_learning_events
 for select to authenticated using ((select public.is_teacher()));
create policy student_append_events on public.tribeca_learning_events
 for insert to authenticated with check (
 user_id=(select auth.uid()) and
 exists (select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='student' and p.active and not coalesce(p.archived,false))
);

-- La consulta del recurso se ejecuta con el rol del alumno y respeta también sus políticas de acceso.
create function public.tribeca_stamp_learning_event_v1()
returns trigger language plpgsql security invoker set search_path = '' as $body$
declare
 uid uuid := auth.uid();
 m record;
begin
 if uid is null or new.user_id is distinct from uid then
   raise exception 'La sesión no coincide con el autor' using errcode='42501';
 end if;
 if jsonb_typeof(new.detail) is distinct from 'object' or octet_length(new.detail::text)>254000
   or (new.detail - array['question','answer','previous','feedback','help','assisted','status','expected','attempt','variant','criteria','source','page','revision','mode','scoring','selection','label','task','run','locale']) <> '{}'::jsonb then
   raise exception 'Detalle de actividad no válido' using errcode='22023';
 end if;
 select sm.title, sm.subject, coalesce(u.title,sm.unit_title,sm.unit) as unit, sm.updated_at
 into m from public.subject_materials sm
 left join public.tribeca_class_subjects s on s.id=sm.class_subject_id
 left join public.tribeca_class_units u on u.id=sm.class_unit_id
 left join public.tribeca_classes c on c.id=coalesce(s.class_id, sm.class_id)
 where sm.id=new.material_id and sm.active and not sm.hidden
   and (sm.scheduled_at is null or sm.scheduled_at<=now())
   and (sm.target_scope not in ('selected','user') or uid=any(sm.target_user_ids))
   and (sm.class_subject_id is null or (s.id is not null and s.active and not s.hidden))
   and (sm.class_unit_id is null or (u.id is not null and u.active and not u.hidden and u.class_subject_id=s.id))
   and (sm.class_id is null or s.id is null or sm.class_id=s.class_id)
   and ((sm.class_id is null and sm.class_subject_id is null) or
     (c.id is not null and c.active and not c.hidden and exists
        (select 1 from public.tribeca_class_students cs where cs.class_id=c.id and cs.user_id=uid and cs.active and cs.withdrawn_at is null)))
   and not exists(select 1 from public.tribeca_current_student_pause());
 if not found then
   raise exception 'Actividad no disponible para esta cuenta' using errcode='42501';
 end if;
 new.detail:=new.detail || jsonb_build_object('title',m.title,'subject',m.subject,'unit',m.unit,'material_revision',m.updated_at);
 return new;
end $body$;
revoke all on function public.tribeca_stamp_learning_event_v1() from public,anon,authenticated;
create trigger stamp_learning_event before insert on public.tribeca_learning_events
 for each row execute function public.tribeca_stamp_learning_event_v1();

-- Un mismo envío se puede reintentar sin duplicar intentos tras un corte de conexión.
create function public.tribeca_append_learning_events_v1(p_events jsonb)
returns integer language plpgsql security invoker set search_path = '' as $body$
declare n integer;
begin
 if jsonb_typeof(p_events) is distinct from 'array' or jsonb_array_length(p_events) not between 1 and 24
 or octet_length(p_events::text)>1600000 then
    raise exception 'Lote de evidencias no válido' using errcode='22023';
 end if;
 insert into public.tribeca_learning_events(id,user_id,material_id,session_id,seq,occurred_at,kind,exercise_key,version,detail)
 select e.id,e.user_id,e.material_id,e.session_id,e.seq,e.occurred_at,e.kind,e.exercise_key,e.version,e.detail
 from jsonb_to_recordset(p_events) as e(id uuid,user_id uuid,material_id uuid,session_id uuid,seq int,occurred_at timestamptz,kind text,exercise_key text,version text,detail jsonb)
 on conflict do nothing;
 get diagnostics n=row_count;
 return n;
end $body$;
revoke execute on function public.tribeca_append_learning_events_v1(jsonb) from public,anon;
grant execute on function public.tribeca_append_learning_events_v1(jsonb) to authenticated;
notify pgrst,'reload schema';
