/* Tribeca Aula · Actividad docente y tramos visibles */
(()=>{
'use strict';
if(window.__ta310)return;window.__ta310=true;
const state=()=>window.TribecaAuth, profile=()=>state()?.profile, teacher=()=>profile()?.role==='teacher', student=()=>profile()?.role==='student',db=()=>state()?.client;
const table='tribeca_study_intervals', uuid=()=>crypto.randomUUID(), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const mat=()=>document.querySelector('#ta267MaterialViewer[open]')?.dataset.materialId||null;
const valid=x=>/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(x||'');
const DAY=86400000,clock=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',second:'2-digit'}),date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}),day=x=>date.format(new Date(x)),time=x=>clock.format(new Date(x)),label=k=>new Date(k+'T12:00Z').toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Madrid'});
function duration(ms){if(ms==null)return 'Sin duración registrada';let n=Math.floor(ms/1000);return [Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(t=>String(t).padStart(2,'0')).join(':')}
function span(rows){if(!rows.length)return null;let end=0,sum=0;for(let [a,b] of rows.slice().sort((x,y)=>x[0]-y[0])){sum+=Math.max(0,b-Math.max(a,end));end=Math.max(end,b)}return sum}
let uid='',sid='',last=Date.now(),tickAt=0,part=null,busy=false,queue=[],lastMarks=new WeakMap(),lastTries=new WeakMap(),backoff=0;
function cache(){try{if(uid)sessionStorage.setItem('ta310:'+uid,JSON.stringify(queue.slice(-240)))}catch{}}
async function send(){
 if(busy||!db()||!student()||profile().id!==uid||!queue.length||!navigator.onLine||Date.now()<backoff)return;
 busy=true;let head=queue[0];
 try{let {error}=await db().from(table).insert(head);if(error&&error.code!=='23505')throw error;
 if(queue[0]===head){queue.shift();cache()}}
 catch(e){backoff=Date.now()+15000;if(['23514','22P02'].includes(e?.code)&&queue[0]===head){queue.shift();cache()}}
 finally{busy=false;if(queue.length)setTimeout(send,300)}
}
function close(t){
 if(!part)return;
 let p=part;part=null;
 if(t<p.a||t-p.a>90000)return;
 if(t-p.a<100&&!p.checks.length)return;
 queue.push({id:uuid(),user_id:p.u,session_id:p.s,material_id:p.m,started_at:new Date(p.a).toISOString(),ended_at:new Date(t).toISOString(),checks:p.checks});cache();send()
}
function track(input=false,stop=false){
 let t=Date.now(),id=student()?profile().id:'';
 if(id!==uid){close(Math.min(t,tickAt||t,last+120000));uid=id;sid='';last=t;queue=[];lastMarks=new WeakMap();lastTries=new WeakMap();if(id)try{queue=JSON.parse(sessionStorage.getItem('ta310:'+id)||'[]').filter(p=>p.user_id===id&&Date.parse(p.started_at)>t-DAY)}catch{}}
 if(!id)return;
 let m=mat();if(!valid(m))m=null;
 let visible=!stop&&!document.hidden&&document.hasFocus();
 if(part&&(t-tickAt>16000||t<tickAt))close(tickAt);
 if(part&&t>=last+120000)close(last+120000);
 if(!sid||t-last>=1800000)sid=uuid();
 if(input)last=t;
 if(part&&day(part.a)!==day(t)){let lo=part.a,hi=t;while(hi-lo>1){let mid=Math.floor((lo+hi)/2);if(day(mid)===day(lo))lo=mid;else hi=mid}close(hi);if(visible)part={a:hi,u:id,s:sid,m,checks:[]}}
 if(part&&(!visible||part.m!==m||t-part.a>=30000||part.checks.length>=70))close(t);
 if(visible&&t-last<120000&&!part)part={a:t,u:id,m,s:sid,checks:[]};
 tickAt=t;if(queue.length)send()
}
function marksOf(a){
 let out={};if(!a||typeof a!=='object')return out;
 const status=v=>({ok:'ok',correct:'ok',wrong:'wrong',form:'form','paper-ok':'paper-ok','paper-no':'paper-no',shown:'shown'})[v];
 function add(k,v,obj,source){if(!/^\d{1,4}[-:]\d{1,4}$/.test(k))return;let s=status(v);if(typeof s==='string')out[k]={status:s,help:!!(obj.aid?.[source]||obj.aidSeen?.[source]||obj.open?.[source]||obj.assisted?.[source]||obj.hints?.[source]||obj.revealed?.[source]),title:''}}
 for(let obj of [a,...Object.values(a).filter(v=>v&&typeof v==='object'&&v.marks)])for(let [k,v] of Object.entries(obj.marks||{}))add(k,v,obj,k);
 for(let [i,item] of Object.entries(a.sheetV1?.practice||{}))for(let [j,v] of Object.entries(item?.marks||{})){let k=i+'-'+j;add(k,v,item,j);if(out[k])out[k].title=String(item.task?.steps?.[+j]?.q||'').slice(0,200)}
 return out
}
const explicitFrames=new WeakSet();
const brief=(v,n)=>v==null?undefined:String(v).slice(0,n);
function triesOf(a){const source=a?.pq5?.tries||a?.tries;if(!source||typeof source!=='object')return {};return Object.fromEntries(Object.entries(source).filter(([k,v])=>/^\d{1,4}[-:]\d{1,4}$/.test(k)&&Array.isArray(v)).map(([k,v])=>[k,v.length]))}
function savedAnswer(a,k){
 if(Object.prototype.hasOwnProperty.call(a?.answers||{},k))return a.answers[k];
 for(const section of Object.values(a||{}))if(section&&typeof section==='object'&&Object.prototype.hasOwnProperty.call(section.answers||{},k))return section.answers[k];
 return undefined
}
function compatibleKey(k){return /^(?:\d{1,4}[-:]\d{1,4}|\d{1,4}_\d{1,4}b\d{1,4})$/.test(k)}
function recordCheck(mid,k,status,help,meta={}){
 if(status==='correct')status='ok';
 if(status==='incorrect')status='wrong';
 if(!student()||mid!==mat()||!valid(mid)||!compatibleKey(k)||!['ok','wrong','form','paper-ok','paper-no','shown'].includes(status)||document.hidden)return;
 track(true);let t=Date.now(),check={k,status,help:!!help,at:t};
 for(const [key,limit] of Object.entries({answer:300,expected:300,question:220,source:40,version:60})){
  const value=brief(meta[key],limit);if(value!==undefined)check[key]=value
 }
 if(Number.isFinite(meta.sourceAt)&&Math.abs(meta.sourceAt-t)<DAY)check.sourceAt=Math.round(meta.sourceAt);
 if(part&&part.m===mid){if(part.checks.length>=60||JSON.stringify(part.checks).length+JSON.stringify(check).length>12000){close(t);track(true)}if(part&&part.m===mid){part.checks.push(check);return}}
 // A valid check can arrive while iframe focus is transitioning. Do not invent study time.
 if(!sid)sid=uuid();queue.push({id:uuid(),user_id:profile().id,session_id:sid,material_id:mid,started_at:new Date(t).toISOString(),ended_at:new Date(t).toISOString(),checks:[check]});cache();send()
}
window.addEventListener('message',e=>{
 let d=e.data;if(!student()||!['TA311_BASELINE','TA311_MODE','TA311_CHECK','TA320_ATTEMPT'].includes(d?.type)||d.materialId!==mat())return;
 let f=Array.from(document.querySelectorAll('iframe[data-tribeca-progress-material]')).find(el=>el.contentWindow===e.source&&el.dataset.tribecaProgressMaterial===d.materialId);if(!f)return;
 if(d.type==='TA311_BASELINE'){if(!lastMarks.has(f))lastMarks.set(f,marksOf(d.activity));if(!lastTries.has(f))lastTries.set(f,triesOf(d.activity));return}
 if(d.type==='TA311_MODE'){explicitFrames.add(f);return}
 if(d.type==='TA320_ATTEMPT'){explicitFrames.add(f);recordCheck(d.materialId,String(d.key||''),d.status,d.help===true,d);return}
 explicitFrames.add(f);recordCheck(d.materialId,String(d.k||''),d.status,d.help===true,d)
});
function code(k){let bank=/^(\d+)_(\d+)b(\d+)$/.exec(k);if(bank)return (+bank[1]+1)+' · opción '+(+bank[2]+1)+' · pregunta '+(+bank[3]+1);let [a,b]=k.split(/[-:]/).map(Number);return (a+1)+' · '+(b<26?String.fromCharCode(97+b):b+1)}
window.addEventListener('message',e=>{
 let d=e.data;if(!student()||d?.type!=='TRIBECA_RESOURCE_PROGRESS_SAVE'||!d.materialId||d.materialId!==mat())return;
 let f=Array.from(document.querySelectorAll('iframe[data-tribeca-progress-material]')).find(el=>el.contentWindow===e.source&&el.dataset.tribecaProgressMaterial===d.materialId);if(!f)return;
 let activity=d.state?.activity,current=marksOf(activity),prev=lastMarks.get(f),currentTries=triesOf(activity),prevTries=lastTries.get(f);
 lastMarks.set(f,current);lastTries.set(f,currentTries);
 if(!explicitFrames.has(f)&&prevTries){for(const [k,count] of Object.entries(currentTries)){
  const attempts=activity?.pq5?.tries?.[k]||activity?.tries?.[k]||[];
  for(const item of attempts.slice(prevTries[k]||0,count))if(item&&typeof item.ok==='boolean')recordCheck(d.materialId,k,item.ok?'ok':'wrong',item.help===true,{answer:item.v,source:'embedded',sourceAt:Number(item.time)});
 }}
 if(explicitFrames.has(f))return;
 if(!prev)return;
 let changes=Object.entries(current).filter(([k,v])=>v.status!==prev[k]?.status);
 if(changes.length)track(true);
 for(let [k,v] of changes)recordCheck(d.materialId,k,v.status,v.help,{answer:savedAnswer(activity,k),question:v.title,source:'embedded-state'})
});
for(let ev of ['pointerdown','keydown','wheel','touchstart','input'])document.addEventListener(ev,e=>{if(e.isTrusted&&student())track(true)},{passive:true,capture:true});
window.addEventListener('message',e=>{if(e.data?.type!=='TA310_TOUCH'||!student())return;
 if(Array.from(document.querySelectorAll('#ta267MaterialViewer[open] iframe')).some(f=>f.contentWindow===e.source))track(true)
});
window.addEventListener('focus',()=>track(true));window.addEventListener('blur',()=>setTimeout(()=>track(),0));
document.addEventListener('visibilitychange',()=>track(!document.hidden));window.addEventListener('pagehide',()=>track(false,true));window.addEventListener('pageshow',()=>track(true));
setInterval(()=>track(),4000);
const style=document.createElement('style');style.textContent=[
'[data-ta276-route="newPublication"],[data-t29-new-material],[data-t82-new-material],[data-t29-tool="newPublication"],[data-tool="newPublication"]{display:none!important}',
'.ta279-analytics.ta310current>:not(.ta310):not(.ta310switch){display:none!important}',
'.ta310[hidden]{display:none!important}',
'.ta310switch,.ta310top,.ta310tools,.ta310row,.ta310legend{display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
'.ta310switch{margin:0 0 12px}.ta310switch button,.ta310 button,.ta310 select,.ta310 input{font:inherit;color:inherit;background:transparent;border:1px solid #8794aa77;border-radius:10px;min-height:44px;padding:8px 12px;max-width:100%;min-width:0}',
'.ta310switch button[aria-pressed=true],.ta310 button[aria-pressed=true]{color:white;background:#2256b6;border-color:#2256b6}',
'.ta310,.ta310switch{grid-column:1/-1;width:100%;min-width:0}.ta310{font:inherit;line-height:1.45;overflow-wrap:anywhere;--blue:#2763c4;--teal:#007863;--gold:#a34406;--purple:#7650be;--line:#8395b54a}',
'.ta310 *{box-sizing:border-box;min-width:0}.ta310 h2,.ta310 h3,.ta310 p{margin:0}.ta310 h2{font-size:clamp(20px,3vw,26px)}.ta310 h3{font-size:16px;margin:18px 0 8px}.ta310top,.ta310row{justify-content:space-between}.ta310 small,.ta310label{font-size:13px}.ta310tools{margin:12px 0}.ta310tools label{display:grid;gap:3px;flex:1 1 145px;font-size:13px}.ta310 select{width:100%;font-size:15px}.ta310 option{color:#152944;background:white}',
'.ta310kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(150px,45%),1fr));gap:12px;margin:16px 0}.ta310kpi div{padding:0 8px;border-left:3px solid var(--tone)}.ta310kpi b{display:block;font-size:clamp(17px,2.4vw,25px);font-variant-numeric:tabular-nums}',
'.ta310bars{display:grid;gap:5px;margin:10px 0}.ta310bar{display:grid;grid-template-columns:minmax(65px,1fr) 2fr auto;align-items:center;gap:9px;font-size:13px}.ta310rail{background:#8492ac20;border-radius:6px;overflow:hidden;height:10px;display:flex}.ta310rail i{background:var(--tone);display:block;height:100%}.ta310legend{font-size:12px;gap:14px}.ta310legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;background:var(--tone)}',
'.ta310 details{border:0;border-bottom:1px solid var(--line);border-radius:0;padding:0;background:transparent}.ta310 summary{cursor:pointer;min-height:44px;padding:10px 0}.ta310 summary:focus-visible,.ta310 button:focus-visible,.ta310switch button:focus-visible{outline:3px solid #408afb}.ta310 summary::marker{color:var(--blue)}.ta310time{font-variant-numeric:tabular-nums;font-size:13px}.ta310item{margin:6px 0 12px;padding-left:12px;border-left:3px solid var(--tone)}.ta310tag{font-size:13px;font-weight:650;color:var(--tone)}.ta310note{padding:10px 12px;background:#819be315;border-radius:8px;font-size:13px;margin:9px 0}.ta310 button{cursor:pointer}.ta310 [hidden]{display:none!important}',
'@media(prefers-color-scheme:dark){.ta310{--blue:#689ef6;--teal:#44c7ac;--gold:#ffaf72;--purple:#b99af7}}.ta310.dark{--blue:#8eb8ff;--teal:#63d8b8;--gold:#ffb37a;--purple:#cfafff}.ta310.light{--blue:#2256ad;--teal:#006859;--gold:#993e06;--purple:#6340a6}'
,".ta311rings{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:12px;margin:12px 0}.ta311ringcard{border:1px solid var(--line);border-radius:14px;padding:12px;min-width:0;background:#8395b50a}.ta311ringcard h3{margin:0 0 9px!important;font-size:14px!important;font-weight:750}.ta311ringbody{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.ta311circle{width:112px;height:112px;position:relative;flex:none}.ta311circle svg{width:112px;height:112px;display:block}.ta311center{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;line-height:1.15;text-align:center}.ta311center b{font-size:20px;font-variant-numeric:tabular-nums}.ta311center small{font-size:10px;max-width:76px}.ta311ringlegend{flex:1 1 130px;display:grid;gap:7px}.ta311ringlegend>div{display:grid;grid-template-columns:9px 1fr auto;align-items:center;gap:6px;font-size:12px}.ta311ringlegend i{width:9px;height:9px;border-radius:50%}.ta311ringlegend b{font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}.ta311ringlegend span{overflow-wrap:anywhere}@media(max-width:390px){.ta311ringbody{gap:8px}.ta311circle{width:100px;height:100px}.ta311circle svg{width:100px;height:100px}.ta311ringlegend{flex-basis:110px}}"
,'.ta330bar{display:grid;align-items:center;gap:12px;grid-template-columns:9em 1fr auto;margin:10px 0;font-size:15px;font-variant-numeric:tabular-nums}.ta330bar .ta310rail{height:12px}.ta330bar b{min-width:6em;text-align:end}.ta330intro{font-size:16px;margin-bottom:12px}.ta330intro strong{color:var(--gold)}.ta330caption{font-size:14px;padding-block:4px 10px}.ta310.light .ta330bar{--blue:#466b9a;--teal:#086448}.ta310.light .ta330bar .ta310rail{background:#e2ebe6}.ta310.light .ta330bar .ta310rail i{background:var(--tone)}.ta330learning{padding-block-end:6px}.ta310switch button[aria-pressed=true]{background:#103f30;color:white;border-color:#103f30}'
,'.ta310 .ta330filters>summary{font-size:14px;font-weight:600;min-height:44px;overflow-wrap:anywhere}.ta310 .ta330learning>h3,.ta310 .ta310top h2{font-family:Georgia,serif;font-weight:700;letter-spacing:-.02em}.ta310.light .ta330learning>h3,.ta310.light .ta310top h2{color:#103f30}.ta310 .ta330learning>h3{font-size:1.28rem;margin-top:14px}.ta310 .ta330intro strong{font-weight:700}.ta310 .ta330intro{font-size:15px}.ta310 .ta330learning .ta330bar,.ta310 .ta330learning summary{font-size:15px}.ta310 .ta330learning details>summary{min-height:46px}.ta310 .ta330learning summary b{font-weight:600}.ta310 .ta310top button,.ta310switch>button{min-height:44px}.ta310 .ta310tools :is(select,input){min-height:44px}.ta310 .ta330learning .ta330caption{line-height:1.45}'
,'@media (max-width:520px){.ta330bar{grid-template-columns:1fr auto;gap:5px}.ta330bar .ta310rail{grid-row:2;grid-column:1/-1}.ta310tools label{flex:1 1 43%;max-width:100%}.ta310tools :is(select,input){font-size:16px}.ta310tools label>input{width:100%}}'
,'@media (prefers-reduced-motion:no-preference){.ta330bar .ta310rail i{transform-origin:left center;animation:ta330rise 180ms ease-out}.ta310switch button{transition:background-color 140ms ease,color 140ms ease}@keyframes ta330rise{from{transform:scaleX(.95);opacity:.75}to{transform:none;opacity:1}}}'
].join('\n');document.head.append(style);

function installBridge(){
 let b=window.TribecaProgress;if(!b||b.ta310)return;
 let raw=b.injectBridgeIntoHtml;if(typeof raw!=='function')return;
 b.injectBridgeIntoHtml=function(...args){
  const html=raw.apply(this,args);if(!student()||typeof html!=='string')return html;
  return html.replace('window.TribecaResourceState={load:function(){return INITIAL.activity||null;},save:function(payload,percent){explicit={payload:payload,percent:Math.max(0,Math.min(100,Number(percent)||0))};send();}};',function(match){return match+"window.TribecaResourceState.setCheckMode=function(){parent.postMessage({type:'TA311_MODE',materialId:MID},'*')};window.TribecaResourceState.recordCheck=function(k,status,help){parent.postMessage({type:'TA311_CHECK',materialId:MID,k:String(k),status:status,help:!!help},'*')};parent.postMessage({type:'TA311_BASELINE',materialId:MID,activity:INITIAL.activity},'*');";}).replace('function schedule(){clearTimeout(timer);timer=setTimeout(send,70);}',function(match){return match+"var lastTouch310=0;['pointerdown','keydown','input','scroll','touchstart'].forEach(function(ev){document.addEventListener(ev,function(e){if(e.isTrusted&&Date.now()-lastTouch310>1500){lastTouch310=Date.now();parent.postMessage({type:'TA310_TOUCH'},'*')}},{capture:true,passive:true})});"});
 };b.ta310=true
}
installBridge();
let opt={},panel=null,owner='',generation=0,loaded=null,watch='',lastMaterial='',tab='sessions';
const group=p=>[p.center,p.stage,p.course].filter(Boolean).join(' · '),name=p=>p.full_name||[p.first_name,p.last_name].filter(Boolean).join(' ')||p.preferred_name||p.username||'Alumno';
const number=x=>Number(x).toLocaleString('es-ES',{maximumFractionDigits:2});
const score=a=>a.score!=null&&a.score!==''&&Number.isFinite(+a.score)&&Number(a.max_score??10)>0&&!a.correction?.manual_pending?10*a.score/(a.max_score??10):null;
const statusLabel={ok:'Acierto',correct:'Acierto',wrong:'Revisar',form:'Revisar formato','paper-ok':'Bien en papel','paper-no':'Repasar en papel',shown:'Solución consultada'};
const tone=s=>['ok','correct'].includes(s)?'teal':['wrong','form'].includes(s)?'gold':'purple';
function dayFrom(days){const d=new Date(day(Date.now())+'T12:00Z');d.setUTCDate(d.getUTCDate()-days);return day(d)}
async function rows(tableName,fields,stamp,from,to,filter){
 let out=[];for(let i=0;;i+=250){
  if(!teacher()||profile().id!==owner)throw Error('Sesión finalizada');
  let q=db().from(tableName).select(fields);
  if(from)q=q.gte(stamp,new Date(Date.parse(from+'T00:00Z')-3*3600000).toISOString());
  q=q.lt(stamp,new Date(Date.parse(to+'T00:00Z')+DAY).toISOString()).order(stamp,{ascending:false}).order('id').range(i,i+249);
  if(filter)q=filter(q);let r=await q;if(r.error)throw r.error;
  out.push(...r.data);if(r.data.length<250)break;
 }return out
}
function summarySaved(a,m){
 if(!a||typeof a!=='object')return null;
 if(a.studyBook329&&a.run){
  const run=a.run,active=k=>{const parts=/^(\d+)_(\d+)$/.exec(k);return parts&&+parts[2]===Number(run.choices?.[parts[1]]||0)};
  const words=Object.entries(run.answers||{}).filter(([k,v])=>active(k)&&typeof v==='string'&&v.trim());
  const paper=Object.keys(run.hand||{}).filter(k=>active(k)&&run.hand[k]&&!run.answers?.[k]?.trim?.()).length;
  if(words.length||paper)return {items:[],written:words.length,paper,submitted:run.submitted===true,study:a.exam===false,legacy:a.exam==null&&!run.submitted};
  return null;
 }
 const pqTries=a.pq5?.tries||{},pqRows=Object.entries(pqTries).filter(([k,v])=>/^\d{1,4}[-:]\d{1,4}$/.test(k)&&Array.isArray(v)&&v.some(t=>typeof t?.ok==='boolean'));
 if(pqRows.length){
  const first=pqRows.map(([k,v])=>({k,topic:'Ejercicios de la unidad',ok:v[0].ok===true,help:v[0].help===true,attempts:v.length}));
  const items=pqRows.map(([k,v])=>{let last=v.at(-1),start=v[0];return {q:'Apartado '+code(k),status:last.ok?'ok':'wrong',help:last.help===true,answer:last.v,firstAnswer:start.v,firstOk:start.ok===true,attempts:v.length}});
  return {items,first,pq5:{cards:Array.isArray(a.pq5?.known)?a.pq5.known.length:null,attempted:pqRows.length,firstOk:first.filter(x=>x.ok).length,finalOk:items.filter(x=>x.status==='ok').length}};
 }
 const marks=Object.entries(marksOf(a)).map(([k,c])=>({q:c.title||'Apartado '+code(k)+' '+exercise(m,k),status:c.status,help:c.help,topic:skillName(m,k)||exercise(m,k).split(' · ')[0]||''}));
 const first=Object.entries(a.first||{}).filter(([k,v])=>/^\d{1,4}[-:]\d{1,4}$/.test(k)&&skillName(m,k)&&typeof v?.ok==='boolean'&&typeof v?.help==='boolean').map(([k,v])=>({k,topic:skillName(m,k),ok:v.ok,help:v.help,attempts:Number.isSafeInteger(a.attemptCounts?.[k])&&a.attemptCounts[k]>0?Math.min(10000,a.attemptCounts[k]):null}));
 const transfer=first.filter(v=>exerciseInfo(m,v.k)?.g?.skill==='transferencia-autónoma');
 const prediction=transfer.length&&Number.isInteger(a.confidence)&&a.confidence>=0&&a.confidence<=6?a.confidence:null;
 const common=Object.values(a.sheetV1?.common||{}),practice=Object.values(a.sheetV1?.practice||{});
 const sequence=common.length?{done:common.filter(t=>t?.finished===true).length,total:common.length,practiceDone:practice.filter(t=>t?.finished===true).length,practiceTotal:practice.length,pending:common.map((t,i)=>t?.finished?null:i+1).filter(Boolean)}:null;
 if(marks.length||first.length||sequence)return {items:marks,first,transfer,prediction,sequence};
 const rounds=Object.values(a.completed||{}).filter(x=>x&&Number.isInteger(x.hits)&&Number.isInteger(x.total)&&x.total>0&&x.hits>=0&&x.hits<=x.total);
 const roundStats=rounds.length?{count:rounds.length,hits:rounds.reduce((n,x)=>n+x.hits,0),total:rounds.reduce((n,x)=>n+x.total,0)}:null;
 if(typeof a.submitted==='boolean'&&a.answers&&typeof a.answers==='object'&&Object.values(a.answers).some(x=>typeof x==='string'&&x.trim()))return {items:[],written:Object.values(a.answers).filter(x=>typeof x==='string'&&x.trim()).length,submitted:a.submitted,rounds:roundStats};

 if(a.mode==='chrono'&&a.exercise?.q){
  const status=a.feedback==='Correcto!'?'ok':/^Revisa o cálculo/.test(a.feedback)?'wrong':/^Solución:/.test(a.feedback)?'shown':null;
  if(status)return {items:[{q:String(a.exercise.q).slice(0,200),status}]}
 }
 if(!Array.isArray(a.deck)||!a.answers||typeof m?.embed_code!=='string')return roundStats?{items:[],rounds:roundStats}:null;
 try{
  const h=m.embed_code,j=h.lastIndexOf('})({"mode":');if(j<0)return roundStats?{items:[],rounds:roundStats}:null;
  const bank=JSON.parse(h.slice(j+3).split(');</script>')[0]);
  if(!Array.isArray(bank.bank))return roundStats?{items:[],rounds:roundStats}:null;
  const items=[];
  for(const [i,v] of a.deck.entries()){
   if(!Object.prototype.hasOwnProperty.call(a.answers,i))continue;
   const q=bank.bank[v?.id];
   if(!q||!Array.isArray(v.opts)||!v.opts.includes(q.a)||!v.opts.includes(a.answers[i]))continue;
   items.push({q:String(q.q).slice(0,300),status:a.answers[i]===q.a?'ok':'wrong',topic:bank.groups?.[q.g]?.title||''});
  }
  return items.length||roundStats?{items,total:a.deck.length,rounds:roundStats}:null
 }catch{return roundStats?{items:[],rounds:roundStats}:null}
}
async function enrich(progress,intervals,gen){
 const context=new Map(),data=new Map(),needed=new Set();
 const alive=()=>teacher()&&gen===generation&&owner===profile().id;
 for(let r of intervals)if(r.checks?.length&&r.material_id)needed.add(r.material_id);
 for(let i=0;i<progress.length;i+=40){
  if(!alive())return;
  const result=await db().from('student_resource_progress').select('id,activity:state->bridge->activity').in('id',progress.slice(i,i+40).map(x=>x.id));
  if(result.error)throw result.error;
  for(let row of result.data||[]){
   let a=row.activity;if(!a)continue;
   let r=progress.find(x=>x.id===row.id);if(!r)continue;if(a.tool==='syntagma31'){r.syn=a.metrics;continue}
   if(a.deck?.length||Object.keys(marksOf(a)).length||Object.keys(a.first||{}).length||a.submitted!==undefined)needed.add(r.material_id);
   data.set(row.id,a)
  }
 }
 const ids=[...needed].filter(valid);
 for(let i=0;i<ids.length;i+=6){
  if(!alive())return;
  const response=await db().from('subject_materials').select('id,embed_code').in('id',ids.slice(i,i+6));
  if(response.error)throw response.error;
  for(let m of response.data)context.set(m.id,m)
 }
 for(let r of progress)r.practice=summarySaved(data.get(r.id),context.get(r.material_id));
 for(let row of intervals)for(let c of row.checks||[])if(c&&typeof c.k==='string')c.title=String(c.question||exercise(context.get(row.material_id),c.k)||'').slice(0,320);
}
function firstSkillCard(s){
 const first=s.first||[];if(!first.length)return '';
 const groups=grouped(first,x=>x.topic);
 let html='<div class="ta310note"><b>Primeros intentos por destreza</b><br>El verde indica acierto inicial sin ayuda registrada; azul, acierto con ayuda; ámbar, primer intento incorrecto. No son calificaciones ni acreditan dominio.</div><div class="ta310bars">'+groups.map(items=>{let independent=items.filter(x=>x.ok&&!x.help).length,helped=items.filter(x=>x.ok&&x.help).length,wrong=items.length-independent-helped;return bar(items[0].topic,[['teal',independent],['blue',helped],['gold',wrong]],items.length,independent+'/'+items.length+' iniciales sin ayuda registrada')}).join('')+'</div>';
 const t=s.transfer||[];if(t.length)html+='<p class="ta310note"><b>Comprobación de autonomía:</b> '+t.filter(x=>x.ok&&!x.help).length+' primeros aciertos sin ayuda registrada de '+t.length+' preguntas con primer intento (6 previstas). '+(s.prediction==null?'Sin previsión previa guardada.':'Previsión guardada: '+s.prediction+' de 6.')+'</p>';
 const retries=first.filter(x=>x.attempts!=null&&x.attempts>1);if(retries.length)html+='<p class="ta310note">'+retries.length+' preguntas con más de una respuesta comprobada desde la adaptación. No incluye errores de formato.</p>';
 return html
}
function practiceCard(s){
 const items=s.items||[],ok=items.filter(x=>x.status==='ok').length,bad=items.filter(x=>['wrong','form'].includes(x.status)).length;
 const count=ok+bad;
 if(s.written!=null)return '<div class="ta310note"><b>'+s.written+(s.written===1?' respuesta escrita':' respuestas escritas')+(s.paper?' · '+s.paper+' en papel':'')+'</b> · '+(s.submitted?'Entregado para revisión':s.study?'Práctica de escritura':s.legacy?'Escritura guardada':'Borrador sin entregar')+'. Sin calificación automática.</div>';
 const rounds=s.rounds?'<p class="ta310note">'+s.rounds.count+' rondas guardadas · '+s.rounds.hits+'/'+s.rounds.total+' aciertos acumulados. No se suman a las comprobaciones ni a la última ronda.</p>':'';
 const seq=s.sequence?'<p class="ta310note"><b>Secuencia:</b> '+s.sequence.done+'/'+s.sequence.total+' tareas comunes cerradas · '+s.sequence.practiceDone+'/'+s.sequence.practiceTotal+' de práctica. '+(s.sequence.pending.length?'Pendientes: '+s.sequence.pending.join(', ')+'.':'')+' La barra de avance puede medir otra cosa.</p>':'';
 const pq=s.pq5?'<p class="ta310note"><b>Respuestas conservadas:</b> '+s.pq5.attempted+' preguntas · '+s.pq5.firstOk+' aciertos iniciales · '+s.pq5.finalOk+' tras revisar. '+(s.pq5.cards==null?'':s.pq5.cards+' tarjetas visitadas. ')+'Estado acumulado del recurso; contrasta la fecha de cada sesión.</p>':'';
 return '<details><summary>Práctica guardada · '+(count?ok+(ok===1?' acierto de ':' aciertos de ')+count+(count===1?' comprobación':' comprobaciones'):items.length+' apartados')+(s.total?' · ronda de '+s.total:'')+'</summary>'+
 rounds+seq+pq+firstSkillCard(s)+(count?rail([['teal',ok],['gold',bad]],count):'')+'<small>Último estado disponible. No se suma de nuevo a los intentos ni a la nota de examen.</small>'+
 items.map((x,i)=>'<div class="ta310item" style="--tone:var(--'+tone(x.status)+')">'+(x.topic?'<small>'+esc(x.topic)+'</small><br>':'')+esc(x.q)+' · '+tag(tone(x.status),statusLabel[x.status]+(x.help?' · con ayuda':''))+(x.answer!=null?'<br><small>Primera: '+esc(x.firstAnswer)+' · Última: '+esc(x.answer)+' · '+x.attempts+' intento'+(x.attempts===1?'':'s')+'</small>':'')+'</div>').join('')+'</details>'
}

let answerFilter={};
function responses(){
 const local=panel,gen=++generation,id=owner,body=local.querySelector('.ta310body');
 const active=()=>tab==='answers'&&gen===generation&&local===panel&&local.isConnected&&teacher()&&profile().id===id&&(!state().user?.id||state().user.id===id);
 if(!active())return;
 body.replaceChildren();
 if(!validFilters331(opt)){body.textContent='Revisa el intervalo de fechas.';return}
 const subjects=new Set((state().data.materials||[]).map(m=>m.subject).filter(Boolean));
 if(opt.subject)subjects.add(opt.subject);
 local.querySelector('[data-f="subject"]').innerHTML=options([...subjects].sort((a,b)=>a.localeCompare(b,'es')).map(v=>[v,v]),opt.subject,'Todas');
 if(!window.TribecaHistorialDocente?.mount){body.textContent='No se pudo cargar el historial. Recarga el aula para volver a intentarlo.';return}
 window.TribecaHistorialDocente.mount({body,active,owner:id,opt:{...opt},filters:answerFilter,name,group,selectPerson:uid=>{
  if(!active())return;
  const person=local.querySelector('[data-f="person"]');
  if(Array.from(person.options).some(o=>o.value===uid)){
   answerFilter.focus=true;person.value=uid;person.dispatchEvent(new Event('change',{bubbles:true}));
  }
 }});
}
async function refresh(){
 if(tab==='answers'){responses();return}
 if(!teacher()||!panel?.isConnected)return;
 if(!validFilters331(opt)){panel.querySelector('.ta310body').textContent='Revisa el intervalo de fechas.';return}
 const gen=++generation,id=owner,from=opt.from,to=opt.to;
 panel.querySelector('.ta310body').textContent='Consultando sesiones y resultados…';
 let queries=[
 ['Tiempo',table,'id,user_id,session_id,material_id,started_at,ended_at,checks','ended_at'],
 ['Accesos','teacher_activity_log','id,actor_id,created_at,action_type,session_id,details','created_at',q=>q.eq('actor_role','student').in('action_type',['login','resource_open','aula_access'])],
 ['Exámenes','exam_attempts','id,user_id,material_id,subject,unit_title,title,created_at,completed_at,score,max_score,answers,correction,hidden,deleted_at','completed_at'],
 ['Progreso','student_resource_progress','id,user_id,material_id,progress_percent,last_seen_at,updated_at,completed','updated_at'],
 ['Finalizaciones','material_completions','id,user_id,material_id,completed,completed_at,updated_at,subject','updated_at',q=>q.eq('completed',true)]
 ];
 const results=await Promise.allSettled(queries.map(([,t,f,k,fn])=>rows(t,f,k,from,to,fn)));
 if(gen!==generation||!teacher()||profile().id!==id||!panel?.isConnected)return;
 let partial=false,observations=[];try{const notes=await db().from('teacher_tasks').select('id,title,notes,task_date,done').eq('created_by',id).eq('active',true).like('title','Seguimiento pedagógico · %').order('task_date',{ascending:false});if(notes.error)throw notes.error;observations=notes.data||[]}catch{partial=true}
 try{await enrich(results[3].value||[],results[0].value||[],gen)}catch{partial=true}
 if(gen!==generation||!teacher()||profile().id!==id||!panel?.isConnected)return;
 loaded={observations,data:results.map(x=>x.value||[]),errors:results.flatMap((x,i)=>x.status==='rejected'?[queries[i][0]]:[]),at:Date.now(),from,to};
 if(partial)loaded.errors.push('Detalle de la práctica');
 draw()
}
function model(){
 const people=new Map((state().data.students||[]).map(p=>[String(p.id),p])),materials=new Map((state().data.materials||[]).map(m=>[String(m.id),m]));
 const events=[],subjects=new Set(),[intervals,logs,attempts,progress,done]=loaded.data;
 function push(r,kind,t,extra={}){
 let id=r.user_id||r.actor_id,p=people.get(id);if(!p||opt.person&&id!==opt.person||opt.group&&group(p)!==opt.group)return;
 let ts=Date.parse(t);if(!Number.isFinite(ts)||day(ts)<loaded.from||day(ts)>loaded.to)return;
 let mid=r.material_id||r.details?.material_id,m=materials.get(mid)||{},sub=m.subject||r.subject||r.details?.subject||'',unit=m.unit_title||r.unit_title||r.details?.unit_title||'',title=m.title||r.title||r.details?.title||(mid?'Material sin título':'Aula');
 if(sub)subjects.add(sub);
 if(opt.subject&&opt.subject!==sub)return;
 events.push({id,p,mid,sub,unit,title,kind,ts,key:day(ts),...extra})
 }
 for(const r of intervals){let a=Date.parse(r.started_at),b=Date.parse(r.ended_at);if(!Number.isFinite(a)||b<a||!Number.isFinite(b)||b-a>90000)continue;
 push(r,'time',new Date(Math.max(a,b-1)).toISOString(),{sid:r.session_id,range:[a,b],checks:(Array.isArray(r.checks)?r.checks:[]).filter(v=>v&&compatibleKey(v.k)&&Object.prototype.hasOwnProperty.call(statusLabel,v.status))})}
 for(const r of logs)push(r,r.action_type==='resource_open'?'open':'access',r.created_at,{access:r.action_type==='login'?'Inicio de sesión':'Acceso al aula'});
 for(const r of attempts)if(!r.hidden&&!r.deleted_at)push(r,'exam',r.completed_at||r.created_at,{mark:score(r),answers:Array.isArray(r.correction?.answers)?r.correction.answers:Array.isArray(r.answers)?r.answers:[],pending:!!r.correction?.manual_pending});
 for(const r of progress)push(r,'progress',r.updated_at,{pct:r.progress_percent,practice:r.practice,syn:r.syn});
 for(const r of done)push(r,'done',r.completed_at||r.updated_at);
 events.sort((a,b)=>b.ts-a.ts);return {events,subjects}
}
function grouped(rows,get){let out=new Map;for(const x of rows){let k=get(x);if(!out.has(k))out.set(k,[]);out.get(k).push(x)}return [...out.values()]}
function stats(es){
 let measured=es.filter(e=>e.range),total=0,has=!!measured.length;
 for(let a of grouped(measured,x=>x.id))total+=span(a.map(e=>e.range));
 let marks=es.filter(e=>e.kind==='exam'&&e.mark!=null).map(e=>e.mark),checks=measured.flatMap(x=>x.checks),ok=checks.filter(x=>x.status==='ok').length,bad=checks.filter(x=>x.status==='wrong'||x.status==='form').length;
 return {total:has?total:null,marks,checks,ok,bad,opens:es.filter(x=>x.kind==='open').length,average:marks.length?marks.reduce((a,b)=>a+b)/marks.length:null,sessions:new Set(measured.map(x=>x.id+x.sid)).size}
}
// v320 evidence: a repeated check is another attempt, never another question.
function evidenceOf(events){
 const byQuestion=new Map();
 for(const e of events)for(const c of e.checks||[]){
  if(!['ok','wrong','form'].includes(c.status)||!e.mid)continue;
  const key=[e.id,e.mid,c.k].join('|'),item=byQuestion.get(key)||{person:e.p,material:e.title,unit:e.unit,question:c.title||'',key:c.k,checks:[]};
  item.checks.push(c);byQuestion.set(key,item)
 }
 const items=[...byQuestion.values()].map(item=>{
  item.checks.sort((a,b)=>(Number(a.at)||0)-(Number(b.at)||0));
  item.first=item.checks[0];item.last=item.checks.at(-1);
  item.errors=item.checks.filter(x=>x.status==='wrong'||x.status==='form').length;
  return item
 });
 return {items,total:items.length,initial:items.filter(x=>x.first.status==='ok').length,
  independent:items.filter(x=>x.first.status==='ok'&&!x.first.help).length,
  final:items.filter(x=>x.last.status==='ok').length,
  unresolved:items.filter(x=>x.last.status!=='ok').length,
  repeated:items.filter(x=>x.errors>=3)}
}
function evidencePanel(events){
 const result=evidenceOf(events);if(!result.total)return '<p class="ta310note ta333empty"><b>Acierto inicial y final</b>Sin respuestas comprobables para estos filtros. Puedes consultar el tiempo y las aperturas por separado.</p>';
 const perPerson=grouped(result.items,x=>x.person.id).map(rows=>({person:rows[0].person,name:name(rows[0].person),total:rows.length,initial:rows.filter(x=>x.first.status==='ok').length,final:rows.filter(x=>x.last.status==='ok').length,pending:rows.filter(x=>x.last.status!=='ok').length})).sort((a,b)=>b.pending-a.pending||b.total-a.total);
 const pending=result.items.filter(x=>x.last.status!=='ok').sort((x,y)=>y.errors-x.errors);
 const repeated=pending.filter(x=>x.errors>=3).length;
 const corrected=result.items.filter(x=>x.first.status!=='ok'&&x.last.status==='ok');
 const fixed=corrected.length;
 const sameDay=corrected.filter(x=>x.checks.every(c=>Number.isFinite(+c.at)&&+c.at>0)&&day(+x.first.at)===day(+x.last.at));
 const openPerson=p=>'<button type="button" class="ta333open" data-person333="'+esc(p.id)+'" aria-label="Ver ficha de '+esc(name(p))+'">Ver ficha <span aria-hidden="true">→</span></button>';
 const task=(x,tip,ink)=>'<div class="ta310item ta333task" style="--tone:var(--'+ink+')"><div><b>'+esc(name(x.person))+'</b><span>'+esc(x.material)+' · '+esc(x.question||'Apartado '+code(x.key))+'</span><small>'+esc(tip)+'</small></div>'+openPerson(x.person)+'</div>';
 const revisit=sameDay.length?'<details><summary><b>Volver a comprobar otro día ('+sameDay.length+')</b></summary><p class="ta310note">Estas preguntas pasaron de error a acierto el mismo día. Prueba un ejemplo equivalente sin pistas.</p>'+sameDay.map(x=>task(x,label(day(+x.last.at)),'teal')).join('')+'</details>':'';
 const row=(title,n,color)=>'<div class="ta330bar"><span>'+title+'</span>'+rail([[color,n]],result.total)+'<span class="ta333ratio">'+n+' / '+result.total+'</span><b>'+number(n*100/result.total)+' %</b></div>';
 const queue=pending.map(x=>task(x,x.errors+(x.errors===1?' error':' errores')+' · '+(x.last.status==='form'?'Comprobar el formato de la respuesta':'Pedir el primer paso y probar un ejemplo equivalente'),'gold')).join('');
 const details='<details><summary>Ver por alumno y respuestas concretas</summary>'+perPerson.map(x=>'<div class="ta310row ta320person ta333task"><div><b>'+esc(x.name)+'</b><span>'+x.initial+'/'+x.total+' iniciales · '+x.final+'/'+x.total+' finales · '+x.pending+(x.pending===1?' pendiente':' pendientes')+'</span></div>'+openPerson(x.person)+'</div>').join('')+
  result.items.filter(x=>x.errors||x.first.help).sort((a,b)=>b.errors-a.errors).slice(0,40).map(x=>'<div class="ta310item" style="--tone:var(--'+(x.last.status==='ok'?'teal':'gold')+')"><b>'+esc(name(x.person))+'</b> · '+esc(x.material)+' · '+esc(x.question||'Apartado '+code(x.key))+'<br><small>'+x.checks.length+(x.checks.length===1?' intento':' intentos')+' · '+x.errors+' con error o problema de formato<br>Primera respuesta · '+esc(x.first.answer??statusLabel[x.first.status])+(x.first.help?' · con ayuda':'')+'<br>Última respuesta · '+esc(x.last.answer??statusLabel[x.last.status])+(x.last.help?' · con ayuda':'')+'</small></div>').join('')+'</details>';
 return '<section class="ta320evidence ta330learning" aria-label="Qué conviene repasar"><div class="ta333compare"><h3>Qué conviene repasar</h3>'+
  '<div class="ta330intro" role="status"><strong'+(!result.unresolved?' class="ta333clear"':'')+'>'+result.unresolved+(result.unresolved===1?' pendiente':' pendientes')+'</strong>'+(repeated?'<span>'+repeated+' con 3 o más errores</span>':'')+'<span>'+fixed+(fixed===1?' corregida':' corregidas')+'</span></div>'+
  row('Acierto inicial',result.initial,'blue')+row('Acierto final',result.final,'teal')+
  '<p class="ta330caption">'+perPerson.length+(perPerson.length===1?' estudiante':' estudiantes')+' · '+result.total+(result.total===1?' respuesta comprobada':' respuestas comprobadas')+'. Se cuenta cada pregunta una vez por persona y material.</p></div>'+
  '<div class="ta333review">'+(pending.length?'<details><summary><b>Revisar pendientes ('+pending.length+')</b></summary>'+queue+'</details>':'')+revisit+details+
  '<details><summary>Cómo se cuentan las respuestas</summary><p class="ta310note">'+result.independent+(result.independent===1?' acierto inicial':' aciertos iniciales')+' sin uso registrado del botón de ayuda. Comparamos la primera y la última respuesta comprobadas en el periodo. Una pregunta corregida pasó de error a acierto. Se excluyen el trabajo en papel y las aperturas. Para comprobar si el aprendizaje se mantiene, repite el ejercicio otro día.</p></details></div></section>'
}
function qualityPanel(events){
 const groups=grouped(events.filter(e=>e.mid),e=>e.id+'|'+e.mid),flags=[];
 for(const rows of groups){
  const e=rows[0],s=stats(rows),p=rows.find(x=>x.kind==='progress'),saved=p?.practice,hasSaved=!!(saved?.items?.length||saved?.written||saved?.paper||saved?.rounds||saved?.sequence);
  if((saved?.written||saved?.paper)&&!saved.submitted&&!saved.study&&!saved.legacy)flags.push({e,text:'Hay trabajo en el simulacro y falta entregarlo.'});
  if(p?.pct>=100&&saved?.sequence&&saved.sequence.done<saved.sequence.total)flags.push({e,text:'La barra marca 100 %, pero '+(saved.sequence.total-saved.sequence.done)+' tareas comunes siguen abiertas.'});
  if(s.total>=10*60000&&!s.checks.length&&!hasSaved&&!rows.some(x=>x.kind==='exam'))flags.push({e,text:'Más de 10 minutos registrados sin respuestas corregibles. Revisar la persistencia de este recurso y pedir una muestra independiente.'});
  if(rows.some(x=>x.kind==='done')&&!s.checks.length&&!hasSaved&&!rows.some(x=>x.kind==='exam'))flags.push({e,text:'Registro anterior de «hecho» sin respuestas verificables. Se conserva para revisión, pero no acredita finalización.'});
 }
 if(!flags.length)return '';
 return '<details class="ta320quality"><summary><b>Materiales que necesitan comprobación · '+flags.length+'</b></summary><p class="ta310note">Son alertas sobre la calidad de la evidencia, no juicios sobre el alumno.</p>'+flags.slice(0,30).map(f=>'<div class="ta310item" style="--tone:var(--gold)"><b>'+esc(name(f.e.p))+'</b> · '+esc(f.e.title)+'<br><small>'+esc(f.text)+'</small></div>').join('')+'</details>'
}
function rail(parts,max){return '<span class="ta310rail" aria-hidden="true">'+parts.map(([color,n])=>'<i style="--tone:var(--'+color+');width:'+Math.min(100,Math.max(0,100*n/Math.max(1,max)))+'%"></i>').join('')+'</span>'}
function bar(label,parts,max,right){return '<div class="ta310bar"><span>'+esc(label)+'</span>'+rail(parts,max)+'<b>'+esc(right)+'</b></div>'}
function tag(color,v){return '<span class="ta310tag" style="--tone:var(--'+color+')">'+esc(v)+'</span>'}
function detail(e){
 let txt='',more='',color='blue';
 if(e.kind==='exam'){
 color='purple';txt=e.pending?'Pendiente de corrección':e.mark==null?'Sin calificación':number(e.mark)+' / 10';
 more='<div class="ta310bars">'+(e.mark==null?'':bar('Nota',[[color,e.mark]],10,number(e.mark)))+'</div>';
 if(e.answers.length)more+='<details><summary>Ejercicios del intento · '+e.answers.length+'</summary>'+e.answers.map((x,i)=>{
 x=x||{};let q=typeof x.question==='string'?x.question:x.question?.text||x.question?.prompt||x.prompt||'',fraction=x.fraction==null?null:Number(x.fraction),label=x.manual_pending?'Revisión manual':fraction!=null&&Number.isFinite(fraction)?number(100*fraction)+' %':x.correct===true?'Correcto':x.correct===false?'Revisar':'Sin corrección';
 return '<p><b>'+(i+1)+'.</b> '+esc(q.replace(/<[^>]*>/g,' ').slice(0,400))+' · '+tag(x.manual_pending?'purple':fraction===1||x.correct===true?'teal':'gold',label)+'</p>'
 }).join('')+'</details>'
 }else if(e.kind==='open')txt='Apertura';
 else if(e.kind==='access')txt=e.access;
 else if(e.kind==='done'){txt='Marcada como hecha por el alumno';color='blue'}
 else if(e.kind==='progress'){txt='Último estado guardado'+(e.pct==null?'':' · '+number(e.pct)+' % de avance (no nota)');color='blue';if(e.practice)more=practiceCard(e.practice)}
 return '<div class="ta310item" style="--tone:var(--'+color+')"><div class="ta310row"><small>'+time(e.ts)+' · '+esc(name(e.p))+'</small>'+tag(color,txt)+'</div>'+(e.kind==='access'?'':'<b>'+esc(e.title)+'</b><br><small>'+esc([e.sub,e.unit].filter(Boolean).join(' · '))+'</small>')+more+'</div>'
}
const parsed=new WeakMap;
function exerciseInfo(m,k){
 if(!m||typeof m.embed_code!=='string')return null;
 if(!parsed.has(m)){
  let text=m.embed_code,d=null;
  try{let start=Math.max(text.lastIndexOf('})({"title":'),text.lastIndexOf('})({"kind":'));if(start>=0)d=JSON.parse(text.slice(start+3).split(');</script>')[0]);
  else if(text.includes('const DATA=')){let x=text.split('const DATA=')[1],end=x.indexOf('};');if(end>0)d=JSON.parse(x.slice(0,end+1))}}catch{}
  parsed.set(m,d)
 }
 let d=parsed.get(m),[a,b]=k.split(/[-:]/).map(Number),g=d?.l?.[a]||d?.groups?.[a]||d?.sections?.[a],q=g?.q?.[b]||g?.items?.[b]||g?.questions?.[b];
 return {g,q}
}
function exercise(m,k){const v=exerciseInfo(m,k);return v?[v.g?.t||v.g?.title,v.q?.p||v.q?.q||v.q?.sentence||v.q?.prompt].filter(x=>typeof x==='string').join(' · ').slice(0,320):''}
const skillNames={'orden-numérico':'Orden numérico','aproximación-decimal':'Aproximación decimal','error-absoluto':'Error absoluto','error-relativo-porcentual':'Error relativo y porcentual','pertenencia-intervalos':'Pertenencia a intervalos','operaciones-intervalos':'Operaciones con intervalos'};
function skillName(m,k){const q=exerciseInfo(m,k)?.q;return skillNames[q?.skill]||''}
function session(es){
 let s=stats(es),a=Math.min(...es.map(e=>e.range[0])),b=Math.max(...es.map(e=>e.range[1]));
 let pieces=grouped(es,e=>e.mid||'aula').map(set=>{
 let e=set[0],m=stats(set);
 let material=(state().data.materials||[]).find(x=>x.id===e.mid);let checks=m.checks.slice().sort((x,y)=>Number(y.at)-Number(x.at)).map(c=>'<div class="ta310row"><small>'+time(Number.isFinite(c.at)&&c.at>=a&&c.at<=b?c.at:e.ts)+' · Apartado '+esc(code(c.k))+' '+esc(c.title||exercise(material,c.k))+'</small>'+tag(tone(c.status),statusLabel[c.status]+(c.help?' · con ayuda':''))+'</div>').join('');
 return '<div class="ta310item" style="--tone:var(--blue)"><div class="ta310row"><b>'+esc(e.mid?e.title:'Navegación por el aula')+'</b><span class="ta310time">'+duration(m.total)+'</span></div><small>'+esc([e.sub,e.unit].filter(Boolean).join(' · '))+'</small>'+rail([['blue',m.total]],s.total)+(checks?'<details><summary>'+m.checks.length+' comprobaciones · '+m.ok+' aciertos · '+m.bad+' para revisar</summary>'+checks+'</details>':'')+'</div>'
 }).join('');
 return '<details><summary><b>'+esc(name(es[0].p))+'</b> · '+time(a)+' – '+time(b)+' · '+tag('blue',duration(s.total))+' en primer plano</summary>'+pieces+'</details>'
}
function advice(events){
 let signals=[];
 for(let e of events.filter(x=>x.practice?.first?.length)){for(let items of grouped(e.practice.first,x=>x.topic)){const notAutonomous=items.filter(x=>!x.ok||x.help).length;if(items.length>=2&&notAutonomous>=2&&notAutonomous*2>=items.length)signals.push('<b>'+esc(name(e.p))+'</b> · '+esc(items[0].topic)+'<br>'+notAutonomous+' de '+items.length+' primeros intentos no fueron aciertos sin ayuda registrada. Prepara un ejemplo visual y comprueba una tarea nueva de esa destreza sin ayudas.');}}
 for(let e of events.filter(x=>x.practice?.items?.length)){
  const byTopic=grouped(e.practice.items.filter(x=>x.topic&&['wrong','ok'].includes(x.status)),x=>x.topic);
  for(let items of byTopic){
   const misses=items.filter(x=>x.status==='wrong').length;
   if(misses>=2&&misses*2>=items.length)signals.push('<b>'+esc(name(e.p))+'</b> · '+esc(e.title)+'<br>'+esc(items[0].topic)+' · '+misses+' errores en '+items.length+' preguntas de la última práctica. Revisa las preguntas señaladas y comprueba el concepto con otro ejemplo antes de ajustar el apoyo.');
  }
 }
 for(let set of grouped(events.filter(e=>e.mid&&(e.kind==='exam'||e.checks?.length)),e=>e.id+'|'+e.mid)){
 let e=set[0],s=stats(set),marks=s.marks,prefix='<b>'+esc(name(e.p))+'</b> · '+esc(e.title)+'<br>';
 if(set.some(x=>x.pending))signals.push(prefix+'Hay corrección manual pendiente. Revísala antes de interpretar el resultado.');
 if(marks.length>=2&&marks[0]<5&&marks[1]<5)signals.push(prefix+'Dos últimas notas de '+number(marks[1])+' y '+number(marks[0])+' sobre 10. Contrasta los errores de ambos intentos y prepara un ejemplo guiado antes de repetir.');
 else if(marks.length>=2&&marks[0]-marks[1]>=2)signals.push(prefix+'La nota ha pasado de '+number(marks[1])+' a '+number(marks[0])+' sobre 10. Comprueba la transferencia con un problema nuevo sin ayuda.');
 for(let checks of grouped(s.checks.filter(c=>['ok','wrong','form'].includes(c.status)),c=>c.k)){
 checks.sort((x,y)=>y.at-x.at);let mistakes=checks.filter(c=>c.status!=='ok').length;
 if(mistakes>=2&&checks[0].status!=='ok')signals.push(prefix+'Apartado '+esc(code(checks[0].k))+' · '+mistakes+' comprobaciones pendientes o fallidas. '+(checks[0].status==='form'?'Revisa la forma de introducir el resultado antes de atribuirlo a un error conceptual.':'Pide que explique el primer paso y comprueba el prerrequisito con un ejemplo distinto.'));
 }
 if(s.ok>=3&&s.checks.filter(c=>c.status==='ok'&&c.help).length>=3)signals.push(prefix+'Hay al menos tres aciertos con ayuda registrada. Prueba un ejercicio equivalente retirando una pista cada vez.');
 }
 return signals.length?'<details><summary><b>Seguimiento · '+signals.length+' observaciones</b></summary>'+signals.map(x=>'<div class="ta310note">'+x+'</div>').join('')+'</details>':'<p class="ta310note">No se han detectado señales repetidas con los formatos de actividad disponibles en este periodo. La ausencia de comprobaciones no permite descartar dificultades.</p>'
}


function options(items,current,all){return '<option value="">'+esc(all)+'</option>'+items.map(([id,text])=>'<option value="'+esc(id)+'" '+(id===current?'selected':'')+'>'+esc(text)+'</option>').join('')}
function synPanel(m){
 const list=v=>Array.isArray(v)?v.slice(0,40).filter(x=>x&&typeof x==='object'):[],n=v=>Number.isSafeInteger(v)&&v>0?Math.min(v,9999):0,txt=v=>esc(String(v||'').slice(0,110));
 const cases=list(m?.cases).sort((a,b)=>(Number(b.date)||0)-(Number(a.date)||0)),bank=list(m?.bank);
 const roles=new Map;
 for(let c of cases)for(let s of list(c.steps)){
 const key=String(s.role||'Paso').slice(0,60),r=roles.get(key)||{ind:0,total:0,aid:0,errors:0,solved:0,topic:c.name};
 r.total++;r.ind+=+(s.first===true&&s.done===true);r.solved+=+(s.done===true);r.aid+=+(s.aid===true);r.errors+=n(s.errors);roles.set(key,r)
 }
 const ranked=[...roles].sort((a,b)=>(b[1].total-b[1].ind)-(a[1].total-a[1].ind));
 if(!ranked.length&&!bank.length)return '';
 let html='<div class="ta310bars">'+ranked.map(([role,r])=>bar(role,[['teal',r.ind],['gold',r.solved-r.ind],['purple',r.total-r.solved]],r.total,r.ind+'/'+r.total+' autónomos · '+r.aid+' con ayuda · '+r.errors+' errores')).join('')+'</div>';
 const warning=ranked.find(([,r])=>r.total-r.ind>=2);
 if(warning){let [role,r]=warning;html+='<p><b>Refuerzo sugerido · '+txt(role)+'</b> En '+(r.total-r.ind)+' pasos hubo errores, ayudas o trabajo pendiente. Retoma «'+txt(r.topic)+'» y contrasta una oración nueva sin apoyo antes de decidir una adaptación.</p>'}
 if(cases.length)html+='<details><summary>Casos y construcciones · '+cases.length+'</summary>'+cases.map(c=>'<p><b>'+txt(c.name)+'</b> · '+list(c.steps).map(s=>txt(s.role)+' ('+(s.first?'autónomo':s.done?'tras revisión':'pendiente')+')').join(' · ')+'</p>').join('')+'</details>';
 if(bank.length)html+='<details><summary>Últimas comprobaciones del banco · '+bank.length+'</summary>'+bank.map(b=>'<p>#'+n(b.id)+' · '+txt(b.topic)+' · '+(b.phase==='syntax'?'Sintaxis':'Morfología')+' · '+n(b.correct)+'/'+n(b.total)+' coincidencias · '+n(b.extra)+' etiquetas adicionales</p>').join('')+'</details>';
 return '<small>Último estado guardado · verde, acierto inicial sin ayuda · ámbar, resuelto tras revisión · violeta, pendiente. No es una nota.</small>'+html
}
function syntaxDash(events){
 let html=events.filter(e=>e.syn).map(e=>{let body=synPanel(e.syn);return body?'<details><summary>'+esc(name(e.p))+' · '+esc(e.title)+' · '+esc(e.key)+'</summary>'+body+'</details>':''}).join('');
 let preview='';
 if(!opt.group&&!opt.person&&!opt.subject)try{const m=JSON.parse(localStorage.getItem('tribeca-workshop-draft-v1:'+owner+':syntagma')||'null')?.syntaxPreview31;let s=synPanel(m);if(s)preview='<details><summary>Mi prueba docente · solo en este dispositivo</summary><p>Fuera de las métricas y del periodo del alumnado.</p>'+s+'</details>'}catch{}
 return html||preview?'<h3>Syntagma · autonomía y refuerzo</h3>'+html+preview:''
}

function ring(title,parts,center,sub){
 const clean=parts.filter(p=>Number.isFinite(p.n)&&p.n>0),total=clean.reduce((s,p)=>s+p.n,0),L=2*Math.PI*43;let offset=0;
 let arcs=clean.map(p=>{let n=L*p.n/total,arc='<circle cx="56" cy="56" r="43" fill="none" stroke="'+p.color+'" stroke-width="12" stroke-dasharray="'+n+' '+Math.max(0,L-n)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 56 56)"/>';offset+=n;return arc}).join('');
 return '<section class="ta311ringcard"><h3>'+esc(title)+'</h3><div class="ta311ringbody"><div class="ta311circle"><svg viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="43" fill="none" stroke="#94a3b84d" stroke-width="12"/>'+arcs+'</svg><div class="ta311center"><b'+(String(center).length>5?' class="ta333-compact-value"':'')+'>'+esc(center)+'</b><small>'+esc(sub)+'</small></div></div><div class="ta311ringlegend">'+parts.map(p=>'<div><i style="background:'+p.color+'"></i><span>'+esc(p.label)+'</span><b>'+esc(p.value??number(p.n))+'</b></div>').join('')+'</div></div></section>'
}
function visualSummary(events,s){
 const matchesAudience=window.TribecaAudience330||(typeof visibleForProfile==='function'?((m,p)=>visibleForProfile(m,p,true)):null);
 // La base del gráfico es la asignación actual. Una selección individual delimita el grupo.
 const assigned=(m,p)=>{
  if(!matchesAudience||!matchesAudience(m,p))return false;
  if(!['selected','user'].includes(m.target_scope||m.scope))return true;
  let ids=m.target_user_ids;
  if(typeof ids==='string'){try{ids=JSON.parse(ids)}catch{ids=ids.split(',')}}
  return Array.isArray(ids)&&ids.some(id=>String(id).trim()===String(p.id))
 };
 const materials=(state().data.materials||[]).filter(m=>m.active!==false&&!m.hidden&&m.subject===opt.subject);
 const roster=(state().data.students||[]).filter(p=>p.active!==false&&!p.archived&&(!opt.person||p.id===opt.person)&&(!opt.group||group(p)===opt.group)&&(!opt.subject||(assigned&&materials.some(m=>assigned(m,p)))));
 const activity=events.filter(e=>e.mid&&(e.kind==='time'||e.kind==='progress'||e.kind==='open'||e.kind==='exam'||e.kind==='done'));
 const engaged=new Set(activity.map(e=>e.id)),n=roster.length,active=roster.filter(p=>engaged.has(p.id)).length;
 const colors=['#217667','#436693','#ac7626','#8c425b','#8c739e','#7b8fa6'];
 let html=opt.subject&&!n?'<p class="ta310note">'+engaged.size+' con actividad en la materia. No hay una base actual para calcular un porcentaje.</p>':ring(opt.subject?'Participación · asignación actual':'Participación en materiales',[{n:active,label:'Con actividad',color:colors[0]},{n:Math.max(0,n-active),label:'Sin evidencia en los filtros',color:'#94a3b8'}],active+'/'+n,'alumnado');
 const scopeNote=opt.subject&&n?'<p class="ta310note">Base actual de alumnado con algún material asignado y visible de esta materia. La asignación pudo cambiar durante el periodo. Actividad fuera de esa base · '+(engaged.size-active)+'.</p>':'';
 const timeGroups=grouped(events.filter(e=>e.range),e=>e.id).map(a=>({n:stats(a).total||0,label:name(a[0].p)})).filter(p=>p.n>0).sort((a,b)=>b.n-a.n);
 const timeParts=timeGroups.slice(0,5).map((p,i)=>({...p,color:colors[i],value:duration(p.n)}));if(timeGroups.length>5){let rest=timeGroups.slice(5).reduce((a,p)=>a+p.n,0);timeParts.push({n:rest,label:'Resto',color:colors[5],value:duration(rest)})}
 html+=ring('Tiempo registrado',timeParts.length?timeParts:[{n:0,label:'Sin intervalos disponibles',color:'#94a3b8',value:'—'}],s.total==null?'—':Math.round(s.total/60000)+' min','en total');
 const check=s.checks||[],help=check.filter(x=>x.status==='ok'&&x.help).length,paper=check.filter(x=>x.status.startsWith('paper-')).length,shown=check.filter(x=>x.status==='shown').length;
 html+=ring('Intentos de comprobación',[{n:s.ok-help,label:'Aciertos sin ayuda registrada',color:'#25845f'},{n:help,label:'Aciertos con ayuda',color:'#3976c9'},{n:s.bad,label:'Errores o formato',color:'#c56e39'}],s.ok+s.bad?s.ok+s.bad:'—',s.ok+s.bad?'intentos':'sin datos');
 let saved=events.filter(e=>e.practice?.items?.length).flatMap(e=>e.practice.items).filter(x=>['ok','wrong','form'].includes(x.status)),good=saved.filter(x=>x.status==='ok').length;
 html+=ring('Últimas prácticas guardadas',[{n:good,label:'Aciertos',color:'#25845f'},{n:saved.length-good,label:'Por revisar',color:'#c56e39'}],saved.length?good+'/'+saved.length:'—',saved.length?'aciertos':'sin datos');
 // Las notas recientes se comparan directamente en la escala común de diez puntos.
 return '<div class="ta311rings">'+html+'</div>'+scopeNote+'<p class="ta310note">Cada gráfico tiene su propia base de cálculo. Las comprobaciones incluyen reintentos. La ausencia de datos compatibles no permite valorar el aprendizaje.<br>'+paper+' autoevaluaciones en papel · '+shown+' consultas de solución registradas.</p>'
}
function pedagogicalNotes(){
 if(opt.subject)return '';
 const people=state().data.students||[];
 const notes=(loaded.observations||[]).filter(n=>{
  if(!opt.person&&!opt.group)return true;
  const matches=people.filter(p=>n.title==='Seguimiento pedagógico · '+name(p));
  return matches.length===1&&(!opt.person||matches[0].id===opt.person)&&(!opt.group||group(matches[0])===opt.group)
 });
 if(!notes.length)return '';
 return '<h3>Orientaciones pedagógicas guardadas</h3><p class="ta310note">Observaciones docentes fuera del filtro de fechas. Las antiguas se asocian por nombre completo solo si la coincidencia es única.</p>'+notes.map(n=>'<details><summary><b>'+esc(n.title.replace('Seguimiento pedagógico · ',''))+'</b> · '+esc(n.task_date)+'</summary><p class="ta310note">'+esc(n.notes||'')+'</p></details>').join('')
}

function draw(){
 if(tab!=='sessions'||!teacher()||profile().id!==owner||!panel||!loaded)return;
 let {events,subjects}=model(),s=stats(events),el=panel.querySelector('.ta310body');
 if(opt.subject)subjects.add(opt.subject);
 let select=panel.querySelector('[data-f="subject"]');select.innerHTML=options([...subjects].sort().map(v=>[v,v]),opt.subject,'Todas');
 let byP=opt.by==='person',sections=grouped(events,e=>byP?e.id:e.key);
 let agg=sections.slice(0,10).map(set=>({label:byP?name(set[0].p):set[0].key.slice(5).split('-').reverse().join('/'),...stats(set)}));
 let max=Math.max(1,...agg.map(x=>x.total||0)),mx=Math.max(1,...agg.map(x=>x.ok+x.bad+x.opens));
 let kpi=(title,v,c)=>'<div style="--tone:var(--'+c+')"><small>'+title+'</small><b>'+esc(v)+'</b></div>';
 let head=(loaded.errors.length?'<p role="alert">Datos parciales · '+esc(loaded.errors.join(', '))+' sin cargar. Vuelve a actualizar.</p>':'')+'<div class="ta310kpi">'+kpi('Tiempo medido',s.total===null?'—':duration(s.total),'blue')+kpi('Sesiones medidas',s.sessions||'—','blue')+kpi('Aperturas',s.opens,'blue')+kpi('Intentos correctos',s.ok+s.bad?s.ok+' de '+(s.ok+s.bad):'—','teal')+kpi('Media · '+s.marks.length+(s.marks.length===1?' nota':' notas'),s.average===null?'—':number(s.average)+' / 10','purple')+'</div>';
 let legend=[['blue','Aperturas'],['teal','Aciertos'],['gold','Revisar']].map(([c,v])=>'<span><i style="--tone:var(--'+c+')"></i>'+v+'</span>').join('');
 let charts='<div class="ta310legend">'+legend+'</div><h3>Actividad por '+(byP?'alumno':'día')+(sections.length>10?' · 10 más recientes':'')+'</h3><div class="ta310bars">'+agg.map(x=>bar(x.label,[['blue',x.opens],['teal',x.ok],['gold',x.bad]],mx,[x.opens,x.ok,x.bad].join(' · '))).join('')+'</div>';
 const practice=events.filter(e=>e.practice?.items?.some(x=>['ok','wrong','form'].includes(x.status)));
 if(practice.length)charts+='<h3>Últimas prácticas guardadas</h3><div class="ta310bars">'+practice.slice(0,6).map(e=>{
 let good=e.practice.items.filter(x=>x.status==='ok').length,bad=e.practice.items.filter(x=>['wrong','form'].includes(x.status)).length;
 return bar(name(e.p)+' · '+e.title,[['teal',good],['gold',bad]],good+bad,good+' de '+(good+bad))
 }).join('')+'</div><small>Aciertos digitales sobre respuestas comprobadas. Se muestra la última práctica de cada material, separada de las notas.</small>';
 if(s.total!==null)charts+='<h3>Tiempo en primer plano</h3><div class="ta310bars">'+agg.filter(x=>x.total!==null).map(x=>bar(x.label,[['blue',x.total]],max,duration(x.total))).join('')+'</div>';
 if(s.marks.length)charts+='<h3>Resultados recientes · sobre 10</h3><div class="ta310bars ta333scores">'+events.filter(x=>x.kind==='exam'&&x.mark!=null).slice(0,6).map(x=>bar(name(x.p)+' · '+x.title,[['purple',x.mark]],10,number(x.mark)+' / 10')+'<small>'+esc(label(x.key))+' · '+number(Math.max(0,10-x.mark))+' puntos restantes</small>').join('')+'</div>';
 let cards=sections.slice(0,opt.limit).map((set,i)=>{
 let e=set[0],x=stats(set);
 let subgroups=grouped(set,r=>byP?r.key:r.id);
 let log=subgroups.map(sub=>{
 let parts=grouped(sub,r=>r.sid?'s'+r.sid:r).map(items=>items[0].sid?session(items):detail(items[0])).join('');
 return '<h3>'+esc(byP?label(sub[0].key):name(sub[0].p))+'</h3>'+parts
 }).join('');
 return '<details><summary><b>'+esc(byP?name(e.p):label(e.key))+'</b> · '+esc(duration(x.total))+' · '+x.opens+' aperturas · '+x.marks.length+' notas</summary>'+log+'</details>'
 }).join('');
 el.innerHTML=(loaded.errors.length?head+evidencePanel(events):evidencePanel(events)+head)+qualityPanel(events)+
 (events.length?'<details class="ta330charts"><summary><b>Gráficos de participación, tiempo y resultados</b></summary>'+visualSummary(events,s)+charts+'</details>':'')+
 pedagogicalNotes()+syntaxDash(events)+'<details><summary>Cómo interpretar los datos · actualización '+time(loaded.at)+'</summary><div class="ta310note">Horas de Madrid. El reloj suma tramos con la pestaña visible y enfocada, sin contar simultáneamente dos ventanas del mismo alumno. Se detiene tras dos minutos sin interacción y se inicia otra sesión tras treinta minutos de pausa. La duración es el tiempo registrado, no una medida de atención. Al filtrar una materia solo se suman sus materiales. Los datos antiguos, las pestañas sin conexión y los cierres bruscos pueden no tener duración o dejar tramos incompletos. El guardado recoge la última versión, no todas las visitas.<br>El porcentaje del recurso indica avance según su propio diseño. Las comprobaciones compatibles separan intentos repetidos de preguntas distintas; algunos recursos solo conservan el estado acumulado y otros no guardan respuestas corregibles. Una marca «hecho» no acredita dominio. La media incluye cada intento calificado sobre 10 y excluye correcciones pendientes.</div></details>'+(events.length?advice(events)+'<h3>Registro · más reciente primero</h3>'+cards+(sections.length>opt.limit?'<button type="button" data-more>Ver más registros</button>':''):'<p class="ta310note">No hay actividad registrada para estos filtros.</p>');
}
function validFilters331(value){
 const valid=t=>/^\d{4}-\d{2}-\d{2}$/.test(t)&&Number.isFinite(Date.parse(t));
 return valid(value.to)&&(value.all&&!value.from||valid(value.from)&&value.from<=value.to);
}
function transfer331(target,detail){
 if(target==='detail'){
  const preset=[1,7,30,90].find(n=>opt.to===dayFrom(0)&&opt.from===dayFrom(n-1));
  Object.assign(detail,{period:opt.all&&!opt.from?'all':preset?String(preset):'range',
    from:opt.from,to:opt.to,group:opt.group,subject:opt.subject,selected:opt.person,
    filterPerson:opt.person,search:'',status:'all',showArchived:false,tab:'tasks'});
 }else{
  const range=detail.period==='range',all=detail.period==='all';
  const from=all?'':range?detail.from:dayFrom(Number(detail.period)-1),to=range?detail.to:dayFrom(0);
  const person=detail.selected===detail.filterPerson?detail.selected:'';
  if(from!==opt.from||to!==opt.to){++generation;loaded=null}
  Object.assign(opt,{from,to,all,group:detail.group||'',person:person||'',subject:detail.subject||'',limit:14});
 }
}
function show(root){
 let p=root.querySelector('.ta310');if(!p)return;
 root.classList.toggle('ta310current',tab!=='detail');p.hidden=tab==='detail';
 p.querySelector('.ta310top h2').textContent=tab==='answers'?'Historial de respuestas':'Actividad del alumnado';
 p.querySelector('[data-f="by"]').parentElement.hidden=tab==='answers';
 root.querySelectorAll('[data-310tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset['310tab']===tab)))
}
function mount(root){
 const newOwner=owner!==profile().id;
 if(newOwner){answerFilter={};owner=profile().id;opt={from:dayFrom(6),to:dayFrom(0),person:'',group:'',subject:'',by:'day',limit:14};tab='sessions';loaded=null}
 const people=(state().data.students||[]).slice().sort((a,b)=>name(a).localeCompare(name(b),'es'));
 // Intento de navegación de un solo uso, sin información del alumnado en la URL.
 if(newOwner&&state().activeInlineOptions?.view==='answers'){tab='answers';}
 const entry=state().ta331Entry;
 if(entry){
  delete state().ta331Entry;
  if(entry.owner===profile().id){
   answerFilter={};
   tab=entry.tab==='detail'?'detail':'sessions';
   if(tab==='sessions'){
    ++generation;loaded=null;
    const person=people.find(p=>String(p.id)===entry.person);
    opt={from:dayFrom(6),to:dayFrom(0),person:person?.id||'',group:!person&&people.some(p=>group(p)===entry.group)?entry.group:'',subject:'',by:'day',limit:14};
   }
  }
 }
 const groups=[...new Set(people.map(group).filter(Boolean))].sort();
 const list=()=>options(people.filter(p=>!opt.group||group(p)===opt.group).map(p=>[p.id,name(p)]),opt.person,'Todo el alumnado');
 const nav=document.createElement('div');nav.className='ta310switch';nav.setAttribute('role','group');nav.setAttribute('aria-label','Vista de seguimiento');nav.innerHTML='<button type="button" data-310tab="sessions">Sesiones</button><button type="button" data-310tab="answers">Respuestas</button><button type="button" data-310tab="detail">Detalle y corrección</button>';
 panel=document.createElement('section');const local=panel;
 let bg=root;let dark=matchMedia('(prefers-color-scheme: dark)').matches;
 while(bg){let color=getComputedStyle(bg).backgroundColor.match(/[\d.]+/g);if(color&&color.length>=3&&Number(color[3]??1)>.6){dark=Number(color[0])*.3+Number(color[1])*.6+Number(color[2])*.1<125;break}bg=bg.parentElement}
 panel.className='ta310 '+(dark?'dark':'light');panel.innerHTML='<div class="ta310top"><h2>Actividad del alumnado</h2><button type="button" data-refresh>Actualizar</button></div><div class="ta310tools"><label>Periodo<select data-range333><option value="custom" disabled>Otro periodo</option><option value="1">Hoy</option><option value="7">7 días</option><option value="30">30 días</option><option value="90">90 días</option><option value="all">Todo el histórico</option></select></label><label>'+(opt.all?'Desde el inicio':'Desde')+'<input type="date" data-f="from" value="'+opt.from+'"></label><label>Hasta<input type="date" data-f="to" value="'+opt.to+'"></label><label>Grupo<select data-f="group">'+options(groups.map(g=>[g,g]),opt.group,'Todos')+'</select></label><label>Alumno/a<select data-f="person">'+list()+'</select></label><label>Asignatura<select data-f="subject"><option>Todas</option></select></label><label>Agrupar<select data-f="by"><option value="day">Por día</option><option value="person">Por alumno</option></select></label><button type="button" data-reset333>Restablecer</button></div><div class="ta310body" aria-live="polite"></div>';
 const period=panel.querySelector('[data-range333]');
 const syncRange=()=>{
  const length=[1,7,30,90].find(n=>opt.to===dayFrom(0)&&opt.from===dayFrom(n-1));
  period.value=opt.all&&!opt.from?'all':length?String(length):'custom';
 };
 const updateDates=()=>{
  const start=local.querySelector('[data-f="from"]');
  start.value=opt.from;start.parentElement.firstChild.nodeValue=opt.all?'Desde el inicio':'Desde';
  local.querySelector('[data-f="to"]').value=opt.to;
  syncRange();
 };
 syncRange();
 let explain=()=>{};
 if(matchMedia('(max-width: 760px)').matches) {
  const box=document.createElement('details'),summary=document.createElement('summary'),tools=panel.querySelector('.ta310tools');
  box.className='ta330filters';
  const compactDate=d=>String(d||'').split('-').reverse().join('/')||'Elegir fecha';
  explain=()=>{
   const selection=[opt.group,people.find(p=>p.id===opt.person),opt.subject].map(v=>typeof v==='object'&&v?name(v):v).filter(Boolean);
   summary.textContent='Filtros · '+(opt.all?'Todo el histórico':compactDate(opt.from)+' – '+compactDate(opt.to))+(selection.length?' · '+selection.join(' · '):'');
  };
  tools.before(box);box.append(summary,tools);explain();
  box.addEventListener('change',()=>queueMicrotask(explain));
 }
 panel.querySelector('[data-f="by"]').value=opt.by;
 nav.onclick=e=>{
  const b=e.target.closest('[data-310tab]'),target=b?.getAttribute('data-310tab');
  if(!target||target===tab||!teacher()||profile().id!==owner||panel!==local)return;
  if(target==='detail'&&!validFilters331(opt)){local.querySelector('.ta310body').textContent='Revisa el intervalo antes de abrir la ficha.';return}
  const previous=tab;tab=target;++generation;
  const api=window.TribecaActivity279,detail=state().ta279;
  if(previous==='answers')local.querySelector('.ta310body').replaceChildren();
  if(previous!=='detail'&&target!=='detail'||!detail||!api?.render){
   show(root);
   if(tab==='answers')responses();
   else if(tab==='sessions'){
    if(loaded&&Date.now()-loaded.at<30000&&validFilters331(opt)&&loaded.from===opt.from&&loaded.to===opt.to)draw();
    else refresh()
   }
   return
  }
  if(previous==='detail')answerFilter={};
  transfer331(tab,detail);
  api.render();
  requestAnimationFrame(()=>document.querySelector('.ta310switch [aria-pressed="true"]')?.focus({preventScroll:true}));
 };
 panel.onchange=e=>{
  if(local!==panel||!teacher()||profile().id!==owner)return;
  if(e.target===period){
   if(!['1','7','30','90','all'].includes(period.value))return;
   opt.all=period.value==='all';opt.from=opt.all?'':dayFrom(Number(period.value)-1);opt.to=dayFrom(0);opt.limit=14;
   updateDates();++generation;loaded=null;refresh();return;
  }
  let k=e.target.dataset.f;if(!k)return;opt[k]=e.target.value;opt.limit=14;
 if(k==='group'){opt.person='';panel.querySelector('[data-f="person"]').innerHTML=list()}
 if(k==='group')opt.subject='';
 if(k==='from'||k==='to'){
  if(opt.all&&k==='to'&&!opt.from){opt.from=opt.to;panel.querySelector('[data-f="from"]').value=opt.from}
  opt.all=false;
  const label=panel.querySelector('[data-f="from"]').parentElement.firstChild;
  if(label.nodeType===3)label.nodeValue='Desde';
  syncRange();
 }
 if(tab==='answers'){
  if(k==='from'||k==='to')loaded=null;
  if(['group','subject','person'].includes(k)&&!answerFilter.focus)answerFilter={};
  if(answerFilter.focus)delete answerFilter.focus;
  responses();return
 }
 if(['from','to'].includes(k)||!loaded){++generation;loaded=null;refresh()}else draw()};
 panel.onclick=e=>{
  if(panel!==local||!teacher()||profile().id!==owner)return;
  if(e.target.closest('[data-refresh]'))refresh();
  if(e.target.closest('[data-more]')){opt.limit+=14;draw()}
  if(e.target.closest('[data-reset333]')){
   answerFilter={};
   Object.assign(opt,{person:'',group:'',subject:'',from:dayFrom(6),to:dayFrom(0),all:false,by:'day',limit:14});
   updateDates();
   local.querySelector('[data-f="person"]').innerHTML=list();
   for(const key of ['group','person','subject','by'])local.querySelector('[data-f="'+key+'"]').value=opt[key];
   explain();++generation;loaded=null;refresh();
  }
  const jump=e.target.closest('[data-person333]');
  if(jump){
   const id=jump.dataset.person333;
   const person=people.find(p=>String(p.id)===id&&(!opt.group||group(p)===opt.group));
   if(!person||!validFilters331(opt)||!state().ta279||!window.TribecaActivity279?.render)return;
   opt.person=person.id;opt.limit=14;
   nav.querySelector('[data-310tab="detail"]').click();
   requestAnimationFrame(()=>{
    if(!teacher()||profile().id!==owner||tab!=='detail'||state().ta279?.selected!==id)return;
    const target=document.querySelector('#inicio .ta279-detail .ta279-person h3');
    if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'})}
   });
  }
 };
 root.prepend(nav,panel);show(root);
 if(tab==='answers')responses();else if(loaded&&Date.now()-loaded.at<30000)draw();else if(tab==='sessions')refresh();else loaded=null
}
function sync(){
 installBridge();
 let current=mat()||'',who=profile()?.id||'';
 if(current!==lastMaterial||who!==watch){lastMaterial=current;watch=who;track(true)}
 if(owner&&(!teacher()||profile().id!==owner||(state().user?.id&&state().user.id!==owner))){
  ++generation;loaded=null;owner='';answerFilter={};const root=panel?.closest('.ta279-analytics');
  root?.querySelector('.ta310switch')?.remove();root?.classList.remove('ta310current');panel?.remove();panel=null;opt={}
 }
 if(!teacher()||state().user?.id&&state().user.id!==profile().id)return;
 for(const button of document.querySelectorAll('[data-ta276-route="newPublication"],[data-t29-new-material],[data-t82-new-material]'))button.remove();
 let root=document.querySelector('.ta279-analytics');
 if(root&&!root.querySelector('.ta310switch'))mount(root)
}
let scheduled=false;
new MutationObserver(()=>{if(!scheduled){scheduled=true;requestAnimationFrame(()=>{scheduled=false;sync()})}}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-material-id']});
sync();
})();


