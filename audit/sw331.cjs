'use strict';
// Sin red ni sesión. Desde la raíz, node --test audit/sw331.cjs
// Para comprobar otras copias: node audit/sw331.cjs ruta/worker.js ruta/indice.html
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const worker = fs.readFileSync(process.argv[2]||'service-worker.js','utf8');
const index = fs.readFileSync(process.argv[3]||'index.html','utf8');
const root='https://qa.example.test/tribeca-aula-v0.1/';
const prior='tribeca-aula-static-v329-3';
const current=worker.match(/const TRIBECA_CACHE = '([^']+)'/)[1];
const auth='./'+index.match(/src="(supabase-auth\.js[^"]*)"/)[1];
const theme='./'+index.match(/href="(tribeca-varsity-minimal[^"]*)"/)[1];
const pathId=x=>new URL(typeof x==='string'?x:x.url,root).href;

function rig({fail,failWrite,badType,html=index}={}){
 const listeners={}, maps=new Map(),got=[];
 let skips=0,claims=0;
 const newCache=name=>{
  const data = new Map(); maps.set(name,data);
  return data;
 };
 newCache(prior).set(pathId('./index.html'),new Response('anterior'));
 newCache('otros');
 const caches={
  keys:async()=>Array.from(maps.keys()),
  delete:async k=>maps.delete(k),
  async open(n){
    const map=maps.get(n)||newCache(n);
    return {
     async put(k,v){if(failWrite===k)throw Error('Storage unavailable');map.set(pathId(k),v.clone())},
     async match(k){return map.get(pathId(k))?.clone()}
    }
  }
 };
 const fetch=async path=>{
   got.push(path);
   if(path===fail) return new Response('fail',{status:503});
   if(typeof path!=='string')throw Error('No network');
   let body='archivo QA', type='text/plain';
   if(path.endsWith('.html')){type='text/html';body=html;}
   if(/\.js(\?|$)/.test(path))type='application/javascript';
   if(/\.css(\?|$)/.test(path))type='text/css';
   return new Response(body,{status:200,headers:{'Content-Type':path===badType?'text/html':type+'; charset=utf-8'}});
 };
 const self={location:new URL('service-worker.js',root),addEventListener:(k,cb)=>listeners[k]=cb,
  skipWaiting:async()=>{skips++},clients:{claim:async()=>{claims++}}};
 vm.runInNewContext(worker,{URL,Response,caches,self,fetch,AbortController,clearTimeout,setTimeout:(...args)=>setTimeout(...args).unref()});
 const run=async(name,path='./',mode='navigate',method='GET')=>{
  let promise;
  listeners[name]({request:{url:pathId(path),mode,method},waitUntil:v=>{promise=v},respondWith:v=>{promise=v}});
  return promise;
 };
 return {maps,got,run,skips:()=>skips,claims:()=>claims};
}
for(const [msg,params] of [
 ['falla el tema',{fail:theme}],['falla un script',{fail:auth}],['falla el índice',{fail:'./index.html'}],
 ['falla el almacenamiento',{failWrite:auth}],['llega HTML en vez de JS',{badType:auth}],
 ['las versiones no coinciden',{html:index.replace(/data-ui-version="[^"]+"/,'data-ui-version="0"')}],
 ['hay un script sin precargar',{html:index.replace('</body>','<script src="otra.js"></script></body>')}]
])test('Conserva el paquete anterior si '+msg,async()=>{
 const q=rig(params);
 await assert.rejects(q.run('install'));
 assert.equal(q.skips(),0);assert.equal(q.claims(),0);
 assert.equal(q.maps.has(current),false);
 assert.equal(await q.maps.get(prior).get(pathId('./index.html')).text(),'anterior');
});
test('Una imagen opcional no impide preparar el paquete ni fuerza recargar la actividad',async()=>{
 const q=rig({fail:'./assets/logo-tribeca.png'});
 await q.run('install');
 assert.equal(q.skips(),1);assert(q.maps.has(prior));
 await q.run('activate');
 assert.equal(q.claims(),1);assert(q.maps.has('otros'));assert(!q.maps.has(prior));
 const before=q.got.length;
 assert.equal(await (await q.run('fetch','?desde=pwa')).text(),index);
 assert.equal(await (await q.run('fetch',auth,'cors')).text(),'archivo QA');
 assert.equal(q.got.length,before);
 assert.equal(q.maps.get(current).has(pathId('?desde=pwa')),false);
});
test('Si la caché se ha vaciado entre instalación y activación se retiene la anterior',async()=>{
 const q=rig();await q.run('install');q.maps.get(current).delete(pathId(auth));
 await q.run('activate');assert(q.maps.has(prior));assert.equal(q.claims(),0);
});
test('No interfiere con otros sitios, ámbitos o escrituras',async()=>{
 const q=rig();
 assert.equal(await q.run('fetch','https://other.example/recursos/a.js','cors'),undefined);
 assert.equal(await q.run('fetch','../otra/index.html'),undefined);
 assert.equal(await q.run('fetch','index.html','cors','POST'),undefined);assert.equal(q.got.length,0);
});
function controller({login=false,profile,loaded=false}={}){
 const actions={},removed=new Set(),root={removeAttribute:k=>removed.add(k),toggleAttribute:(k,f)=>root[k]=f};
 const fake={querySelector:()=>({}),addEventListener:(k,f)=>actions[k]=f};
 const ids={tribecaBoot:{...fake,remove(){removed.add('screen')}},inicio:{children:[{}],querySelector:()=>null},tribecaBootRetry:{...fake},tribecaAuthOverlay:{...fake,hidden:!login},'ta276-sidebar':fake,'ta276-mobile-bar':fake};
 const link={sheet:loaded?{cssRules:[{}]}:null,media:'print',addEventListener:(k,f)=>actions[k]=f};
 const doc={documentElement:root,readyState:'complete',body:{classList:{contains:k=>k==='auth-locked'?login:k==='ta276-shell'}},getElementById:k=>ids[k],querySelector:()=>link,addEventListener:(k,f)=>actions[k]=f};
 const src=index.match(/<script id="tribeca-startup-controller-v278">([\s\S]*?)<\/script>/)[1];
 vm.runInNewContext(src,{window:{TribecaAuth:{user:{id:'qa'},profile}},document:doc,MutationObserver:class{observe(){}disconnect(){}},setTimeout(){},clearTimeout(){}});
 return {root,actions,link,shown:()=>removed.has('screen')&&removed.has('data-tribeca-boot')};
}
test('El inicio de sesión se presenta incluso si faltan estilos y admite recuperar el tema después',()=>{
 const c=controller({login:true});assert(c.shown());assert(c.root['data-tribeca-basic']);
 c.link.sheet={cssRules:[]};c.actions.load();assert(c.root['data-tribeca-basic']);
 c.link.sheet={cssRules:[{}]};c.actions.error({type:'error'});assert(c.root['data-tribeca-basic']);
 c.actions.load({type:'load'});assert(!c.root['data-tribeca-basic']);assert.equal(c.link.media,'all');
});
test('La navegación básica solo se muestra al resolver la identidad activa',()=>{
 for(const profile of [null,{id:'otro'},{id:'qa',archived:true},{id:'qa',active:false}]){
   assert(!controller({profile}).shown());assert(!controller({profile,loaded:true}).shown());
 }
 for(const loaded of [true,false]){
   const c=controller({profile:{id:'qa',active:true},loaded});
   assert(c.shown());assert.equal(c.root['data-tribeca-basic'],!loaded);
 }
});

test('Un reinicio tras guardar el índice admite retomar la misma instalación',async()=>{
 const q=rig();await q.run('install');await q.run('install');assert.equal(q.skips(),2);
 q.maps.get(current).set(pathId(auth),new Response('Contenido previo'));
 await assert.rejects(q.run('install'));
 assert.equal(await q.maps.get(current).get(pathId(auth)).text(),'Contenido previo');
});
test('La navegación directa a un script no sobrescribe la copia validada',async()=>{
 const q=rig();
 await q.run('install');await q.run('activate');
 const n=q.got.length;
 assert.equal(await(await q.run('fetch',auth,'navigate')).text(),'archivo QA');
 assert.equal(q.got.length,n);
});
