begin;
create schema tribeca_private_v280;
revoke all on schema tribeca_private_v280 from public, anon, authenticated;
create table tribeca_private_v280.owner_account (user_id uuid primary key references auth.users(id) on delete restrict);
alter table tribeca_private_v280.owner_account enable row level security;
revoke all on tribeca_private_v280.owner_account from public, anon, authenticated;
do $guard$ begin
 if (select count(*) from public.profiles where username='profesora' and role='teacher' and active=true and not coalesce(archived,false))<>1 then raise exception 'Cuenta titular no inequívoca'; end if;
 insert into tribeca_private_v280.owner_account select id from public.profiles where username='profesora' and role='teacher' and active=true and not coalesce(archived,false);
end $guard$;
create function tribeca_private_v280.is_owner() returns boolean language sql stable security definer set search_path='' as $f$
 select exists(select 1 from tribeca_private_v280.owner_account o join public.profiles p on p.id=o.user_id where o.user_id=auth.uid() and p.role='teacher' and p.active=true and not coalesce(p.archived,false))
$f$;
revoke all on function tribeca_private_v280.is_owner() from public, anon, authenticated;
create table tribeca_private_v280.student_dossiers (
 user_id uuid primary key references public.profiles(id) on delete restrict,
 details jsonb not null default '{}'::jsonb check(jsonb_typeof(details)='object'),
 revision bigint not null default 1,
 updated_at timestamptz not null default now()
);
alter table tribeca_private_v280.student_dossiers enable row level security;
revoke all on tribeca_private_v280.student_dossiers from public, anon, authenticated;
create function public.tribeca_owner_profile_access_v280() returns boolean language sql stable security definer set search_path='' as $f$ select tribeca_private_v280.is_owner() $f$;
create function public.tribeca_owner_get_dossier_v280(p_user_id uuid) returns jsonb language plpgsql security definer set search_path='' as $f$
declare p public.profiles%rowtype; d tribeca_private_v280.student_dossiers%rowtype;
begin
 if not tribeca_private_v280.is_owner() then raise exception 'Acceso reservado a la titular' using errcode='42501'; end if;
 select * into p from public.profiles where id=p_user_id and role='student';
 if not found then raise exception 'Alumno no encontrado'; end if;
 select * into d from tribeca_private_v280.student_dossiers where user_id=p_user_id;
 return jsonb_build_object('profile',to_jsonb(p),'details',coalesce(d.details,'{}'::jsonb),'revision',coalesce(d.revision,0));
