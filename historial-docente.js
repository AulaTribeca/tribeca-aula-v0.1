/* Tribeca Aula · Historial docente. Solo se consulta desde la pestaña Respuestas. */
(()=>{
'use strict';
if(window.TribecaHistorialDocente)return;
const TABLE='tribeca_learning_events',PAGE=60;
const indexFields='id,user_id,material_id,exercise_key,version,kind,occurred_at,seq,question:detail->>question,subject:detail->>subject,unit:detail->>unit,title:detail->>title';
const eventFields='id,user_id,material_id,session_id,exercise_key,version,kind,occurred_at,created_at,seq,detail';
const kinds=new Map(Object.entries({
 draft:'Borrador',selection:'Selección',check:'Comprobación',review:'Revisión',retry:'Nuevo intento',hint:'Pista',solution:'Solución o modelo',submit:'Entrega',feedback:'Orientación',reset:'Reinicio'
}));
const statuses=new Map(Object.entries({wrong:'Revisar',incorrect:'Revisar',correct:'Acierto',ok:'Acierto',form:'Revisar formato',shown:'Solución consultada','paper-ok':'Autoevaluación positiva','paper-no':'Autoevaluación para repasar',pending:'Pendiente',review:'Revisión orientativa',partial:'Parcial'}));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const E=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const clean=s=>String(s??'').trim();
const join=xs=>xs.filter(v=>v!=null&&v!=='').join(' · ');
const madrid=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hourCycle:'h23',hour:'2-digit'});
const stamp=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const at=t=>Number.isFinite(Date.parse(t))?stamp.format(new Date(t)):'Hora sin registrar';
function midnight(date,next=0){
 const t=Date.parse(date+'T00:00:00Z')+next*86400000;
 return new Date(t-Number(madrid.format(t))*3600000).toISOString()
}
function interval(q,column,opt){
 if(opt.from)q=q.gte(column,midnight(opt.from));
 return q.lt(column,midnight(opt.to,1))
}
function format(s){
 if(s==null)return '<em>Sin valor registrado</em>';
 if(s==='')return '<em>En blanco</em>';
 if(Array.isArray(s))return s.length?'<ol>'+s.map(v=>'<li>'+simple(v)+'</li>').join('')+'</ol>':'<em>Sin selección</em>';
 if(typeof s==='object')return Object.keys(s).length?'<dl>'+Object.entries(s).map(([k,v])=>'<dt>'+E(k)+'</dt><dd>'+simple(v)+'</dd>').join('')+'</dl>':'<em>Sin campos registrados</em>';
 return E(s)
}
function simple(s){return s&&typeof s==='object'?E(JSON.stringify(s,null,2)):format(s)}
const data=(label,val,mode='')=>'<div class="hrv-data '+mode+'"><b>'+E(label)+'</b><div class="hrv-literal">'+format(val)+'</div></div>';
const statusLabel=s=>statuses.get(s)||s;
const aid=r=>r.kind==='hint'||r.kind==='solution';
const compare=(a,b)=>'<div class="hrv-compare">'+a+b+'</div>';
const validText=v=>v!==undefined&&v!==null&&v!==''&&(!Array.isArray(v)||v.length>0);
const guidance=r=>r.detail.source==='anotacion-del-alumno'?'Anotación manual':r.detail.source==='historia20'&&r.detail.mode?r.detail.mode:r.detail.assisted===true?'Con ayuda registrada':r.detail.assisted===false&&answerEvent(r)?'Sin ayuda registrada':'';
const answerEvent=r=>['check','submit','review'].includes(r.kind)&&own(r.detail,'answer');
const answered=r=>own(r.detail,'answer')&&['draft','selection','check','submit','review'].includes(r.kind);
function record(r,q){
 const d=r.detail||{},status=statusLabel(d.status);
 const type=aid(r)?'support':['wrong','incorrect','form'].includes(d.status)?'adjust':['ok','correct'].includes(d.status)?'success':'';
 const details=join([/papel/i.test(String(d.mode||''))?'En papel':'',Number.isSafeInteger(d.attempt)&&d.attempt>0?'Intento '+d.attempt:'',status,guidance(r)]);
 const past=own(d,'previous')?data('Valor anterior',d.previous):'';
 const present=own(d,'answer')?data(aid(r)?'Respuesta al pedir ayuda':r.kind==='selection'?'Selección registrada':r.kind==='draft'?'Texto o valor guardado':'Respuesta',d.answer):'';
 const support=validText(d.help)&&typeof d.help!=='boolean'?data(r.kind==='solution'?'Modelo mostrado':'Ayuda mostrada',d.help,'support'):'';
 const extra=(validText(d.variant)?data('Variante',d.variant):'')+
  (validText(d.expected)?data('Respuesta de referencia',d.expected):'')+
  (validText(d.criteria)?data('Criterios registrados',d.criteria):'')+
  (validText(d.scoring)?data('Puntuación',d.scoring):'')+
  (validText(d.run)?data('Ronda',d.run):'')+
  (validText(d.mode)?data('Modalidad',d.mode):'')+
  (validText(d.task)?data('Tarea',d.task):'')+
  (validText(d.label)?data('Campo',d.label):'')+
  (validText(d.page)?data('Página',d.page):'')+
  (validText(d.revision)?data('Revisión del material al abrir',d.revision):'')+
  (validText(d.material_revision)?data('Fecha de la edición',at(d.material_revision)):'')+
  (validText(d.source)?data('Origen',d.source):'')+
  (validText(r.version)?data('Versión del recurso',r.version):'')+
  data('Registro en el aula',at(r.created_at))+
  data('Sesión y orden',join([r.session_id,r.seq]))+data('Identificador',r.id);
 return '<li class="hrv-event '+type+'"><div class="hrv-cap"><strong>'+E(kinds.get(r.kind)||r.kind)+'</strong><time>'+E(at(r.occurred_at))+'</time></div>'+
  (details?'<p class="hrv-small">'+E(details)+'</p>':'')+
  (d.question&&d.question!==q?data('Enunciado de este paso',d.question):'')+
  (past&&present?compare(past,present):past+present)+(validText(d.selection)?data('Opción seleccionada',d.selection):'')+support+
  (validText(d.feedback)?data('Feedback recibido',d.feedback,'note'):'')+
  (!support&&aid(r)?'<p class="hrv-small">Se registró la consulta sin el texto de la ayuda.</p>':'')+
  '<details class="hrv-extra"><summary>Información del registro'+(d.criteria?' y criterios':'')+'</summary>'+extra+'</details></li>'
}
function timeline(arr,more,heading){
 const rows=arr.map(r=>({...r,detail:r.detail||{}})), attempts=rows.filter(answerEvent), assists=rows.filter(aid);
 const first=attempts[0],last=attempts.at(-1),q=heading.question;
 let html='<div class="hrv-context"><b>'+E(q||heading.exercise_key)+'</b><p class="hrv-small">'+E(join(['Ejercicio '+heading.exercise_key,heading.version?'Versión '+heading.version:'','Horas de Madrid']))+'</p></div>';
 if(rows.some(r=>['controls','controles-documento','recordCheck','recordAttempt'].includes(r.detail.source)))html+='<p class="hrv-small">Registro automático. Puede faltar información si el recurso utiliza controles propios o muestra la corrección fuera de la pregunta.</p>';
 if(rows.some(r=>r.detail.source==='anotacion-del-alumno'))html+='<p class="hrv-small">Anotación manual del alumno. Las respuestas y ayudas se han escrito en el aula. La herramienta externa o el trabajo en papel quedan fuera del registro automático.</p>';
 if(rows.some(r=>/papel/i.test(String(r.detail.mode||''))))html+='<p class="hrv-small">En modo papel solo figuran las consultas y las valoraciones que se anotaron en pantalla.</p>';
 if(!rows.length)return html+'<p>Sin acciones para este ejercicio en las fechas indicadas.</p>';
 if(more)html+='<p class="ta310note">Historial parcial. Carga los pasos siguientes para ver la evolución completa del periodo.</p>';
 if(attempts.length>1&&new Set(attempts.map(r=>r.detail.variant).filter(Boolean)).size<=1){
  const caption=r=>E(join([kinds.get(r.kind),at(r.occurred_at),statusLabel(r.detail.status),guidance(r)]));
  html+='<h4>Comparación del periodo</h4>'+compare(
   '<section>'+data(first.detail.source==='anotacion-del-alumno'?'Primera respuesta anotada':'Primera respuesta comprobada',first.detail.answer)+'<p class="hrv-small">'+caption(first)+'</p></section>',
   '<section>'+data(more?'Última comprobación cargada':last.detail.source==='anotacion-del-alumno'?'Última respuesta anotada':'Última respuesta comprobada',last.detail.answer)+'<p class="hrv-small">'+caption(last)+'</p></section>'
  )
 }
 if(assists.length){
  html+='<details class="hrv-help" open><summary>Antes y después de las ayudas · '+assists.length+'</summary>';
  for(const a of assists){
   const after=[];
   for(let j=rows.indexOf(a)+1;j<rows.length;j++){
    const n=rows[j];
    if(aid(n)||n.kind==='reset'||(a.detail.variant&&n.detail.variant&&a.detail.variant!==n.detail.variant))break;
    if(answered(n))after.push(n)
   }
   const next=after.find(answerEvent)||after[0];
   const before=own(a.detail,'answer')?a.detail.answer:a.detail.previous;
   html+='<section class="hrv-assist"><p><b>'+E(kinds.get(a.kind))+'</b> · '+E(at(a.occurred_at))+'</p>'+
    (typeof a.detail.help!=='boolean'&&validText(a.detail.help)?data('Texto mostrado',a.detail.help,'support'):'')+
    compare(data('Al consultar',before),next?data((answerEvent(next)?'Siguiente respuesta revisada':'Siguiente cambio registrado')+' · '+at(next.occurred_at),next.detail.answer):'<p class="hrv-small">'+(more?'Consulta los pasos siguientes.':'Sin respuesta posterior registrada en este tramo.')+'</p>')+'</section>';
  }
  html+='</details>'
 }
 html+='<h4>Secuencia de acciones · '+rows.length+'</h4><ol class="hrv-line">'+rows.map(r=>record(r,q)).join('')+'</ol>';
 return html
}
function css(){
 if(document.getElementById('tribeca-history-style'))return;
 const s=document.createElement('style');s.id='tribeca-history-style';
 s.textContent=`
 .ta310 .hrv{min-width:0;font:inherit;line-height:1.48}
 .ta310 .hrv h3{margin:0;font-size:1.08rem}
 .ta310 .hrv h4{font-size:1.03rem;color:inherit;margin:18px 0 9px}
 .ta310 .hrv-tools{display:flex;align-items:end;gap:8px;flex-wrap:wrap;margin:10px 0;padding:0 0 14px;border-bottom:1px solid var(--line)}
 .ta310 .hrv-tools label{flex:1 1 152px;display:grid;gap:3px;font-size:13px}
 .ta310 .hrv-tools input,.ta310 .hrv-tools select{font-size:16px;width:100%;margin:0}
 .ta310 .hrv .hrv-primary{background:var(--blue);color:white;font-weight:600;border:1px solid var(--blue)}
 .ta310.dark .hrv .hrv-primary{color:#17243a}
 .ta310 .hrv-cap{display:flex;gap:7px 12px;align-items:center;justify-content:space-between;flex-wrap:wrap}
 .ta310 .hrv time,.ta310 .hrv-small{display:block;color:inherit;font-size:.86rem;opacity:.85}
 .ta310 .hrv time{font-variant-numeric:tabular-nums}
 .ta310 .hrv .hrv-small{margin:3px 0 5px}
 .ta310 .hrv .hrv-index{border:0;border-bottom:1px solid var(--line)}
 .ta310 .hrv .hrv-index>summary{display:flex;align-items:center;gap:12px;padding:14px 0;list-style:none;color:inherit;line-height:1.4}
 .ta310 .hrv .hrv-index>summary::-webkit-details-marker{display:none}
 .ta310 .hrv .hrv-index>summary::after{flex:none;content:'+';color:var(--blue);font-size:1.3rem}
 .ta310 .hrv .hrv-index[open]>summary::after{content:'−'}
 .ta310 .hrv .hrv-index[open]>summary{color:inherit}
 .ta310 .hrv .hrv-index[open]>summary .hrv-q{display:none}
 .ta310 .hrv .hrv-index[open]>summary strong{color:var(--teal)}
 .ta310 .hrv-tools select,.ta310 .ta310tools select{height:44px;line-height:1.25;padding-block:3px}
 .ta310 .ta310tools input[type=date]{height:44px;padding-block:3px}
 .ta310 .hrv-tools select,.ta310 .hrv-tools input,.ta310 .ta310tools select,.ta310 .ta310tools input{box-sizing:border-box}
 .ta310 .hrv .hrv-index[open]>.hrv-small{display:none}
 .ta310 .hrv-index>summary>span{display:block;flex:1}
 .ta310 .hrv-index>summary strong{font-size:1.01rem}
 .ta310 .hrv-q{display:-webkit-box;overflow:hidden;-webkit-line-clamp:2;-webkit-box-orient:vertical;word-break:normal;font-size:.96rem}
 .ta310 .hrv-context{background:#8492ac13;padding:12px;border-radius:8px;margin:6px 0}
 .ta310 .hrv .hrv-compare{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr));gap:8px}
 .ta310 .hrv-compare>div,.ta310 .hrv-compare>section{min-width:0}
 .ta310 .hrv .hrv-data{margin:6px 0;padding:9px 12px;background:#8395b512;border-left:3px solid var(--line);border-radius:0 7px 7px 0}
 .ta310 .hrv-data>b{font-size:.87rem;font-weight:650;display:block;margin-bottom:3px}
 .ta310 .hrv .hrv-literal,.ta310 .hrv .hrv-literal *{white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;hyphens:none;text-transform:none;text-align:left;user-select:text;max-width:100%}
 .ta310 .hrv-literal dt,.ta310 .hrv-literal dd,.ta310 .hrv-literal dl{display:block;margin:0;padding:0}
 .ta310 .hrv-literal ol{padding-left:22px;margin:0}
 .ta310 .hrv-literal dt{font-size:.84rem;margin:5px 0 2px;opacity:.86}
 .ta310 .hrv .hrv-data.support{border-color:var(--purple);background:#8c62c015}
 .ta310 .hrv .hrv-data.note{border-color:var(--blue);background:#467ad514}
 .ta310 .hrv .hrv-help>summary{font-weight:650;color:var(--purple);padding:11px 0}
 .ta310 .hrv-assist{padding:6px 0 12px}
 .ta310 .hrv .hrv-line{display:block;list-style:none;padding:0 0 0 5px;margin:12px 0}
 .ta310 .hrv .hrv-event{display:block;position:relative;margin:0;padding:0 0 15px 16px;border-left:1px solid var(--line);--event:var(--blue)}
 .ta310 .hrv-event:before{content:'';position:absolute;top:7px;left:-5px;width:9px;height:9px;border-radius:50%;background:var(--event)}
 .ta310 .hrv .hrv-event.adjust{--event:var(--gold)}
 .ta310 .hrv .hrv-event.support{--event:var(--purple)}
 .ta310 .hrv .hrv-event.success{--event:var(--teal)}
 .ta310 .hrv-event>.hrv-cap>strong{color:var(--event)}
 .ta310 .hrv .hrv-extra{border:none;font-size:.85rem}
 .ta310 .hrv .hrv-extra summary{font-size:.85rem;line-height:1.4}
 .ta310 .hrv button{margin:4px 0}
 .ta310 .hrv-tools button{margin:0}
 .ta310 .hrv [role=alert]{padding:10px 0;color:var(--gold)}
 .ta310 .hrv .hrv-archive{margin-top:22px;border-top:1px solid var(--line)}
 .ta310 .hrv input:focus-visible,.ta310 .hrv select:focus-visible{outline:3px solid var(--blue);outline-offset:3px}
 @media(max-width:500px){
 .ta310 .hrv-tools label{flex-basis:130px}
 .ta310 .hrv .hrv-compare{display:block}
 .ta310 .hrv .hrv-event{padding-left:10px}
 .ta310 .hrv .hrv-index>summary{gap:4px}
 .ta310 .hrv .hrv-data{padding:8px}
 .ta310switch button[data-310tab]{font-size:.94rem;padding:8px}
 }`;
 document.head.append(s)
}
function mount({body,active,owner,opt,filters,name,group,selectPerson}){
 if(!active())return;
 css();
 const app=window.TribecaAuth,db=app.client,root=document.createElement('section');
 root.className='hrv';root.setAttribute('aria-label','Respuestas por ejercicio');
 const alive=()=>active()&&root.isConnected&&body.contains(root)&&window.TribecaAuth?.client===db&&window.TribecaAuth?.profile?.id===owner&&window.TribecaAuth.profile.role==='teacher';
 const people=new Map((app.data?.students||[]).map(p=>[String(p.id),p])),materials=new Map((app.data?.materials||[]).map(m=>[String(m.id),m]));
 const student=id=>people.has(id)?name(people.get(id)):'Perfil '+String(id||'').slice(0,8);
 const cohort=opt.group?[...people.values()].filter(p=>group(p)===opt.group).map(p=>p.id):null;
 const input=(key,title,placeholder)=>'<label>'+title+'<input autocomplete="off" type="search" maxlength="96" data-hrv="'+key+'" placeholder="'+placeholder+'" value="'+E(filters[key])+'"></label>';
 
 body.append(root);
 root.innerHTML='<form class="hrv-tools">'+input('unit','Unidad','Ej. Tema 20')+input('title','Recurso','Título o parte')+input('question','Pregunta','Texto del enunciado')+
 '<label>Acción<select data-hrv="kind"><option value="">Todas</option>'+[...kinds].map(([k,v])=>'<option value="'+k+'" '+(filters.kind===k?'selected':'')+'>'+v+'</option>').join('')+
 '</select></label><button class="hrv-primary" type="submit">Buscar</button></form>'+
 '<p class="hrv-small">Abre una pregunta para comparar respuestas y consultar las ayudas y los comentarios que se mostraron. Cada borrador refleja lo escrito en el momento de guardarlo. La ficha reúne la secuencia del periodo, aunque busques una acción concreta.</p>'+
 '<div class="hrv-cap"><h3>Por estudiante y pregunta</h3><span data-count class="hrv-small" role="status"></span></div>'+
 '<div data-results></div><div data-pages></div>'+
 (opt.person?'<details class="hrv-archive"><summary>Comprobaciones de los registros de sesiones</summary><p class="ta310note">Aquí se aplican los filtros de alumno, periodo y asignatura. Pueden repetirse acciones del historial. Algunos recursos anteriores solo conservan textos parciales y el resultado.</p><div data-old></div><div data-oldpage></div></details>':'<p class="hrv-small">Selecciona un alumno para consultar también las comprobaciones guardadas en las sesiones.</p>');
 const el=s=>root.querySelector(s), form=el('form'), count=el('[data-count]'), results=el('[data-results]'),pages=el('[data-pages]');
 const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(alive())fn()};return b};
 function failure(box,retry){
  box.innerHTML='<p role="alert">No se pudo consultar este tramo. Los datos pueden estar incompletos.</p>';box.append(button('Volver a intentar',retry))
 }
 function paginate(box,retry,more,label){
  box.replaceChildren();if(more)box.append(button(label,retry))
 }
 const busy=box=>{box.innerHTML='<p class="hrv-small" role="status">Consultando…</p>'};
 const page=(query,start)=>query.range(start,start+PAGE);
 const scope=(query,filter)=>{
  let q=interval(query,'occurred_at',opt);
  if(opt.person)q=q.eq('user_id',opt.person);
  else if(cohort)q=q.in('user_id',cohort);
  if(opt.subject)q=q.eq('detail->>subject',opt.subject);
  if(filter.kind)q=q.eq('kind',filter.kind);
  for(const key of ['title','unit','question'])if(filter[key]){
   q=q.ilike('detail->>'+key,'%'+filter[key].replace(/[\\%_]/g,'\\$&')+'%')
  }
  return q
 };
 function openQuestion(d,row){
  const area=d.querySelector('[data-events]'),controls=d.querySelector('[data-buttons]');
  const visible=()=>alive()&&d.isConnected&&results.contains(d);
  let entries=[],offset=0;
  async function next(){
   if(!visible())return;
   busy(controls);
   try{
    let q=interval(db.from(TABLE).select(eventFields),'occurred_at',opt)
     .eq('user_id',row.user_id).eq('material_id',row.material_id).eq('exercise_key',row.exercise_key);
    q=row.version==null?q.is('version',null):q.eq('version',row.version);
    const res=await page(q.order('occurred_at').order('seq').order('id'),offset);
    if(!visible())return;
    if(res.error||!Array.isArray(res.data))throw Error();
    const arr=res.data.slice(0,PAGE),more=res.data.length>PAGE;
    const saved=new Set(entries.map(r=>r.id));
    const prior=area.querySelectorAll('.hrv-event').length;
    const open=Array.from(area.querySelectorAll('details.hrv-extra')).map(d=>d.open);
    const help=area.querySelector('.hrv-help')?.open;
    entries.push(...arr.filter(r=>!saved.has(r.id)));offset+=arr.length;
    area.innerHTML=timeline(entries,more,row);
    const assists=area.querySelector('.hrv-help');if(assists&&help===false)assists.open=false;
    area.querySelectorAll('details.hrv-extra').forEach((d,i)=>d.open=!!open[i]);
    paginate(controls,next,more,'Ver acciones siguientes');
    if(prior&&d.open){
     const n=area.querySelectorAll('.hrv-event')[prior];if(n){n.tabIndex=-1;n.focus({preventScroll:true});n.scrollIntoView({block:'start'})}
    }
   }catch{if(visible())failure(controls,next)}
  }
  next()
 }
 let queryId=0;
 function load(){
  if(!alive())return;
  const token=++queryId, index=new Map(),filter={...filters};
  const visible=()=>alive()&&token===queryId;
  let offset=0;
  results.replaceChildren();count.textContent='';
  async function next(){
   if(!visible())return;
   busy(pages);
   try{
    const excluded=cohort&&(!cohort.length||opt.person&&!cohort.includes(opt.person));
    const res=excluded?{data:[]}:await page(scope(db.from(TABLE).select(indexFields),filter)
     .order('occurred_at',{ascending:false}).order('seq',{ascending:false}).order('id',{ascending:false}),offset);
    if(!visible())return;
    if(res.error||!Array.isArray(res.data))throw Error();
    const more=res.data.length>PAGE,rows=res.data.slice(0,PAGE);
    offset+=rows.length;
    let first=null;
    for(const row of rows){
      const k=JSON.stringify([row.user_id,row.material_id,row.exercise_key,row.version]);
      if(index.has(k))continue;
      const d=document.createElement('details'),m=materials.get(row.material_id)||{};
      d.className='hrv-index';
      const n=student(row.user_id);
      const context=join([row.subject||m.subject,row.unit||m.unit_title,row.title||m.title]);
      d.innerHTML='<summary><span><span class="hrv-cap"><strong>'+E(n)+'</strong><time>'+E(at(row.occurred_at))+'</time></span>'+
       '<span class="hrv-small">'+E(context)+'</span><span class="hrv-q">'+E(row.question||'Ejercicio '+row.exercise_key)+'</span>'+
       '<span class="hrv-small">'+E(join([kinds.get(row.kind)||row.kind,row.version?'Versión '+row.version:'']))+'</span></span></summary>'+
       '<div data-events></div><div data-buttons></div>';
      if(!opt.person&&people.has(row.user_id))d.append(button('Ver solo a '+n,()=>selectPerson(row.user_id)));
      d.ontoggle=()=>{if(d.open&&visible()&&!d.dataset.loaded){d.dataset.loaded='1';openQuestion(d,row)}};
      index.set(k,d);results.append(d);first=first||d
    }
    count.textContent=index.size+(index.size===1?' ficha':' fichas')+(more?' · Hay más acciones':'')+' · Más recientes primero';
    if(!index.size)results.innerHTML='<p class="ta310note">No hay respuestas detalladas con estos filtros. Puedes ampliar las fechas o revisar las comprobaciones de sesiones anteriores.</p>';
    paginate(pages,next,more,'Consultar acciones anteriores');
    if(!first&&more)pages.insertAdjacentHTML('afterbegin','<p class="hrv-small">Estas acciones corresponden a preguntas ya incluidas. Cada ficha permite consultar toda su secuencia.</p>');
    if(offset>PAGE&&first)first.querySelector('summary').focus({preventScroll:true})
   }catch{if(visible())failure(pages,next)}
  }
  next()
 }
 form.onsubmit=e=>{
  e.preventDefault();if(!alive())return;
  for(const x of form.querySelectorAll('[data-hrv]'))filters[x.dataset.hrv]=clean(x.value);
  load()
 };
 const archive=el('.hrv-archive');
 if(archive){
  let started=false,offset=0;
  const body=el('[data-old]'),controls=el('[data-oldpage]');
  async function older(){
   if(!alive())return;
   busy(controls);
   try{
    let q=interval(db.from('tribeca_study_intervals').select('id,user_id,material_id,ended_at,checks'),'ended_at',opt).eq('user_id',opt.person).not('checks','eq','[]').order('ended_at',{ascending:false}).order('id');
    const res=await page(q,offset);
    if(!alive())return;
    if(res.error||!Array.isArray(res.data))throw Error();
    const rows=res.data.slice(0,PAGE);
    offset+=rows.length;
    let html='';
    for(const r of rows){
     const m=materials.get(r.material_id)||{};
     if(opt.subject&&opt.subject!==m.subject)continue;
     for(const c of (Array.isArray(r.checks)?r.checks:[]).slice().reverse()){
      if(!c||typeof c!=='object')continue;
      html+='<details><summary>'+E(join([at(Number.isFinite(c.at)?new Date(c.at):r.ended_at),m.title,c.question||c.k,statusLabel(c.status)]))+'</summary>'+
       (validText(c.answer)?data('Respuesta guardada',c.answer):'<p>Sin texto de respuesta registrado.</p>')+
       (validText(c.expected)?data('Referencia guardada',c.expected):'')+
       (c.help===true?'<p>Se registró el uso de ayuda.</p>':'')+'</details>'
     }
    }
    if(!offset)html='<p>Sin comprobaciones de sesiones en este periodo.</p>';
    else if(!html)html='<p>Sin coincidencias en este tramo.</p>';
    body.insertAdjacentHTML('beforeend',html);paginate(controls,older,res.data.length>PAGE,'Ver comprobaciones anteriores')
   }catch{if(alive())failure(controls,older)}
  }
  archive.ontoggle=()=>{if(archive.open&&!started){started=true;older()}}
 }
 load()
}
window.TribecaHistorialDocente=Object.freeze({mount})
})();
