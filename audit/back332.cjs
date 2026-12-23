'use strict';
// Desde la raíz, node audit/back332.cjs [archivo de la aplicación].
// Código real en dos contextos artificiales de navegación sin servidor.
const {test}=require('node:test');
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||'supabase-auth.js','utf8');
function part(first,last){
 const a=src.indexOf(first),b=src.indexOf(last,a+first.length);
 assert(a>=0&&b>a,first);return src.slice(a,b);
}
function exercise(){
 const State={profile:{id:'qa'},activeInlineSection:null,activeInlineOptions:{}},events=[],moves=[],screens=[],answer=[];
 const root='https://example.test/aula/',location={href:root,hash:''};
 let at=0,d=null,hold=false,unblock,clicked;
 const entries=[{st:null,url:root}];
 function set(idx){at=idx;location.href=entries[at].url;location.hash=new URL(location.href).hash}
 const history={
   get state(){return entries[at].st},
   pushState(st,unused,url){entries.splice(at+1,entries.length,{st,url});set(at+1)},
   replaceState(st,unused,url){entries[at]={st,url};set(at)},
   back(){this.go(-1)},
   go(n){moves.push(n)}
 };
 const testWindow={TribecaProgress:{
  async finishFrame(view){assert(view.open);events.push('recoger');if(hold)await new Promise(r=>unblock=r);events.push('recogido')},
  flushWithin(view){assert.equal(view.removed,false);events.push('guardar')}
 }};
 const document={getElementById:()=>d,body:{classList:{remove(){}}},querySelector:()=>null};
 const ctx={State,history,location,URL,URLSearchParams,document,window:testWindow,toast:msg=>events.push('aviso'),
  confirm(){events.push('pregunta');return answer.shift()??false},studioRefreshV268(){},trigger:null,ensureMathCalculatorWidget(){},
  renderInlineSection(id,opts){State.activeInlineSection=id;State.activeInlineOptions=opts;screens.push(id);ctx.setTribecaHistory(id,opts)},
  showHomePage(){State.activeInlineSection=null;State.activeInlineOptions={};screens.push('home');ctx.setTribecaHistory('home')},
  openWorkspaceMaterialV267(id,fromHistory){assert(fromHistory);open(id,true)}};
 vm.createContext(ctx);
 vm.runInContext(part('  function baseAppUrl()', '  function openAppSectionInNewTab('),ctx);
 ctx.ensureTribecaHistoryState();
 const go=id=>ctx.renderInlineSection(id,{});
 function open(id,fromHistory=false){
  const handlers={};
  d={open:true,removed:false,addEventListener(k,f){(handlers[k]??=[]).push(f)},
   close(){this.open=false;events.push('cierre');for(const f of handlers.close)f()},
   querySelectorAll:()=>[],querySelector(sel){return sel==='[data-ta267-viewer-close]'?{addEventListener(k,fn){clicked=fn}}:null},
   remove(){this.removed=true;events.push('retirado');d=null}};
  const snippet=part('    if(!fromHistory){try{ta332Write(', "    d.querySelector('[data-ta267-viewer-close]').focus();");
  vm.runInContext('(function(d,id,fromHistory){'+snippet+'})',ctx)(d,id,fromHistory);
 }
 async function move(n){set(at+n);await ctx.ta332Pop({state:history.state})}
 return {go,open,move,ctx,State,answer,history,entries,events,moves,screens,location,click:()=>clicked(),viewer:()=>d,
   pause(){hold=true},release(){unblock()}};
}
test('Atrás espera la última respuesta y conserva la materia sin un doble retroceso',async()=>{
 const b=exercise();b.go('subjects');b.open('m1');b.pause();
 const pending=b.move(-1);
 assert(b.viewer().open);assert.deepEqual(b.events,['recoger']);b.release();await pending;
 assert.deepEqual(b.events,['recoger','recogido','cierre','guardar','retirado']);
 assert.deepEqual(b.moves,[]);assert.deepEqual(b.screens,['subjects']);assert.equal(b.viewer(),null);
 await b.move(1);assert(b.viewer().open);assert.equal(b.entries.length,3);
});
test('Botón Volver y doble clic producen un único retroceso sin entradas nuevas',async()=>{
 const b=exercise();b.go('subjects');b.open('m1');
 await Promise.all([b.click(),b.click()]);assert.deepEqual(b.moves,[-1]);
 await b.move(b.moves.shift());assert.equal(b.viewer(),null);
 assert.deepEqual(b.screens,['subjects']);assert.equal(b.history.state.id,'subjects');
});
test('Si la recogida falla, permanece la actividad y se restaura la ruta',async()=>{
 const b=exercise();b.go('subjects');b.open('m1');
 b.ctx.window.TribecaProgress.finishFrame=async()=>{throw Error('Prueba')};
 await b.move(-1);assert.deepEqual(b.moves,[1]);assert(b.viewer().open);
 await b.move(b.moves.shift());assert.equal(b.history.state.ta267Viewer,'m1');assert(b.viewer().open);
});
test('Cancelar Atrás en ficha conserva el borrador y la pila, y confirmar sale una sola vez',async()=>{
 const b=exercise();b.go('subjects');b.go('studentProfiles');
 const url=b.location.href,draft={notes:'texto ficticio'};
 b.State.ta280={dirty:true,draft};b.answer.push(false,true);
 await b.move(-1);assert.deepEqual(b.moves,[1]);await b.move(b.moves.shift());
 assert.equal(b.location.href,url);assert.equal(b.State.ta280.draft,draft);
 assert.equal(b.State.activeInlineSection,'studentProfiles');assert.equal(b.entries.length,3);
 await b.move(-1);assert.equal(b.State.ta280.draft,null);assert(!b.State.ta280.dirty);
 assert.equal(b.history.state.id,'subjects');assert.equal(b.entries.length,3);assert.deepEqual(b.events,['pregunta','pregunta']);
});
test('Cancelar Adelante devuelve a la ficha sin perder la entrada siguiente',async()=>{
 const b=exercise();b.go('studentProfiles');b.go('calendar');await b.move(-1);
 b.State.ta280={dirty:true,draft:{}};await b.move(1);assert.deepEqual(b.moves,[-1]);
 await b.move(b.moves.shift());assert.equal(b.history.state.id,'studentProfiles');assert.equal(b.entries.length,3);
});
test('El guardado de una ficha impide salir sin pedir descartar y se respeta un salto de dos entradas',async()=>{
 const b=exercise();b.go('subjects');b.go('studentProfiles');b.State.ta280={dirty:true,saving:true};
 await b.move(-2);assert.deepEqual(b.moves,[2]);assert.equal(b.events.length,0);
 await b.move(2);assert(b.State.ta280.dirty);assert.equal(b.history.state.id,'studentProfiles');
});
test('Si cambia el perfil durante la espera, no renderiza la navegación anterior',async()=>{
 const b=exercise();b.go('subjects');b.open('m1');b.pause();const pending=b.move(-2);
 b.State.profile={id:'nuevo'};b.release();await pending;assert.deepEqual(b.screens,['subjects']);
});
