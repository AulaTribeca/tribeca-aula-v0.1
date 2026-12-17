-- Repaso diario de vocabulario, restringido a las dos clases y unidades confirmadas.
-- Las respuestas y los resultados se sirven mediante RPC; las tablas no se exponen al cliente.
create table if not exists public.tribeca_daily_vocab_sets (
 id uuid primary key default gen_random_uuid(),
 class_id uuid not null references public.tribeca_classes(id),
 class_subject_id uuid not null references public.tribeca_class_subjects(id),
 class_unit_id uuid not null references public.tribeca_class_units(id),
 title text not null,
 starts_on date not null,
 enabled boolean not null default true,
 words jsonb not null check (jsonb_typeof(words)='array' and jsonb_array_length(words)>=10),
 created_at timestamptz not null default now(),
 unique(class_id,class_unit_id)
);
create unique index if not exists tribeca_daily_vocab_one_enabled_per_class
 on public.tribeca_daily_vocab_sets(class_id) where enabled;

create table if not exists public.tribeca_daily_vocab_attempts (
 id uuid primary key default gen_random_uuid(),
 set_id uuid not null references public.tribeca_daily_vocab_sets(id),
 user_id uuid not null references public.profiles(id),
 practice_date date not null,
 answers jsonb not null check (jsonb_typeof(answers)='array' and jsonb_array_length(answers)=10),
 feedback jsonb not null check (jsonb_typeof(feedback)='array' and jsonb_array_length(feedback)=10),
 correct_count smallint not null check (correct_count between 0 and 10),
 submitted_at timestamptz not null default now(),
 unique(set_id,user_id,practice_date)
);
create index if not exists tribeca_daily_vocab_attempts_day
 on public.tribeca_daily_vocab_attempts(set_id,practice_date);

alter table public.tribeca_daily_vocab_sets enable row level security;
alter table public.tribeca_daily_vocab_attempts enable row level security;
revoke all on public.tribeca_daily_vocab_sets,public.tribeca_daily_vocab_attempts from public,anon,authenticated;

