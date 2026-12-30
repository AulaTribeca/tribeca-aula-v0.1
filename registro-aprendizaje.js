/* Tribeca Aula · Evidencias de aprendizaje. Independientes del porcentaje y las notas. */
(()=>{
'use strict';
if(window.TribecaLearningAudit)return;
let live=null;
const AUTH=()=>window.TribecaAuth||live;
const valid=x=>typeof x==='string'&&/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(x);
function current(){
 const auth=AUTH(),p=auth?.profile;
 return p?.role==='student'&&p.active!==false&&!p.archived&&valid(p.id)&&(!auth.user?.id||p.id===auth.user.id)?p.id:null
}
const prefix='tribeca-history-v335:',uidKey=u=>prefix+u+':',key=r=>uidKey(r.user_id)+r.id;
const queue=new Map(),memory=new Set(),failed=new Map(),sessions=new WeakMap(),oversize=new Set();
const kinds=new Set(['draft','selection','hint','solution','check','review','retry','submit','feedback','reset']);
const fields=['question','answer','previous','feedback','help','assisted','status','expected','attempt','variant','criteria','source','page','revision','mode','scoring','selection','label','task','run','locale'];
const uuid=()=>crypto.randomUUID();
const size=s=>new TextEncoder().encode(s).length;
let busy,delay,timer,loadedUser=null,waitTime=900;
const pending=u=>[...queue.values()].filter(r=>r.user_id===u);
const materialRevision=mid=>String(AUTH()?.data?.materials?.find(m=>m.id===mid)?.updated_at||'');
function announce(){
 const host=document.getElementById('ta267MaterialViewer'),uid=current();
 if(!host||!uid)return;
 const m=host.dataset.materialId,rows=pending(uid).filter(r=>r.material_id===m);
 const flag=oversize.has(uid+':'+m)||rows.some(r=>memory.has(r.id));
 const error=rows.some(r=>failed.has(r.id))||(!navigator.onLine&&rows.length);
 let status=host.querySelector('[data-history335]');
 if(!status){
  const area=host.querySelector('.ta267-viewer-head>div')||host.querySelector('[data-sync331]')?.parentElement;
  if(!area)return;
  status=document.createElement('div');status.dataset.history335='';status.style.cssText='font-size:12px;line-height:1.28;white-space:normal;overflow-wrap:anywhere;max-width:100%';
  area.append(status)
 }
 const warning=flag?'Hay respuestas sin registrar. Mantén abierta la actividad.':error?'Historial pendiente de sincronización.':rows.length?'Guardando historial…':host.querySelector('[data-sheet336]')?'Tu profesora verá lo que anotes en el aula.':'Tu profesora puede revisar tus respuestas, borradores y ayudas.';
 if(warning===status.dataset.value)return;
 status.dataset.value=warning;status.textContent=warning;
 if(error||flag){
  const b=document.createElement('button');b.type='button';b.textContent='Reintentar';
  b.style.cssText='font:inherit;text-decoration:underline;border:0;background:none;color:inherit;padding:5px';
  b.onclick=()=>{waitTime=900;flush()};status.append(b)
 }
}
function remember(r){
 try{localStorage.setItem(key(r),JSON.stringify(r));memory.delete(r.id)}catch{memory.add(r.id)}
}
function forget(r){
 try{localStorage.removeItem(key(r))}catch{}
 queue.delete(r.id);memory.delete(r.id);failed.delete(r.id)
}
function resume(){
 const u=current();if(!u)return;
 if(loadedUser!==u){
  loadedUser=u;
  try{
   for(let j=0;j<localStorage.length;j++){
    const name=localStorage.key(j);if(!name?.startsWith(uidKey(u)))continue;
    try{
     const r=JSON.parse(localStorage.getItem(name));
     if(r?.user_id===u&&valid(r.id)&&valid(r.material_id)&&name===key(r)&&!queue.has(r.id))queue.set(r.id,r)
    }catch{}
   }
  }catch{}
 }
 announce();
 if(pending(u).length)return flush()
}
async function send(rows,u){
 const db=AUTH()?.client;if(!db||!rows.length||current()!==u)return false;
 try{
  const {error,data}=await db.rpc('tribeca_append_learning_events_v1',{p_events:rows});
  if(error){
    if(rows.length>1&&['42501','23503','23514','22023','22P02','22001','22008'].includes(error.code)){
     const half=Math.floor(rows.length/2);
     const left=await send(rows.slice(0,half),u),right=await send(rows.slice(half),u);return left&&right;
    }
    throw error
  }
  if(!Number.isInteger(data)||data<0||data>rows.length)throw Error('missing acknowledgment');
  for(const r of rows)forget(r);
  return true;
 }catch{
  for(const r of rows)failed.set(r.id,Date.now());
  return false
 }
}
async function pump(u){
 if(!u||!AUTH()?.client||!navigator.onLine)return;
 const ordered=pending(u).sort((a,b)=>(Number(failed.has(a.id))-Number(failed.has(b.id)))||a.occurred_at.localeCompare(b.occurred_at)||a.seq-b.seq);
 let ok=true;
 while(ordered.length&&current()===u&&navigator.onLine){
  let bytes=0,rows=[];
  while(ordered.length&&rows.length<20){
   const r=ordered[0],n=size(JSON.stringify(r));
   if(bytes+n>950000&&rows.length)break;
   if(memory.has(r.id))remember(r);
   rows.push(ordered.shift());bytes+=n
  }
  if(!await send(rows,u)){ok=false;break}
 }
 waitTime=ok?900:Math.min(60000,waitTime*2)
}
function flush(){
 clearTimeout(delay);delay=null;clearTimeout(timer);
 if(busy)return busy.then(()=>{if(current()&&pending(current()).some(r=>!failed.has(r.id))&&AUTH()?.client&&navigator.onLine)return flush()});
 const u=current();if(!u||!pending(u).length)return Promise.resolve();
 busy=pump(u).finally(()=>{
  busy=null;announce();
  if(current()&&pending(current()).length&&navigator.onLine&&AUTH()?.client)timer=setTimeout(flush,waitTime);
 });return busy
}
function record(target,u,mid,message,page){
 if(!target||!u||u!==current()||!valid(mid)||!message||!kinds.has(message.kind))return;
 const exercise=String(message.key??'').trim();
 if(!exercise||exercise.length>300)return;
 let ses=sessions.get(target);
 if(!ses||ses.uid!==u||ses.mid!==mid){
  ses={uid:u,mid,id:uuid(),n:0,last:0,version:materialRevision(mid)};
  sessions.set(target,ses)
 }
 try{
  const safe={};
  for(const f of fields)if(Object.prototype.hasOwnProperty.call(message,f)&&message[f]!==undefined)safe[f]=message[f];
  const ver=String(message.version||ses.version||'aula-335');
  if(ses.version)safe.revision=ses.version;
  if(page)safe.page=page;
  const raw=JSON.stringify(safe);
  if(size(raw)>220000||ver.length>256)throw Error('detail too large');
  const occurred=Date.now();
  // En un mismo milisegundo la secuencia del recurso fija el orden.
  const row={id:uuid(),user_id:u,material_id:mid,session_id:ses.id,seq:++ses.n,occurred_at:new Date(occurred).toISOString(),kind:message.kind,exercise_key:exercise,version:ver,detail:JSON.parse(raw)};
  queue.set(row.id,row);remember(row);announce();
  if(!delay)delay=setTimeout(()=>{delay=null;flush()},270);
 }catch{oversize.add(u+':'+mid);announce()}
}
window.addEventListener('message',ev=>{
 const m=ev.data,u=current();if(!u||m?.type!=='TRIBECA_EVIDENCE_335'||m.owner!==u||!valid(m.materialId))return;
 const f=[...document.querySelectorAll('iframe[data-tribeca-progress-material]')].find(x=>x.contentWindow===ev.source&&x.dataset.tribecaProgressMaterial===m.materialId);
 if(!f)return;
 record(f,u,m.materialId,m.event,f.dataset.tribecaProgressPage)
});
function frame(api,mid,uid,initial,capture,version,adapters){
 'use strict';
 let observer;
 function emit(event){
  if(event&&typeof event==='object')parent.postMessage({type:'TRIBECA_EVIDENCE_335',owner:uid,materialId:mid,event},'*')
 }
 const dedicated=()=>document.documentElement?.dataset.tribecaAudit==='explicit';
 const sharedVersion=()=>String(version==='aula-335'?(initial?.version||document.documentElement.dataset.version||version):version);
 api.recordEvent=emit;
 // Se mantiene el canal antiguo de indicadores del panel, sin rebajar la precisión del nuevo.
 const old=api.recordAttempt;
 api.recordAttempt=function(event){
  old?.call(api,event);if(dedicated()||!event?.key)return;
  observer?.attempt(event);if(observer?.managed)return;
  let e={kind:event.status==='shown'?'solution':'check',assisted:event.help===true,...event,source:event.source||'recordAttempt'};
  if(typeof e.help==='boolean')delete e.help;
  if(e.version)e.variant=e.variant||('Versión declarada '+String(e.version));e.version=sharedVersion();
  emit(e)
 };
 const oldCheck=api.recordCheck;
 if(oldCheck)api.recordCheck=function(k,status,help){
   oldCheck.call(api,k,status,help);
   if(dedicated())return;
   if(observer?.managed){observer.checked?.(k,status,help);return}
   
   queueMicrotask(()=>{
    const a=window.TribecaResourceState.currentActivity?.()||initial;
    const value=a?.answers?.[k];
    const v=a?.sheetV1?.practice?.[String(k).split('-')[0]];
    const prompt=v?.task?.steps?.[+String(k).split('-')[1]]?.q;
    if(value!=null){observer?.attempt({key:k});emit({kind:'check',key:k,status,question:prompt,answer:value,assisted:!!help,version:sharedVersion(),source:'recordCheck'})}
   })
 };
 function mount(){
  if(dedicated()||observer)return;
  try{adapters.confirm?.()}catch{}
  const opts={initial,version:sharedVersion()},tracked=[];
  // Contadores de reanudación, separados de las respuestas y del estado evaluable.
  const key='ta336:events:'+opts.version;
  const meta=new Map();
  try{for(const entry of JSON.parse(localStorage.getItem(key)||'[]'))if(Array.isArray(entry)&&entry.length===2)meta.set(...entry)}catch{}
  const evidence=e=>{
   if(!e?.key)return;
   const it=meta.get(e.key)||{n:0,help:false};
   const exam=['check','submit','review'].includes(e.kind);
   if(it.help)e={...e,assisted:true};
   if(exam){
    it.n=Math.max(it.n+1,Number(e.attempt)||0);
    e={...e,attempt:it.n}
   }
   if(e.kind==='solution'||e.kind==='hint'||e.assisted===true)it.help=true;
   if(e.kind==='reset')it.n=0;
   if(exam||it.help||e.kind==='reset'){
    meta.set(e.key,it);
    if(meta.size>1500)meta.delete(meta.keys().next().value);
    if(e.kind!=='draft')try{localStorage.setItem(key,JSON.stringify([...meta]))}catch{}
   }
   emit(e)
  };
  for(const name of ['hist','arte','latin','mates','english','sintaxis','atomos','grafica','repaso','guia','juegos','social','extra','lab','directo','practica']){
   if(!adapters[name])continue;
   try{const item=adapters[name](document,evidence,opts);if(item){tracked.push(item);break}}catch{}
  }
  if(adapters.desk)try{const desk=adapters.desk(document,evidence,opts);if(desk)tracked.push(desk)}catch{}
  if(tracked.length){
   observer={managed:tracked.some(t=>t.managed),checked(k,status,help){for(const i of tracked)try{i.checked?.(k,status,help)}catch{}},attempt(event){for(const i of tracked)i.attempt?.(event)},flush(){for(const item of tracked)try{item.flush()}catch{}},destroy(){for(const item of tracked)try{item.destroy()}catch{}}};
  }else if(capture)try{observer=capture(document,emit,opts)}catch{}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
 const done=()=>observer?.flush();
 window.addEventListener('message',e=>{if(e.source===parent&&e.data?.type==='TRIBECA_RESOURCE_PROGRESS_FLUSH'&&String(e.data.materialId)===mid)done()});
 window.addEventListener('pagehide',done);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)done()})
}
function source(mid){
 const capture=typeof captureTribecaActivity==='function'?captureTribecaActivity.toString():'null';
 const library=window.TribecaReviewAdapters||{};
 const subject=AUTH()?.data?.materials?.find(m=>m.id===mid)?.subject||'';
 const known={'Historia de España':['hist','desk'],'Historia da Arte':['arte','desk'],'Historia da Filosofía':['hist','desk'],'Latín II':['latin']};
 const common={'Matemáticas':['mates'],'English':['english','extra','directo'],'Lengua Castellana y Literatura':['sintaxis'],'Física e Química':['atomos','lab'],'Tecnología':['lab'],'Tecnología y Digitalización':['lab'],'Ciencias Sociais':['social'],'Xeografía e Historia':['social'],'Filosofía':['social']};
 const names=known[subject]||(common[subject]?[...common[subject],'practica']:null)||(!subject?Object.keys(library).filter(x=>!['nativo','hoja'].includes(x)):['mates','english','atomos','sintaxis','social','extra','lab','directo','practica']);
 const additions={'Matemáticas':['grafica'],'Xeografía e Historia':['grafica','guia'],'Ciencias Sociais':['grafica','guia'],'English':['juegos','repaso','guia'],'Tecnología':['repaso','guia'],'Tecnología y Digitalización':['repaso','guia'],'Lengua Castellana y Literatura':['guia']};
 for(const n of additions[subject]||(!known[subject]&&!common[subject]?['grafica','repaso','guia','juegos']:[]))if(!names.includes(n))names.push(n);
 if(!names.includes("confirm"))names.push("confirm");
 const body=names.filter(name=>typeof library[name]==='function').map(name=>name+':('+library[name].toString()+')').join(',\n');
 return '('+frame.toString()+')(window.TribecaResourceState,MID,UID,INITIAL.activity,('+capture+'),'+JSON.stringify(materialRevision(mid)||'aula-335')+',{'+body+'});'
}
function bind(root,mid,initial){
 const u=current();if(!u||typeof captureTribecaActivity!=='function')return;
 const deliver=e=>{if(root.isConnected)record(root,u,mid,e)};
 const opts={initial,version:materialRevision(mid)||'native-335'};
 try{const handler=window.TribecaReviewAdapters?.nativo?.(root,deliver,opts);if(handler)return handler}catch{}
 try{return captureTribecaActivity(root,deliver,opts)}catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()});