end $f$;
create function public.tribeca_owner_save_dossier_v280(p_user_id uuid,p_section text,p_patch jsonb,p_expected_profile timestamptz,p_expected_revision bigint) returns jsonb language plpgsql security definer set search_path='' as $f$
declare p public.profiles%rowtype; d tribeca_private_v280.student_dossiers%rowtype; allowed text[]; k text; v jsonb; extra_patch jsonb:='{}'::jsonb; prof_patch jsonb:='{}'::jsonb;
begin
 if not tribeca_private_v280.is_owner() then raise exception 'Acceso reservado a la titular' using errcode='42501'; end if;
 allowed:=case p_section when 'personal' then array['first_name','last_name','full_name','preferred_name','personal_email','birth_date','address','municipality','student_phone']::text[]
 when 'family' then array['father_full_name','mother_full_name','family_phone','emergency_phone','family_email','preferred_contact','family_group_id','family_name','guardian1_phone','guardian1_email','guardian2_phone','guardian2_email','emergency_contact_name','family_notes']::text[]
 when 'health' then array['allergies','illnesses','medication','emergency_instructions','health_notes']::text[]
 when 'pedagogy' then array['school_tutor','support_reason','learning_goals','initial_assessment','family_coordination','diagnosis_notes','nee_types','neae_types','observations','personalized_attention','needs_adaptation','neurodevelopment_reported','learning_difficulties','strengths','adaptations','pedagogical_notes','diagnostic_source','review_date']::text[]
 when 'school' then array['center','stage','course','track','focus_mode_enabled']::text[] else null end;
 if allowed is null or p_patch is null or jsonb_typeof(p_patch)<>'object' then raise exception 'Sección o datos no válidos'; end if;
 select * into p from public.profiles where id=p_user_id and role='student' for update;
 if not found then raise exception 'Alumno no encontrado'; end if;
 select * into d from tribeca_private_v280.student_dossiers where user_id=p_user_id for update;
 if p.updated_at is distinct from p_expected_profile or coalesce(d.revision,0) is distinct from p_expected_revision then raise exception 'La ficha ha cambiado. Recarga antes de guardar.' using errcode='40001'; end if;
 for k,v in select key,value from jsonb_each(p_patch) loop
  if not(k=any(allowed)) then raise exception 'Campo no permitido'; end if;
  if k=any(array['nee_types','neae_types']::text[]) then
   if jsonb_typeof(v)<>'array' or jsonb_array_length(v)>100 or exists(select 1 from jsonb_array_elements(v) item where jsonb_typeof(item)<>'string' or length(item#>>'{}')>200) then raise exception 'Lista no válida'; end if;
  elsif k=any(array['personalized_attention','needs_adaptation','focus_mode_enabled']::text[]) then
   if jsonb_typeof(v)<>'boolean' then raise exception 'Valor lógico no válido'; end if;
  elsif jsonb_typeof(v) not in ('string','null') or length(coalesce(v#>>'{}',''))>6000 then raise exception 'Texto no válido'; end if;
  if k=any(array['student_phone','guardian1_phone','guardian1_email','guardian2_phone','guardian2_email','emergency_contact_name','family_notes','allergies','illnesses','medication','emergency_instructions','health_notes','neurodevelopment_reported','learning_difficulties','strengths','adaptations','pedagogical_notes','diagnostic_source','review_date']::text[]) then extra_patch:=extra_patch||jsonb_build_object(k,v); else prof_patch:=prof_patch||jsonb_build_object(k,v); end if;
 end loop;
 if prof_patch<>'{}'::jsonb then
  select * into p from jsonb_populate_record(p,prof_patch);
  update public.profiles set
   first_name=p.first_name,
   last_name=p.last_name,
   full_name=p.full_name,
   preferred_name=p.preferred_name,
   personal_email=p.personal_email,
   birth_date=p.birth_date,
   address=p.address,
   municipality=p.municipality,
   father_full_name=p.father_full_name,
   mother_full_name=p.mother_full_name,
   family_phone=p.family_phone,
   emergency_phone=p.emergency_phone,
   family_email=p.family_email,
   preferred_contact=p.preferred_contact,
   family_group_id=p.family_group_id,
   family_name=p.family_name,
   school_tutor=p.school_tutor,
   support_reason=p.support_reason,
   learning_goals=p.learning_goals,
   initial_assessment=p.initial_assessment,
   family_coordination=p.family_coordination,
   diagnosis_notes=p.diagnosis_notes,
   nee_types=p.nee_types,
   neae_types=p.neae_types,
   observations=p.observations,
   personalized_attention=p.personalized_attention,
   needs_adaptation=p.needs_adaptation,
   center=p.center,
   stage=p.stage,
   course=p.course,
   track=p.track,
   focus_mode_enabled=p.focus_mode_enabled
  where id=p_user_id and role='student';
 end if;
 if extra_patch<>'{}'::jsonb then
  insert into tribeca_private_v280.student_dossiers(user_id,details) values(p_user_id,extra_patch)
  on conflict(user_id) do update set details=tribeca_private_v280.student_dossiers.details||excluded.details,revision=tribeca_private_v280.student_dossiers.revision+1,updated_at=now();
 end if;
 return public.tribeca_owner_get_dossier_v280(p_user_id);
end $f$;
revoke all on function public.tribeca_owner_profile_access_v280(),public.tribeca_owner_get_dossier_v280(uuid),public.tribeca_owner_save_dossier_v280(uuid,text,jsonb,timestamptz,bigint) from public, anon, authenticated;
grant execute on function public.tribeca_owner_profile_access_v280(),public.tribeca_owner_get_dossier_v280(uuid),public.tribeca_owner_save_dossier_v280(uuid,text,jsonb,timestamptz,bigint) to authenticated;
-- Keep the existing RPCs compatible, but restrict the historical full-profile pathways to the same owner.
do $legacy$ declare r record; def text; patched text;
begin
 for r in select p.oid,p.proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=any(array['teacher_update_student_profile','teacher_save_student_profile_v2','teacher_save_student_profile_v3','tribeca_teacher_save_student_profile_v4','tribeca_teacher_save_student_profile_v22','tribeca_teacher_save_student_profile_v23','tribeca_teacher_save_student_profile_v24','tribeca_teacher_save_student_profile_v25','tribeca_teacher_save_student_personal_v143','tribeca_teacher_list_students_secure_v230','tribeca_teacher_list_students_summary_v239','tribeca_teacher_get_student_secure_v239','tribeca_teacher_prepare_student_profile_v30']::text[]) loop
  def:=pg_get_functiondef(r.oid);
  patched:=regexp_replace(def,'[[:space:]]begin[[:space:]]', E'\nBEGIN\n  IF NOT tribeca_private_v280.is_owner() THEN RAISE EXCEPTION ''Acceso reservado a la titular'' USING ERRCODE = ''42501''; END IF;\n','i');
  if patched=def then raise exception 'No se pudo proteger %',r.proname; end if;
  execute patched;
 end loop;
end $legacy$;
commit;