insert into public.tribeca_daily_vocab_sets(class_id,class_subject_id,class_unit_id,title,starts_on,words)
values
 ('29acab91-15d1-45ff-92bd-0d7018648b9b','2948cc89-6bdd-47da-8f80-6e476a501233','3739cbf1-3e59-4e59-bcfb-ecbc48b79c1e','2.º ESO · Fernando Blanco · Module 4: Danger!','2026-12-17','[{"en":"accident","es":"accidente","category":"Vocabulary"},{"en":"against the law","es":"ilegal","category":"Vocabulary"},{"en":"allergic reaction","es":"reacción alérgica","category":"Vocabulary"},{"en":"ambulance","es":"ambulancia","category":"Vocabulary"},{"en":"arrest","es":"arrestar","category":"Vocabulary"},{"en":"avalanche","es":"avalancha","category":"Vocabulary"},{"en":"blizzard","es":"ventisca","category":"Vocabulary"},{"en":"break a leg","es":"romperse una pierna","category":"Vocabulary"},{"en":"break the law","es":"infringir la ley","category":"Vocabulary"},{"en":"burn","es":"quemadura","category":"Vocabulary"},{"en":"call for help","es":"pedir auxilio","category":"Vocabulary"},{"en":"catch","es":"atrapar","category":"Vocabulary"},{"en":"chase","es":"perseguir","category":"Vocabulary"},{"en":"chemist","es":"farmacéutico","category":"Vocabulary"},{"en":"climate change","es":"cambio climático","category":"Vocabulary"},{"en":"cover","es":"cubrir","category":"Vocabulary"},{"en":"criminal","es":"delincuente","category":"Vocabulary"},{"en":"dangerous","es":"peligroso","category":"Vocabulary"},{"en":"DNA","es":"ADN","category":"Vocabulary"},{"en":"drop","es":"dejar caer","category":"Vocabulary"},{"en":"drought","es":"sequía","category":"Vocabulary"},{"en":"earthquake","es":"terremoto","category":"Vocabulary"},{"en":"environmentally-friendly","es":"respetuoso con el medio ambiente","category":"Vocabulary"},{"en":"fall down","es":"caerse","category":"Vocabulary"},{"en":"find your way","es":"orientarse","category":"Vocabulary"},{"en":"fingerprint","es":"huella dactilar","category":"Vocabulary"},{"en":"first-aid kit","es":"botiquín","category":"Vocabulary"},{"en":"fisherman","es":"pescador","category":"Vocabulary"},{"en":"flood","es":"inundación","category":"Vocabulary"},{"en":"footprint","es":"huella del pie","category":"Vocabulary"},{"en":"forest fire","es":"incendio forestal","category":"Vocabulary"},{"en":"freeze","es":"congelar","category":"Vocabulary"},{"en":"gang","es":"banda","category":"Vocabulary"},{"en":"get lost","es":"perderse","category":"Vocabulary"},{"en":"giant","es":"gigante","category":"Vocabulary"},{"en":"give up","es":"rendirse","category":"Vocabulary"},{"en":"heatwave","es":"ola de calor","category":"Vocabulary"},{"en":"hurricane","es":"huracán","category":"Vocabulary"},{"en":"hurt","es":"hacerse daño","category":"Vocabulary"},{"en":"ill","es":"enfermo","category":"Vocabulary"},{"en":"injured","es":"herido","category":"Vocabulary"},{"en":"loud","es":"fuerte (sonido)","category":"Vocabulary"},{"en":"lower","es":"reducir","category":"Vocabulary"},{"en":"melting glaciers","es":"glaciares en deshielo","category":"Vocabulary"},{"en":"murder","es":"asesinato","category":"Vocabulary"},{"en":"police officer","es":"agente de policía","category":"Vocabulary"},{"en":"prove","es":"demostrar","category":"Vocabulary"},{"en":"rescue","es":"rescate","category":"Vocabulary"},{"en":"rescue","es":"rescatar","category":"Vocabulary"},{"en":"result in","es":"dar lugar a","category":"Vocabulary"},{"en":"reversal","es":"inversión","category":"Vocabulary"},{"en":"robbery","es":"robo","category":"Vocabulary"},{"en":"sandstorm","es":"tormenta de arena","category":"Vocabulary"},{"en":"safe","es":"seguro","category":"Vocabulary"},{"en":"scared","es":"asustado","category":"Vocabulary"},{"en":"season","es":"temporada","category":"Vocabulary"},{"en":"shoot","es":"disparar","category":"Vocabulary"},{"en":"slip","es":"resbalar","category":"Vocabulary"},{"en":"solve","es":"resolver","category":"Vocabulary"},{"en":"steal","es":"robar","category":"Vocabulary"},{"en":"tornado","es":"tornado","category":"Vocabulary"},{"en":"tsunami","es":"tsunami","category":"Vocabulary"},{"en":"uncomfortable","es":"incómodo","category":"Vocabulary"},{"en":"volcanic eruption","es":"erupción volcánica","category":"Vocabulary"},{"en":"weapon","es":"arma","category":"Vocabulary"},{"en":"witness","es":"testigo","category":"Vocabulary"}]'::jsonb),
 ('aee8b1b9-ed92-428d-9b5b-9809e8660b6f','ef561aab-3cbd-4420-9c0a-ac413ec353b6','6b3fb571-7fee-45a6-95d7-832cfb02e4c4','3.º ESO · Manuela Rial · Unit 4: Entertain us!','2026-12-17','[{"en":"action","es":"acción","category":"Types of film"},{"en":"cartoon","es":"dibujos animados","category":"Types of film"},{"en":"comedy","es":"comedia","category":"Types of film"},{"en":"documentary","es":"documental","category":"Types of film"},{"en":"drama","es":"drama","category":"Types of film"},{"en":"musical","es":"musical","category":"Types of film"},{"en":"romance","es":"romance","category":"Types of film"},{"en":"science fiction","es":"ciencia ficción","category":"Types of film"},{"en":"thriller","es":"película de suspense","category":"Types of film"},{"en":"act","es":"actuar","category":"Word building"},{"en":"acting","es":"interpretación","category":"Word building"},{"en":"actor","es":"actor","category":"Word building"},{"en":"entertain","es":"entretener","category":"Word building"},{"en":"entertainer","es":"artista de entretenimiento","category":"Word building"},{"en":"entertainment","es":"entretenimiento","category":"Word building"},{"en":"perform","es":"actuar en público","category":"Word building"},{"en":"performance","es":"actuación","category":"Word building"},{"en":"performer","es":"intérprete","category":"Word building"},{"en":"produce","es":"producir","category":"Word building"},{"en":"producer","es":"productor","category":"Word building"},{"en":"production","es":"producción","category":"Word building"},{"en":"review","es":"reseña","category":"Word building"},{"en":"review","es":"reseñar","category":"Word building"},{"en":"reviewer","es":"crítico","category":"Word building"},{"en":"audience","es":"público","category":"Film and TV"},{"en":"channel","es":"canal","category":"Film and TV"},{"en":"character","es":"personaje","category":"Film and TV"},{"en":"episode","es":"episodio","category":"Film and TV"},{"en":"hit","es":"éxito","category":"Film and TV"},{"en":"series","es":"serie","category":"Film and TV"},{"en":"special effects","es":"efectos especiales","category":"Film and TV"},{"en":"TV show","es":"programa de televisión","category":"Film and TV"},{"en":"viewer","es":"espectador","category":"Film and TV"},{"en":"download a playlist","es":"descargar una lista de reproducción","category":"Music collocations"},{"en":"go to a live performance","es":"ir a una actuación en directo","category":"Music collocations"},{"en":"lip-synch to music videos","es":"hacer playback con videoclips","category":"Music collocations"},{"en":"livestream an event","es":"retransmitir un evento en directo","category":"Music collocations"},{"en":"record a track","es":"grabar una pista","category":"Music collocations"},{"en":"sing along to songs","es":"cantar al ritmo de las canciones","category":"Music collocations"},{"en":"stream music","es":"escuchar música en streaming","category":"Music collocations"},{"en":"write lyrics","es":"escribir letras de canciones","category":"Music collocations"},{"en":"carnival clothes","es":"ropa de carnaval","category":"Compound nouns"},{"en":"carnival dance","es":"baile de carnaval","category":"Compound nouns"},{"en":"carnival dress","es":"vestido de carnaval","category":"Compound nouns"},{"en":"carnival music","es":"música de carnaval","category":"Compound nouns"},{"en":"country clothes","es":"ropa campestre","category":"Compound nouns"},{"en":"country dance","es":"baile country","category":"Compound nouns"},{"en":"country music","es":"música country","category":"Compound nouns"},{"en":"family holiday","es":"vacaciones familiares","category":"Compound nouns"},{"en":"family party","es":"fiesta familiar","category":"Compound nouns"},{"en":"party clothes","es":"ropa de fiesta","category":"Compound nouns"},{"en":"party dress","es":"vestido de fiesta","category":"Compound nouns"},{"en":"party hat","es":"gorro de fiesta","category":"Compound nouns"},{"en":"party music","es":"música de fiesta","category":"Compound nouns"},{"en":"square cake","es":"tarta cuadrada","category":"Compound nouns"},{"en":"square dance","es":"baile en cuadrilla","category":"Compound nouns"},{"en":"square hat","es":"sombrero cuadrado","category":"Compound nouns"},{"en":"straw hat","es":"sombrero de paja","category":"Compound nouns"},{"en":"summer clothes","es":"ropa de verano","category":"Compound nouns"},{"en":"summer dress","es":"vestido de verano","category":"Compound nouns"},{"en":"summer hat","es":"sombrero de verano","category":"Compound nouns"},{"en":"summer holiday","es":"vacaciones de verano","category":"Compound nouns"},{"en":"summer party","es":"fiesta de verano","category":"Compound nouns"}]'::jsonb)