window.addEventListener('online',()=>{waitTime=900;flush()});
window.addEventListener('pagehide',flush);
function attach(){
 const host=document.getElementById('ta267MaterialViewer'),uid=current();if(!uid||!host)return;
 const mid=host.dataset.materialId,mat=AUTH()?.data?.materials?.find(m=>m.id===mid);
 try{window.TribecaReviewAdapters?.hoja?.(host,mat,e=>record(host,uid,mid,e),()=>current()===uid&&host.dataset.materialId===mid,()=>pending(uid).some(r=>r.material_id===mid))}catch{}
 announce()
}
function livePage(frame,client,user,mid,html){
 if(window.TribecaAuth||live||!valid(user)||!valid(mid)||!client?.rpc||!frame||!frame.hasAttribute('sandbox'))return html;
 live={profile:{id:user,role:'student'},user:{id:user},data:{materials:[{id:mid,subject:'English'}]},client};
 client.auth.onAuthStateChange((_event,session)=>{if(session?.user?.id!==user)live=null});
 frame.dataset.tribecaProgressMaterial=mid;
 resume();
 const fn=window.TribecaReviewAdapters?.directo;
 if(!fn)return html;
 const code='document.addEventListener("DOMContentLoaded",()=>('+fn.toString()+')(document,event=>parent.postMessage({type:"TRIBECA_EVIDENCE_335",event,owner:'+JSON.stringify(user)+',materialId:'+JSON.stringify(mid)+'},"*"),{version:"ronda-336"}),{once:true})';
 const script='<script>'+code+'<'+ '/script>';
 return html.replace(/<head[^>]*>/i,x=>x+script)
}
window.TribecaLearningAudit={source,bind,flush,resume,attach,livePage,pending:u=>pending(u).length||[...oversize].some(k=>k.startsWith(u+':'))};
})();
