'use strict';
// Desde la raíz del proyecto: node --test audit/sync331.cjs
// No necesita cuenta, red, base de datos ni navegador.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../resource-progress.js'),'utf8');
const copy=structuredClone,mid='material',uid='alumno-A';
function fakeDb(){
 const map=new Map(),calls=[],writes=[];
 const key=(who,what)=>who+':'+what;
 const api={map,calls,writes,online:true,failAfterWrite:false,
  peek:(who=uid,what=mid)=>copy(map.get(key(who,what))),
  from(table){
   if(table!=='student_resource_progress')throw Error('Tabla incorrecta');
   const filters={};let op='read',input;
   const run=async()=>{
    const k=key(filters.user_id??input?.user_id,filters.material_id??input?.material_id);
    calls.push({op,k,filters:copy(filters)});
    if(api.pause){const hold=api.pause;api.pause=null;await hold;}
    if(!api.online)return {error:{message:'Offline simulado'}};
    const row=map.get(k);
    const matches=row&&Object.entries(filters).every(([f,v])=>row[f]===v);
    if(op==='read')return {data:matches?copy(row):null};
    if(op==='insert'&&row)return {error:{code:'23505',message:'Ya existe'}};
    if(op==='update'){
      if(!['user_id','material_id','updated_at'].every(f=>Object.hasOwn(filters,f)))throw Error('Falta revisión');
      if(!matches)return {data:null};
    }
    const saved=copy(input);map.set(k,saved);writes.push(copy(saved));
    if(api.failAfterWrite){api.failAfterWrite=false;throw Error('Respuesta perdida');}
    return {data:copy(saved)};
   };
   return {select(){return this},eq(k,v){filters[k]=v;return this},
    insert(v){op='insert';input=v;return this},update(v){op='update';input=v;return this},
    single:run,maybeSingle:run};
  }
 };
 return api;
}
function browser(db,{who=uid,store=new Map(),role='student',noStorage=false,dom=null}={}){
 const listeners={},timeouts=new Map(),events=[];
 let clock=0;
 const state={profile:{id:who,role},user:{id:who},client:db,
  data:{resourceProgress:[...db.map.values()].filter(r=>r.user_id===who).map(r=>copy(r))}};
 const window={TribecaAuth:state,addEventListener:(k,fn)=>listeners[k]=fn,dispatchEvent:event=>events.push(event),confirm:()=>false};
 const localStorage={get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,
   setItem(k,v){if(noStorage)throw Error('Sin espacio');store.set(k,v)},removeItem:k=>store.delete(k)};
 vm.runInNewContext(source,{window,document:dom||{addEventListener(){},getElementById:()=>null},localStorage,
  setTimeout(fn,ms){timeouts.set(++clock,{fn,ms});return clock},clearTimeout:id=>timeouts.delete(id),
  CustomEvent:class{constructor(type,attrs){this.type=type;this.detail=attrs.detail}}},
  {filename:'resource-progress.js',timeout:1500});
 const api=window.TribecaProgress;
 return {api,state,store,events,timeouts,
  async online(){db.online=true;listeners.online();await api.flushAll()},
  async fire(){const next=[...timeouts.values()][0];assert(next);await next.fn();return next.ms}};
}
const shapes=[
 ['actividad nativa',{kind:'native',dom:{controls:[{key:'A',value:'respuesta'}]}}],
 ['documento incrustado',{kind:'embedded',bridge:{activity:{answers:{uno:'primera'}}}}],
 ['cuaderno',{kind:'embedded',bridge:{activity:{studyBook329:true,run:{answers:{a:'texto'}}}}}]
];
for(const [kind,input] of shapes){
 test('Corte de red y reenvío al reconectar · '+kind,async()=>{
  const db=fakeDb(),b=browser(db);db.online=false;
  b.api.queueSave(mid,input,{progressPercent:25});
  assert.equal(b.api.status(mid),'saving');await b.api.flushAll();
  assert.equal(b.api.status(mid),'offline');assert.equal(b.store.size,1);
  assert.deepEqual(copy(b.api.getState(mid)),input);assert.equal(db.writes.length,0);
  await b.online();assert.equal(b.api.status(mid),'synced');assert.equal(b.store.size,0);
  assert.deepEqual(db.peek().state,input);assert.equal(db.peek().progress_percent,25);
  await b.online();assert.equal(db.writes.length,1);
 });
}
test('Reintentos limitados y vuelta a la red después de agotarlos',async()=>{
 const db=fakeDb(),b=browser(db);db.online=false;
 await b.api.save(mid,{a:'a'});
 for(let i=0;i<3;i++)await b.fire();
 assert.equal(db.calls.length,4);assert.equal(b.timeouts.size,0);assert.equal(b.store.size,1);
 await b.online();assert.equal(db.writes.length,1);assert.equal(b.store.size,0);
});
test('Recupera un borrador tras recargar, con aislamiento al alternar perfiles',async()=>{
 const db=fakeDb(),b=browser(db);db.online=false;
 await b.api.save(mid,{a:'primera'});await b.api.save(mid,{a:'última'});
 assert.equal(await b.api.beforeLogout(),false);
 const b2=browser(db,{store:b.store,who:'alumno-B'});db.online=true;
 await b2.api.resume();await b2.online();
 assert.deepEqual(copy(b2.api.getState(mid)),{});assert.equal(db.writes.length,0);
 await b2.api.save(mid,{a:'B'});assert.equal(b.store.size,1);
 const resumed=browser(db,{store:b.store});await resumed.api.resume();
 assert.deepEqual(db.peek().state,{a:'última'});assert.deepEqual(db.peek('alumno-B').state,{a:'B'});
 assert.equal(resumed.api.status(mid),'synced');assert.equal(resumed.store.size,0);
});
test('La docente y una identidad que no coincide no generan registros',async()=>{
 const db=fakeDb(),b=browser(db,{role:'teacher'});
 await b.api.save(mid,{a:1});b.state.profile.role='student';b.state.user.id='B';
 await b.api.save(mid,{a:'B'});await b.api.resume();assert.equal(db.calls.length,0);assert.equal(b.store.size,0);
});
test('Fallo de almacenamiento local visible y recuperación de la copia en memoria',async()=>{
 const db=fakeDb(),b=browser(db,{noStorage:true});db.online=false;
 await b.api.save(mid,{a:'x'});assert.equal(b.api.status(mid),'memory');
 assert.equal(b.store.size,0);await b.online();assert.equal(db.peek().state.a,'x');
});
test('Dos inserciones concurrentes en la misma ficha conservan respuestas distintas',async()=>{
 const db=fakeDb(),a=browser(db),b=browser(db);
 await Promise.all([a.api.save(mid,{answers:{x:1}}),b.api.save(mid,{answers:{y:2}})]);
 assert.deepEqual(db.peek().state.answers,{x:1,y:2});
 assert.deepEqual([a.api.status(mid),b.api.status(mid)].sort(),['merged','synced']);
 assert.equal(db.map.size,1);assert.equal(db.writes.length,2);
});
test('Dos ventanas sobre revisión existente combinan controles de la misma página',async()=>{
 const db=fakeDb(),payload=(a,b)=>({dom:{controls:[{id:'uno',value:a},{id:'dos',value:b}]}});
 await browser(db).api.save(mid,payload('',''));
 const a=browser(db),b=browser(db);a.api.getState(mid);b.api.getState(mid);
 await a.api.save(mid,payload('x',''));await b.api.save(mid,payload('','y'));
 assert.deepEqual(db.peek().state,payload('x','y'));assert.equal(b.api.status(mid),'merged');
 assert(db.calls.filter(c=>c.op==='update').every(c=>!!c.filters.updated_at));
});
test('La misma pregunta editada de dos formas conserva ambos borradores y espera decisión',async()=>{
 const db=fakeDb(),payload=t=>({bridge:{activity:{run:{answers:{q:t}}}}});
 await browser(db).api.save(mid,payload('base'));
 const a=browser(db),b=browser(db);
 await a.api.save(mid,payload('A'));await b.api.save(mid,payload('B'));
 assert.equal(b.api.status(mid),'conflict');assert.deepEqual(copy(b.api.getState(mid)),payload('B'));
 assert.deepEqual(db.peek().state,payload('A'));assert.equal(b.store.size,1);
 await b.online();assert.equal(db.writes.length,2);
 const resumed=browser(db,{store:b.store});await resumed.api.resume();
 assert.equal(resumed.api.status(mid),'conflict');assert.deepEqual(db.peek().state,payload('A'));
});
test('La pérdida de la confirmación no duplica el guardado',async()=>{
 const db=fakeDb(),b=browser(db);db.failAfterWrite=true;
 await b.api.save(mid,{v:1});assert.equal(b.api.status(mid),'offline');
 await b.online();assert.equal(b.api.status(mid),'synced');assert.equal(db.writes.length,1);
});
test('Un cambio en vuelo no elimina la edición que llega después',async()=>{
 const db=fakeDb(),b=browser(db);let release;
 db.pause=new Promise(resolve=>release=resolve);
 const request=b.api.save(mid,{answer:'primera'});
 await new Promise(resolve=>setImmediate(resolve));
 b.api.queueSave(mid,{answer:'segunda'});release();await request;
 assert.equal(b.store.size,1);await b.api.flushAll();assert.equal(db.peek().state.answer,'segunda');
 assert.equal(b.store.size,0);
});
test('Un guardado ya iniciado no se atribuye al perfil que entra después',async()=>{
 const db=fakeDb(),b=browser(db);let release;db.pause=new Promise(resolve=>release=resolve);
 const job=b.api.save(mid,{answer:'A'});await new Promise(resolve=>setImmediate(resolve));
 b.state.user.id='B';b.state.profile.id='B';release();await job;
 assert.equal(b.events.length,0);assert.equal(db.peek('B'),undefined);
 assert.deepEqual(copy(b.api.getState(mid)),{});
});
function comparison(){
 // Doble mínimo de la interfaz. Ejecuta los controladores originales de los botones.
 function el(){
  const selectors=new Map();
  return {children:[],dataset:{},append(...nodes){this.children.push(...nodes)},
   replaceChildren(){this.children=[]},setAttribute(){},addEventListener(){},
   close(){this.open=false},showModal(){this.open=true},focus(){},querySelectorAll(){return[]},
   querySelector(q){if(!selectors.has(q))selectors.set(q,el());return selectors.get(q)}};
 }
 const viewer=el();viewer.dataset.materialId=mid;
 const host=viewer.querySelector('[data-sync331]');
 return {dom:{getElementById:id=>id==='ta267MaterialViewer'?viewer:null,createElement:el,addEventListener(){}},
  open(){
   assert.equal(host.dataset.status,'conflict');host.children.at(-1).onclick();
   const dialog=viewer.children.at(-1);assert.equal(dialog.open,true);
   const fields=dialog.querySelector('div').children.map(s=>s.children[1].textContent);
   return {fields,choose:key=>dialog.querySelector('[data-'+key+']').onclick()};
  }};
}
for(const choice of ['local','server']){
 test('Comparar, cancelar y resolver el conflicto · '+choice,async()=>{
  const ui=comparison(),db=fakeDb(),a=browser(db),b=browser(db,{dom:ui.dom});
  await a.api.save(mid,{answers:{x:'A'}});await b.api.save(mid,{answers:{x:'B'}});
  const first=ui.open();assert.deepEqual(first.fields,['B','A']);first.choose('cancel');
  assert.equal(db.writes.length,1);assert.equal(b.store.size,1);
  ui.open().choose(choice);await b.api.flushAll();
  const expected=choice==='local'?'B':'A';
  assert.equal(db.peek().state.answers.x,expected);assert.equal(b.api.getState(mid).answers.x,expected);
  assert.equal(b.store.size,0);assert.equal(b.api.status(mid),'synced');
 });
}
test('Si llega una tercera edición mientras se compara, se pide otra decisión',async()=>{
 const ui=comparison(),db=fakeDb(),a=browser(db),b=browser(db,{dom:ui.dom});
 await a.api.save(mid,{answers:{x:'A'}});await b.api.save(mid,{answers:{x:'B'}});
 const d=ui.open();await a.api.save(mid,{answers:{x:'C'}});
 d.choose('local');await b.api.flushAll();assert.equal(db.peek().state.answers.x,'C');
 assert.equal(b.api.status(mid),'conflict');assert.deepEqual(ui.open().fields,['B','C']);
});
test('Una actualización de lectura no reemplaza un borrador local pendiente',async()=>{
 const db=fakeDb(),a=browser(db),b=browser(db);
 await a.api.save(mid,{answers:{x:'A'}});await b.api.refresh(mid);
 assert.equal(b.api.getState(mid).answers.x,'A');
 db.online=false;await b.api.save(mid,{answers:{x:'B'}});db.online=true;
 await a.api.save(mid,{answers:{x:'C'}});await b.api.refresh(mid);
 assert.equal(b.api.getState(mid).answers.x,'B');await b.online();
 assert.equal(b.api.status(mid),'conflict');assert.equal(db.peek().state.answers.x,'C');
});
test('El porcentaje no marca una entrega. Una entrega verificada se conserva',async()=>{
 const db=fakeDb(),a=browser(db);
 await a.api.save(mid,{v:1},{progressPercent:100,completed:true});assert.equal(db.peek().completed,false);
 await a.api.save(mid,{v:2},{verifiedBy:'exam',completed:true});assert.equal(db.peek().completed,true);
 await a.api.save(mid,{v:3},{completed:false});assert.equal(db.peek().completed,true);
});
test('Antes de cerrar se recibe y guarda el último mensaje del marco activo',async()=>{
 const db=fakeDb(),listeners=new Set();
 const emit=data=>{for(const fn of [...listeners])fn({data,source:frame.contentWindow})};
 const frame={dataset:{tribecaProgressMaterial:mid},hasAttribute:()=>false,contentWindow:{
  postMessage(req){
   assert.equal(req.type,'TRIBECA_RESOURCE_PROGRESS_FLUSH');
   emit({type:'TRIBECA_RESOURCE_PROGRESS_SAVE',materialId:mid,owner:uid,state:{activity:{answers:{uno:'edición final'}}}});
   emit({type:'TRIBECA_FLUSHED_331',owner:uid,token:req.token})
  }
 }};
 const document={addEventListener(){},querySelectorAll:()=>[frame]};
 const window={TribecaAuth:{client:db,profile:{id:uid,role:'student'},data:{resourceProgress:[]}},
  addEventListener:(k,fn)=>{if(k==='message')listeners.add(fn)},removeEventListener:(k,fn)=>listeners.delete(fn),dispatchEvent(){}};
 vm.runInNewContext(source,{window,document,clearTimeout,setTimeout,CustomEvent:class{},localStorage:{getItem(){},setItem(){},removeItem(){}}});
 await window.TribecaProgress.finishFrame(document);await window.TribecaProgress.flushAll();
 assert.equal(db.peek().state.bridge.activity.answers.uno,'edición final');
 assert.equal(listeners.size,1);
});