on conflict(class_id,class_unit_id) do nothing;

create or replace function public.tribeca_daily_vocab_overview(p_day date default null)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid();
 v_today date:=(now() at time zone 'Europe/Madrid')::date;
 v_day date:=coalesce(p_day,(now() at time zone 'Europe/Madrid')::date-1);
 v_teacher boolean;
 v_sets jsonb;
begin
 if v_user is null then raise exception 'Se requiere una sesión activa'; end if;
 select p.role='teacher' into v_teacher from public.profiles p
 where p.id=v_user and p.active=true and coalesce(p.archived,false)=false;
 if v_teacher is null then raise exception 'Cuenta no activa'; end if;
 if v_day>v_today then raise exception 'La fecha todavía no ha llegado'; end if;
 if v_teacher then
  select coalesce(jsonb_agg(jsonb_build_object(
   'id',s.id,'title',s.title,'starts_on',s.starts_on,'class_id',s.class_id,
   'word_count',jsonb_array_length(s.words),'students',
   (select coalesce(jsonb_agg(jsonb_build_object(
     'user_id',p.id,'name',p.full_name,'submitted_at',a.submitted_at,
     'correct_count',a.correct_count,'feedback',a.feedback
   ) order by p.full_name),'[]'::jsonb)
    from public.tribeca_class_students cs join public.profiles p on p.id=cs.user_id
    left join public.tribeca_daily_vocab_attempts a
      on a.set_id=s.id and a.user_id=p.id and a.practice_date=v_day
    where cs.class_id=s.class_id and cs.active=true
      and p.active=true and coalesce(p.archived,false)=false and p.role='student'),
   'summary',(select jsonb_build_object(
     'sessions',count(*),'average',round(avg(a.correct_count),1)
   ) from public.tribeca_daily_vocab_attempts a where a.set_id=s.id),
   'difficult_words',(select coalesce(jsonb_agg(jsonb_build_object('en',v.en,'es',v.es,'errors',v.errors) order by v.errors desc,v.en),'[]'::jsonb)
     from (select f.item->>'expected' en,f.item->>'es' es,count(*) errors
           from public.tribeca_daily_vocab_attempts a
           cross join lateral jsonb_array_elements(a.feedback) f(item)
           where a.set_id=s.id and f.item->>'correct'='false'
           group by f.item->>'expected',f.item->>'es'
           order by errors desc,en limit 5) v)
   ) order by s.title),'[]'::jsonb) into v_sets
  from public.tribeca_daily_vocab_sets s where s.enabled=true;
  return jsonb_build_object('role','teacher','today',v_today,'day',v_day,'sets',v_sets);
 end if;
 select coalesce(jsonb_agg(jsonb_build_object(
  'id',s.id,'title',s.title,'starts_on',s.starts_on,'word_count',jsonb_array_length(s.words),
  'today_done',exists(select 1 from public.tribeca_daily_vocab_attempts a
    where a.user_id=v_user and a.set_id=s.id and a.practice_date=v_today),
  'yesterday_done',exists(select 1 from public.tribeca_daily_vocab_attempts a
    where a.user_id=v_user and a.set_id=s.id and a.practice_date=v_today-1)
 ) order by s.title),'[]'::jsonb) into v_sets
 from public.tribeca_daily_vocab_sets s
 join public.tribeca_class_students cs on cs.class_id=s.class_id
 where s.enabled=true and s.starts_on<=v_today and cs.user_id=v_user and cs.active=true
 and exists(select 1 from public.tribeca_classes c where c.id=s.class_id and c.active=true and coalesce(c.hidden,false)=false);
 return jsonb_build_object('role','student','today',v_today,'sets',v_sets);
end $$;

create or replace function public.tribeca_daily_vocab_get(p_set_id uuid,p_day date)
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid();
 v_today date:=(now() at time zone 'Europe/Madrid')::date;
 v_set public.tribeca_daily_vocab_sets%rowtype;
 v_attempt public.tribeca_daily_vocab_attempts%rowtype;
 v_questions jsonb:='[]'::jsonb;
 v_word jsonb;
 v_i integer;
begin
 if v_user is null then raise exception 'Se requiere una sesión activa'; end if;
 select s.* into v_set from public.tribeca_daily_vocab_sets s
 join public.tribeca_class_students cs on cs.class_id=s.class_id and cs.active=true and cs.user_id=v_user
 join public.profiles p on p.id=v_user and p.active=true and p.role='student' and coalesce(p.archived,false)=false
 where s.id=p_set_id and s.enabled=true;
 if not found then raise exception 'Repaso no disponible para esta cuenta'; end if;
 if p_day is null or p_day<v_set.starts_on or p_day>v_today then raise exception 'Fecha de repaso no disponible'; end if;
 select * into v_attempt from public.tribeca_daily_vocab_attempts
 where set_id=p_set_id and user_id=v_user and practice_date=p_day;
 if found then
  return jsonb_build_object('completed',true,'day',p_day,'title',v_set.title,
    'correct_count',v_attempt.correct_count,'submitted_at',v_attempt.submitted_at,'feedback',v_attempt.feedback);
 end if;
 for v_i in 0..9 loop
  select x.word into v_word
  from (select e.value word,row_number() over(order by md5(e.value->>'en'||v_set.id::text),e.value->>'es')-1 pos
        from jsonb_array_elements(v_set.words) e(value)) x
  where x.pos=((p_day-v_set.starts_on)*10+v_i)%jsonb_array_length(v_set.words);
  v_questions:=v_questions||jsonb_build_array(jsonb_build_object(
   'number',v_i+1,'es',v_word->>'es','category',v_word->>'category'));
 end loop;
 return jsonb_build_object('completed',false,'day',p_day,'title',v_set.title,'questions',v_questions);
end $$;

create or replace function public.tribeca_daily_vocab_submit(p_set_id uuid,p_day date,p_answers jsonb)
returns jsonb language plpgsql security definer set search_path=''
as $$
declare
 v_user uuid:=auth.uid();
 v_today date:=(now() at time zone 'Europe/Madrid')::date;
 v_set public.tribeca_daily_vocab_sets%rowtype;
 v_attempt public.tribeca_daily_vocab_attempts%rowtype;
 v_feedback jsonb:='[]'::jsonb;
 v_word jsonb;
 v_answer text;
 v_expected text;
 v_correct boolean;
 v_count integer:=0;
 v_i integer;
begin
 if v_user is null then raise exception 'Se requiere una sesión activa'; end if;
 select s.* into v_set from public.tribeca_daily_vocab_sets s
 join public.tribeca_class_students cs on cs.class_id=s.class_id and cs.active=true and cs.user_id=v_user
 join public.profiles p on p.id=v_user and p.active=true and p.role='student' and coalesce(p.archived,false)=false
 where s.id=p_set_id and s.enabled=true;
 if not found then raise exception 'Repaso no disponible para esta cuenta'; end if;
 if p_day is null or p_day<v_set.starts_on or p_day>v_today then raise exception 'Fecha de repaso no disponible'; end if;
 if p_answers is null or jsonb_typeof(p_answers)<>'array' or jsonb_array_length(p_answers)<>10
 then raise exception 'El repaso contiene exactamente diez respuestas'; end if;
 select * into v_attempt from public.tribeca_daily_vocab_attempts
 where set_id=p_set_id and user_id=v_user and practice_date=p_day;
 if found then
  return jsonb_build_object('completed',true,'day',p_day,'correct_count',v_attempt.correct_count,
    'submitted_at',v_attempt.submitted_at,'feedback',v_attempt.feedback);
 end if;
 for v_i in 0..9 loop
  if jsonb_typeof(p_answers->v_i)<>'string' then raise exception 'Escribe las diez respuestas'; end if;
  v_answer:=btrim(p_answers->>v_i);
  if length(v_answer)<1 or length(v_answer)>100 then raise exception 'Cada respuesta debe tener entre 1 y 100 caracteres'; end if;
  select x.word into v_word
  from (select e.value word,row_number() over(order by md5(e.value->>'en'||v_set.id::text),e.value->>'es')-1 pos
        from jsonb_array_elements(v_set.words) e(value)) x
  where x.pos=((p_day-v_set.starts_on)*10+v_i)%jsonb_array_length(v_set.words);
  v_expected:=v_word->>'en';
  v_correct:=lower(regexp_replace(v_answer,'\s+',' ','g'))=lower(regexp_replace(btrim(v_expected),'\s+',' ','g'));
  if v_correct then v_count:=v_count+1; end if;
  v_feedback:=v_feedback||jsonb_build_array(jsonb_build_object(
   'number',v_i+1,'es',v_word->>'es','expected',v_expected,
   'answer',v_answer,'correct',v_correct,'category',v_word->>'category'));
 end loop;
 insert into public.tribeca_daily_vocab_attempts(set_id,user_id,practice_date,answers,feedback,correct_count)
 values(p_set_id,v_user,p_day,p_answers,v_feedback,v_count)
 on conflict(set_id,user_id,practice_date) do nothing
 returning * into v_attempt;
 if v_attempt.id is null then
  select * into v_attempt from public.tribeca_daily_vocab_attempts
  where set_id=p_set_id and user_id=v_user and practice_date=p_day;
 end if;
 return jsonb_build_object('completed',true,'day',p_day,'correct_count',v_attempt.correct_count,
  'submitted_at',v_attempt.submitted_at,'feedback',v_attempt.feedback);
end $$;

revoke all on function public.tribeca_daily_vocab_overview(date),
 public.tribeca_daily_vocab_get(uuid,date),
 public.tribeca_daily_vocab_submit(uuid,date,jsonb) from public,anon;
grant execute on function public.tribeca_daily_vocab_overview(date),
 public.tribeca_daily_vocab_get(uuid,date),
 public.tribeca_daily_vocab_submit(uuid,date,jsonb) to authenticated;

