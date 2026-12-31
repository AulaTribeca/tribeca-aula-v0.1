(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('root'),modal=$('modal'),route=new URLSearchParams(location.hash.slice(1));
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const button=(act,txt,cls='minor',attrs='')=>'<button class="'+cls+'" data-do="'+act+'" '+attrs+'>'+txt+'</button>';
const av=(look,mode='idle')=>'<span class="ava">'+avatarHTML(look,mode)+'</span>';
let screenId=route.get('show'),focus=route.get('quiz')||'';
const project=!!screenId;
let client,identity,home,state,epoch=0,busy=false,polling=0,controller,stamp='',roster='',draft=false,offset=0,toastId,clockDigit=-1,preflight=-1,record=null,awake;
let errorCount=0,attempt=0,clearPodium;
const now=()=>performance.now()+offset;
const music=piqueMusic($('music'),toast);
const live=piqueLive({project,call,esc,now});
const confirmed=new Set();
function teacherLobby(s){return !project&&s?.host===true&&s.phase==='lobby'}
function checkReady(s,old){
 if(!teacherLobby(s)){
  if(teacherLobby(old)){confirmed.clear();FX.clearReady();if($('alert').classList.contains('ready-note'))$('alert').hidden=true}
  return
 }
 const entering=!teacherLobby(old)||old.id!==s.id;
 if(entering){confirmed.clear();FX.clearReady()}
 const added=[];
 for(const p of s.players){
  if(!p.ready||confirmed.has(p.tag))continue;
  confirmed.add(p.tag);
  if(!entering)added.push(p.nick)
 }
 if(!added.length)return;
 if(FX.isOn())FX.notifyReady(added.length);
 toast(added.length===1?added[0]+' ha pulsado «Listo».':added.length<=4?added.join(', ')+' han pulsado «Listo».':added.length+' participantes han pulsado «Listo».',true)
}
function toast(message,ready=false){clearTimeout(toastId);$('alert').classList.toggle('ready-note',ready);$('alert').textContent=message;$('alert').hidden=false;toastId=setTimeout(()=>$('alert').hidden=true,ready?2700:4400)}
function pressed(el,value){el.setAttribute('aria-pressed',String(value))}
$('motion').onclick=()=>{const q=document.body.classList.toggle('quiet');pressed($('motion'),!q);$('motion').title=q?'Animar los focos':'Pausar los focos'};
$('sound').onclick=()=>pressed($('sound'),FX.toggle());
async function fullscreen(){
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'})}}
 catch{toast('Vista ampliada. El navegador mantiene sus barras.')}
}
$('full').onclick=fullscreen;
async function wake(){if(state&&state.phase!=='end'&&!document.hidden&&navigator.wakeLock&&!awake)try{awake=await navigator.wakeLock.request('screen');awake.onrelease=()=>awake=null}catch{}}
function expand(){if(!document.fullscreenElement&&document.fullscreenEnabled)fullscreen();wake()}
function onExit(){live.reset();FX.clearReady();if(awake)awake.release().catch(()=>{});music.stop()}
window.addEventListener('pagehide',onExit);
// Switching to a projector URL in the same tab must discard all teacher controls.
window.addEventListener('hashchange',()=>{
 const nextRoute=new URLSearchParams(location.hash.slice(1));
 const newPin=nextRoute.has('pin')&&!project&&!state&&!home?.host;
 if(nextRoute.get('show')===screenId&&!newPin)return;
 document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 invalidate();onExit();location.reload()
});
async function call(op,args={},poll=false){
 const ctrl=new AbortController();if(poll)controller=ctrl;
 const timeout=setTimeout(()=>ctrl.abort(),poll?5400:11500);
 try{
 const req=client.rpc('pique_v1',{p_action:op,p_payload:{...args,v:343}});
 const {data,error}=await(req.abortSignal?req.abortSignal(ctrl.signal):req);
 if(error)throw Error(error.code==='P0001'?error.message:'No se ha podido confirmar la operación. Comprueba tu conexión.');
 if(!data||data.error){const err=Error(data?.error||'No se ha recibido respuesta.');err.left=data?.left;throw err}
 return data;
 }finally{clearTimeout(timeout);if(controller===ctrl)controller=null}
}
function wardrobe(){
 invalidate();
 $('subtitle').textContent='Vestuario de prueba';
 root.className='scene dress';
 root.innerHTML='<div id="dressing"></div>';
 const example='tribeca.pique.preview.105';
 let stored=home?.host?home.demo_look:null;
 if(!identity)try{stored=JSON.parse(localStorage.getItem(example))}catch{}
 const ref=route.has('extras')||route.has('ropa');
 const look=PiqueLooks.normal((!ref&&stored)||PiqueLooks.presets[24]);
 const demoRacks=new Map([['marcas',['Marcas',32]],['uniformes',['Uniformes',24]],['urbana',['Urbana y hip hop',12]],['preppy',['Preppy',18]],['estampados',['Estampados',30]],['disfraces',['Disfraces',52]],['chef',['Uniformes',27]],['pirata',['Disfraces',54]],['novedades',['Novedades',80]]]);
 const outfit=route.has('vestuario')&&demoRacks.get(route.get('ropa'));
 if(outfit){
  piqueCloset.change(look,13,outfit[1]);
  if(piqueCloset.paired[outfit[1]])piqueCloset.change(look,11,piqueCloset.paired[outfit[1]]);
 }
 const test=route.get('extras');
 
 if(test==='pokemon'){
  piqueCloset.change(look,11,46);
 }
 if(test==='mechones'){look[54]=3;look[55]=0xe582b5}
 if(test==='bandanas')piqueCloset.change(look,11,13);
 if(test==='stickers')piqueCloset.change(look,51,1);
 if(test==='rastas')piqueCloset.change(look,3,134);
 if(test==='gorros'){look[39]=4;piqueCloset.change(look,11,1);look[20]=PiqueLooks.rgb('#475f89')}
 const finish=async saved=>{
  if(identity){await leaveWardrobe();if(saved)toast('Avatar guardado.');return}
  invalidate();
  $('subtitle').textContent='Vestuario de prueba';
  root.innerHTML='<section class="center pq-sample"><h2>'+(saved?'Avatar guardado':'Has salido sin guardar')+'</h2>'+
   (saved||stored?avatarHTML(saved||stored,'idle'):'')+
   (saved?'<p>La prueba se ha guardado en este navegador.</p>':'')+
   '<button type="button" class="primary" id="sample-again">Abrir el vestuario</button><a href="./">Ir a Tribeca Aula</a></section>';
  $('sample-again').onclick=()=>{route.delete('extras');route.delete('ropa');route.delete('tienda');history.replaceState(null,'',location.pathname+location.search+'#vestuario');wardrobe()};
 };
 drawDress($('dressing'),{look,rack:outfit?.[0],test,teacher:!!identity,demo:true},async({look})=>{
  if(identity)await call('save_demo',{look});
  else try{localStorage.setItem(example,JSON.stringify(look))}catch{throw Error('El navegador no permite guardar la prueba.')}
  await finish(look)
 },()=>finish(null));
}
function leaveWardrobe(){
 route.delete('vestuario');route.delete('ropa');route.delete('tienda');route.delete('extras');
 history.replaceState(null,'',location.pathname+location.search+(route.size?'#'+route.toString():''));
 if(identity)return start();
 return boot();
}
const api={call,toast,wardrobe,refresh:()=>start(),open:s=>enter(s),history:id=>piqueHistory(id,api),report:id=>piqueReport(id,api)};
function invalidate(){clearPodium?.();clearPodium=null;live.reset();epoch++;clearTimeout(polling);controller?.abort();state=null;stamp=roster='';record=null;busy=false;draft=false;document.body.classList.remove('reading');$('pre').hidden=true;if(modal.open)modal.close();root.className='';root.innerHTML='';$('subtitle').textContent='';errorCount=0;clockDigit=preflight=-1}
function fail(msg){invalidate();onExit();root.innerHTML='<div class="center"><h1 class="logo">PIQUE</h1><p>'+esc(msg)+'</p><a class="primary" href="./">Ir a Tribeca Aula →</a>'+button('reload','Volver a intentar')+'</div>'}
async function start(initial=false){
 invalidate();onExit();
 const run=epoch;
 root.innerHTML='<div class="center"><span class="kicker">Cargando Pique…</span></div>';
 try{
 home=await call('home');if(run!==epoch)return;
 if(project){
   if(!home.host)throw Error('Esta vista solo está disponible para la profesora.');
   $('back').hidden=$('brand').disabled=true;document.body.classList.add('project');
   await enter(await call('state',{room:screenId}));return;
 }
 if(home.host){
 $('subtitle').textContent='Biblioteca docente';root.className='shelf';root.replaceChildren();drawLibrary(root,home,focus,api)
 }else{
 // Only teachers use the quiz in a unit link. The PIN selects the student's room.
 const code=initial?compactPin(route.get('pin')):'';
 if(route.has('pin')||route.has('quiz')){
  focus='';route.delete('quiz');route.delete('pin');
  history.replaceState(null,'',location.pathname+location.search+(route.size?'#'+route.toString():''))
 }
 joinView();
 if(code){$('code').value=code;await join(code)}
 }
 }catch(e){if(run===epoch)fail(e.message)}
}
async function myWardrobe(){
 const version=epoch;
 const data=state?.phase==='end'||!Object.hasOwn(home,'look')?await call('store'):home;
 if(version!==epoch)return;
 invalidate();
 $('subtitle').textContent='Mi vestuario';
 root.className='scene dress';
 root.innerHTML='<div id="dressing"></div>';
 drawDress($('dressing'),{look:data.look||PiqueLooks.presets[24],personal:true},async ({look})=>{
  const run=epoch;
  await call('save_outfit',{look});
  if(epoch===run){toast('Avatar guardado para tu próxima partida.');await start()}
 },()=>start());
}
const scored=r=>r.phase==='end'&&r.complete===true;
function compactPin(value){return String(value??'').replace(/\s+/g,'')}
function joinView(){
 $('subtitle').textContent='Tribeca Aula';
 root.innerHTML='<section class="center welcome"><div class="mascots">'+[PiqueLooks.presets[26],home.look||PiqueLooks.presets[24],PiqueLooks.presets[25]].map(l=>av(l,'idle')).join('')+'</div><div><h1 class="logo">PIQUE</h1><p class="kicker">Tribeca Aula</p></div>'+
 '<form id="enter"><label for="code">PIN de la partida</label><input id="code" required inputmode="numeric" autocomplete="off" placeholder="000000" pattern="[0-9]{6}" maxlength="16" title="Introduce las seis cifras del PIN" aria-describedby="warn"><button class="primary">Entrar en la sala →</button><div id="warn" role="alert"></div></form>'+
 '<div class="pq-entry-actions">'+(home.resume?button('resume','Volver a mi partida'):'')+button('wardrobe','Editar mi avatar','record')+
 (home.rooms.some(scored)?button('played','Mis resultados'):'')+'</div></section>';
 const input=$('code');
 input.oninput=()=>{
  const pin=compactPin(input.value);
  if(pin!==input.value)input.value=pin;
  $('warn').textContent=''
 };
 $('enter').onsubmit=e=>{e.preventDefault();expand();join(compactPin(input.value))}
}
async function join(pin){
 if(busy)return;
 if(!/^[0-9]{6}$/.test(pin)){$('warn').textContent='Introduce el PIN de seis cifras de la sala.';$('code').select();return}
 busy=true;
 const no=epoch;
 try{const s=await call('join',{pin});if(no===epoch)await enter(s)}
 catch(e){if(no===epoch&&$('warn')){$('warn').textContent=e.message;$('code').select()}}
 finally{busy=false}
}
function played(){
 const choices=new Map(home.rooms.filter(scored).map(r=>[r.quiz,r.title||home.decks.find(d=>d.id===r.quiz)?.title||({'english-u4':'Entertain us!','english-u4-mix':'Entertain us! · Pop culture'}[r.quiz]||r.quiz)]));
 popup('Mis resultados',Array.from(choices).map(([id,title])=>'<p class="histrow">'+esc(title)+button('viewhistory','Clasificación','minor','data-id="'+esc(id)+'"')+'</p>').join('')+
 home.rooms.filter(scored).map(r=>'<p class="histrow"><span>'+esc(choices.get(r.quiz))+'<br><small>'+new Date(r.created).toLocaleDateString('es-ES')+'</small></span>'+button('previous','Resultado →','minor','data-id="'+esc(r.id)+'"')+'</p>').join(''))
}
async function enter(s){
 invalidate();const run=epoch;draft=s.phase==='lobby'&&!s.host&&!s.players.find(p=>p.me)?.ready;
 accept(s,performance.now());wake();schedule();
 if(s.phase==='end')return;
 try{
  const board=await call('history',{quiz:s.quiz});
  if(state?.id!==s.id)return;record=board[0]||null;writeRecord();
 }catch{}
}
// Keep a projection in a second tab on this device with its teacher between rooms.
let displays;
try{displays=new BroadcastChannel('tribeca.pique.display')}catch{}
if(project&&displays)displays.onmessage=async({data})=>{
 if(!state?.host||state.id!==data?.from||screenId!==data.from||!data.to||data.to===screenId)return;
 const from=screenId;
 try{
  const next=await call('state',{room:data.to});
  if(!next.host||next.id!==data.to||screenId!==from||state?.id!==from)return;
  screenId=next.id;
  history.replaceState(null,'','#show='+encodeURIComponent(screenId));
  await enter(next)
 }catch{toast('Vuelve a abrir la proyección desde la nueva sala.')}
};
async function switchTo(next){
 const from=state.id;
 if(focus&&next.quiz!==focus){
  focus='';route.delete('quiz');route.delete('pin');
  history.replaceState(null,'',location.pathname+location.search+(route.size?'#'+route.toString():''))
 }
 if(state.host&&next.host)displays?.postMessage({from,to:next.id});
 await enter(next)
}
function writeRecord(){if($('record'))$('record').textContent=record?'Récord · '+record.nick+' · '+record.points+' pts':'Clasificación histórica'}
function schedule(delay){
 clearTimeout(polling);if(!state||state.phase==='end')return;
 const slow=document.hidden&&!teacherLobby(state);
 polling=setTimeout(poll,delay??(slow?4200:state.phase==='open'?950:state.phase==='lobby'?1250:1050))
}
async function poll(){
 if(!state||busy||controller)return;
 const e=epoch,at=performance.now(),room=state.id;
 try{
  const data=await call('state',{room},true);
  if(e!==epoch||busy)return;
  if(errorCount)toast('Conexión recuperada.');errorCount=0;
  accept(data,at)
 }catch(x){if(epoch!==e||busy)return;if(x.left){toast(x.message);return start()}if(++errorCount===2)toast('Reconectando con la sala…')}
 finally{if(e===epoch&&!busy)schedule()}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();if(state?.phase!=='end')schedule(0)}});
window.addEventListener('online',()=>schedule(0));
async function act(op,extra={}){
 if(!state||busy)throw Error('Espera a que se confirme la acción anterior.');
 busy=true;controller?.abort();clearTimeout(polling);const e=++epoch,at=performance.now();
 try{
  const s=await call(op,{room:state.id,n:state.n,rev:state.rev,...extra});
  if(epoch!==e)return;
  if(op==='style')draft=false;
  accept(s,at);
  if(op==='style'&&!extra.discard){FX.play('hit');piqueBurst()}
 }catch(er){if(er.left){start()}throw er}
 finally{if(epoch===e){busy=false;schedule()}}
}
function accept(s,since,redraw=false){
 if(state&&s.id===state.id&&s.rev<state.rev)return;
 const old=state,at=performance.now();
 const sample=Number(s.now)-(since+at)/2;
 if(!redraw){if(!old||Math.abs(sample-offset)>250)offset=sample;else if(at-since<600)offset=.75*offset+.25*sample;}
 state=s;
 const me=s.players.find(p=>p.me);
 const mode=s.phase==='lobby'&&draft?'dress':s.phase;
 const key=[s.id,mode==='dress'?0:s.rev,mode,me?.answered,me?.choice].join('|');
 if(modal.open&&modal.dataset.mode==='qr'&&s.locked)modal.close();
 if(old?.phase==='lobby'&&s.phase!=='lobby')document.querySelectorAll('dialog[open]').forEach(x=>x.close());
 if(mode!=='lobby'&&mode!=='dress')draft=false;
 if(mode==='dress'&&old&&old.players.find(p=>p.me)?.nick!==me.nick&&root.querySelector('.pqd-identity input'))root.querySelector('.pqd-identity input').value=me.nick;
 if(mode==='lobby'&&me&&old?.players.find(p=>p.me)?.nick!==me.nick&&old?.players.find(p=>p.me)?.ready)toast('Tu apodo ahora es '+me.nick+'.');
 if(key!==stamp){
  stamp=key;roster='';root.className='scene '+mode;root.scrollTop=0;
  document.body.classList.toggle('reading',['open','pause'].includes(s.phase));
  $('subtitle').textContent=s.title;
  if(mode==='dress'){
   root.innerHTML='<div class="salonhead"><span class="kicker">En directo</span><span id="counts"></span>'+button('history','Histórico')+'</div><div id="dressing"></div>';
   drawDress($('dressing'),me,v=>act('style',v),()=>{
    if(!state?.players.find(p=>p.me)?.ready)return act('style',{discard:true});
    draft=false;accept(state,performance.now(),true)
   })
  }else if(mode==='lobby')lobby(s);
  else if(mode==='end'){
   document.querySelectorAll('dialog[open]').forEach(x=>x.close());
   if(awake)awake.release().catch(()=>{});
   finale(s,old?.id===s.id&&old.phase!=='end'||project)
  }
  else if(mode==='pause')root.innerHTML='<div class="center"><span class="kicker">Pregunta '+s.n+' / '+s.total+'</span><h1 class="pauseTitle">En pausa</h1><p>Quedan '+Math.ceil(s.remaining/1000)+' segundos</p>'+(s.host&&!project?live.trigger(s):'')+panel(s,button('next','Reanudar →','primary'))+'</div>';
  else question(s,me);
  if(mode==='show'){
    const hit=me?me.earned>0:s.players.some(p=>p.earned>0);
    FX.play(hit?'hit':'miss');if(hit)piqueBurst()
  }
 }
 if($('counts'))$('counts').textContent=s.players.filter(p=>p.online).length+' en la sala';
 checkReady(s,old);
 if(mode==='lobby')rosterView(s);
 if($('count'))$('count').textContent=s.players.filter(p=>p.answered).length+' de '+s.players.length+(s.host&&!project?'':s.players.length===1?' respuesta':' respuestas');
 live.update(s);
 if(modal.open&&modal.dataset.mode==='people')updatePeople();
 tick()
}
function panel(s,main){
 if(!s.host||project)return '';
 return '<div class="panel">'+button('people','Participantes')+button('project','Proyectar')+
 (s.phase==='lobby'?button('lock',s.locked?'Abrir entradas':'Cerrar entradas'):'')+
 (s.n===s.total&&s.phase==='show'?'':button('stop',s.phase==='lobby'?'Cerrar sala':'Terminar','danger'))+main+'</div>'
}
function lobbyRules(s){
 if(s.quiz==='english-u4-plot-twist')return ' · 100, 150 o 200 puntos por acierto · ⚡ Últimas 6 preguntas con +50 al primer acierto';
 if(s.quiz==='seguro-segurisimo')return ' · 100, 150 o 200 puntos por acierto · ⚡ +50 al primer acierto en las rondas rápidas';
 return s.bonus?' · +50 por cada 3 aciertos seguidos':' · 100 puntos por acierto'
}
function lobby(s){
 const pin=esc(s.pin);
 const test=teacherLobby(s)?button('testReady','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 8H4c0-2 2-3 2-8M10 20q2 3 4 0M3 4 1 8m20-4 2 4"/></svg>Probar aviso','minor ready-bell','title="Sonará una vez por cada participante que pulse Listo"'):'';
 const qr=s.host&&!s.locked?'<button class="roomQR" data-do="qr" title="Ampliar código QR" aria-label="Ampliar código QR"><img width="144" height="144" src="pique/entrada.svg" alt="Abrir Pique"></button>':'';
 root.innerHTML='<div class="lobbyTop">'+qr+'<div><p class="kicker">'+(s.locked?'Acceso cerrado':'PIN de la sala')+'</p><div class="bigpin">'+pin.slice(0,3)+' '+pin.slice(3)+'</div></div>'+
 '<div class="intro"><h1>'+esc(s.title)+'</h1><p>'+s.total+' preguntas'+esc(lobbyRules(s))+'</p></div></div>'+
 '<div class="bar">'+(test?'<div class="ready-tools"><span id="total"></span>'+test+'</div>':'<span id="total"></span>')+button('history','Clasificación histórica','record','id="record"')+'</div>'+
 '<div id="people" class="people"></div>'+
 (s.host?panel(s,button('launch','Empezar →','primary','id="begin"')):'<div class="panel"><span class="waitmsg">¡Listo! Tu profesora podrá revisar tus respuestas.</span>'+button('dress','Editar mi avatar')+'</div>');
 writeRecord()
}
function rosterView(s){
 const list=s.players,key=JSON.stringify(list.map(p=>[p.tag,p.nick,p.look,p.ready,p.online]));
 if(roster===key)return;roster=key;
 const live=list.filter(p=>p.online);
 $('total').textContent=live.length+' en sala · '+live.filter(p=>p.ready).length+' listos';
 if($('begin'))$('begin').disabled=!live.length;
 const board=$('people');board.dataset.size=list.length>14?'many':list.length>6?'mid':'few';
 const old=new Map(Array.from(board.children).map(x=>[x.dataset.id,x]));
 if(!list.length){board.innerHTML='<div class="invite"><div>'+av(PiqueLooks.presets[6])+av(PiqueLooks.presets[0])+av(PiqueLooks.presets[8])+'</div><p>Entra en Pique desde el menú del aula o desde la unidad e introduce el PIN.</p></div>';return}
 board.querySelector('.invite')?.remove();
 for(const p of list){
  const node=old.get(p.tag)||document.createElement('div');old.delete(p.tag);
  node.className='person'+(p.me?' self':'')+(!p.online?' offline':'');node.dataset.id=p.tag;
  if(!node.parentElement)board.append(node);
  const a=p.look.join();
  if(node.dataset.look!==a){
   node.dataset.look=a;node.innerHTML=av(p.look,'enter')+'<bdi></bdi><small></small>';
   if(!teacherLobby(s))FX.play('choose');
  }
  node.querySelector('bdi').textContent=p.nick+(p.me?' · tú':'');node.querySelector('small').textContent=!p.online?'Sin conexión':p.ready?'✓ Listo':'En el vestuario';
 }
 old.forEach(x=>x.remove())
}
const icons=['▲','◆','●','■'];
function question(s,me){
 const show=s.phase==='show';
 const rapid=!!s.rapid,bonus=s.firstBonus||50;
 root.classList.toggle('pq-fast',rapid);
 const lang=String(s.quiz||'').startsWith('english-')?'en':'es';
 const visual=s.visual&&window.piqueVisual?.(s.visual);
 root.classList.toggle('pq-visual',!!visual);
 root.classList.toggle('pq-spanish',lang==='es');
 const text=show?(s.host?'Solución':me?.earned?(rapid&&me.earned>s.stake?'¡Primer acierto! +':'¡Acierto! +')+me.earned+' pts':me?.answered?'Revisa tu elección':'Sin respuesta'):'';
 const next=s.n===s.total?button('finish','Ver podio →','primary'):button('next','Siguiente →','primary');
 root.innerHTML='<div class="qbar"><span>'+s.n+' / '+s.total+'</span><span class="category">'+esc(s.cat)+'</span><span class="stake">'+(rapid?'⚡ ':'')+s.stake+' pts'+(rapid?' +'+bonus:'')+'</span>'+live.trigger(s)+'<b id="clock">'+(show?'Solución':'')+'</b></div>'+
 '<div class="track"><div id="timebar"></div></div><h1 class="prompt" lang="'+lang+'">'+esc(s.q)+'</h1>'+
 (visual?'<div class="pq-figure">'+visual+'</div>':s.visual?'<p role="alert">Falta el dibujo. Actualiza la página.</p>':'')+
 '<div class="answers">'+s.a.map((a,i)=>{
 let right=show&&s.correct===i,picked=me?.choice===i;
 return '<button data-do="answer" data-i="'+i+'" class="pick c'+i+(show?(right?' right':picked?' wrong':' dim'):me?.answered?(picked?' picked':' dim'):'')+'" '+(show||s.host||me?.answered?'disabled':'')+'><span class="symbol">'+icons[i]+'</span><span><span lang="'+lang+'">'+esc(a)+'</span>'+(right||picked?'<small>'+(right?'✓ Correcta':'')+(right&&picked?' · ':'')+(picked?'Tu respuesta':'')+'</small>':'')+'</span></button>'
 }).join('')+'</div>'+
 (show?'<div class="reason">'+(me?av(me.look,me.earned?'hit':'miss'):'')+'<div><b>'+text+'</b> '+esc(s.why)+'</div></div>':'')+
 (s.host?panel(s,show?next:button('pause','Ⅱ Pausa')+button('reveal','Mostrar solución','primary')):'<div class="mine"><span>'+esc(me?.nick)+' · '+me?.points+' pts</span><span>'+(show?'Racha · '+me.streak:me.answered?'Respuesta guardada':'Elige una opción')+'</span></div>');
 if(!show){
  clockDigit=preflight=-1;
  $('pre').classList.toggle('pq-sprint',rapid);
  $('prelabel').textContent=rapid?'¡Ronda relámpago!':'¡Prepárate!';
  $('sprintRule').hidden=!rapid;
  if(rapid)$('sprintRule').textContent='+'+bonus+' puntos al primer acierto';
 }
}
function tick(){
 if(!state||state.phase!=='open'){music.sync(state?.phase==='end'&&!state.complete?'closed':state?.phase,0);$('pre').hidden=true;preflight=-1;return}
 const t=now(),before=Math.max(0,Math.ceil((state.start-t)/1000));
 if(before!==preflight){
   if(before){$('digit').textContent=before;FX.play('tick')}
   else if(preflight>0)FX.play('go');
   preflight=before;$('pre').hidden=!before;root.classList.toggle('pq-counting',!!before)
 }
 const left=Math.max(0,Math.min(state.duration,state.deadline-t)),seconds=Math.ceil(left/1000);
 music.sync('open',seconds);
 if(seconds===0)live.timeout();
 if($('timebar'))$('timebar').style.transform='scaleX('+left/state.duration+')';
 if($('clock')&&seconds!==clockDigit){clockDigit=seconds;$('clock').textContent=seconds+' s';$('clock').classList.toggle('urgent',seconds<=5);if(seconds<=5&&!before)FX.play(seconds?'hurry':'timeout');if(seconds===0&&!busy)schedule(20)}
}
setInterval(tick,90);
function finale(s,animate){
 if(!scored(s)){
  music.stop();
  root.innerHTML='<section class="center"><p class="kicker">'+esc(s.title)+'</p><h1>Partida sin resultados</h1><p class="waitmsg">'+(s.n?'Esta partida no cuenta para la clasificación ni suma puntos.':'La sala se cerró antes de empezar.')+'</p>'+
   (project?'':'<div class="panel">'+button('switch',s.host?'Elegir otro Pique →':'Introducir otro PIN →','primary')+(s.host?button('again','Repetir Pique'):'')+button('home',s.host?'Biblioteca':'Inicio')+'</div>')+'</section>';
  return
 }
 clearPodium=piquePodium({root,s,project,call,button,av,esc,music,animate})
}
function popup(title,html,mode=''){
 if(modal.open)modal.close();modal.dataset.mode=mode;modal.innerHTML='<div class="dlgtitle"><h2>'+esc(title)+'</h2>'+button('close','×','minor','aria-label="Cerrar"')+'</div><div id="dlgbody">'+html+'</div>';modal.showModal()
}
function updatePeople(){
 if(!state?.host||project)return;
 const sig=JSON.stringify([state.id,state.n,state.phase,state.a,state.players.map(p=>[p.tag,p.name,p.nick,p.online,p.ready,p.choice,p.points])]);
 if($('dlgbody').dataset.sig===sig)return;
 $('dlgbody').dataset.sig=sig;
 $('dlgbody').innerHTML=state.players.map(p=>'<div class="padmin">'+av(p.look,'still')+'<div><b>'+esc(p.name)+' · '+esc(p.nick)+'</b><br><small>'+(!p.online?'Sin conexión':p.ready?'Listo':'En la sala')+' · '+p.points+' pts'+(p.choice!=null?' · '+esc(live.choice(p)):'')+'</small></div>'+button('resetnick','Cambiar apodo','minor','data-id="'+p.tag+'"')+button('remove','Retirar','danger','data-id="'+p.tag+'"')+'</div>').join('')||'<p>Aún no ha entrado nadie.</p>';
}
// A self-contained rehearsal, without a session, real scores or a room.
function previewPodium(){
 $('subtitle').textContent='Prueba de podio';
 $('brand').disabled=true;
 const players=['Lúa','Cometa','Azul'].map((nick,i)=>({nick,look:PiqueLooks.presets[i],points:[1240,1170,990][i]}));
 const records=[{nick:'Chispa',points:1360},...players,{nick:'Nébula',points:920}];
 const sampleButton=(action,...args)=>['history','list'].includes(action)?'':button(action,...args);
 root.className='scene';
 root.innerHTML='<section class="center"><div class="mascots">'+players.map(p=>av(p.look)).join('')+
  '</div><p class="kicker">Pique · Demostración</p><h1>La gran final</h1><p>Podio de prueba con puntuaciones ficticias.</p>'+
  '<button class="primary" id="try-podium">Ver podio con música →</button><button class="minor" id="silent-podium">Ver sin sonido</button></section>';
 function run(audio){
  state={phase:'end',complete:true,players,title:'Pique de prueba'};
  music.sync('show',0);
  if(($('music').getAttribute('aria-pressed')==='true')!==audio)$('music').click();
  if(!audio&&FX.isOn())$('sound').click();
  root.className='scene end';
  clearPodium=piquePodium({root,s:state,project:true,call:async()=>records,button:sampleButton,av,esc,music,animate:true})
 }
 $('try-podium').onclick=()=>run(true);
 $('silent-podium').onclick=()=>run(false)
}
async function boot(){
 if(route.has('podio-demo')&&!project&&!route.has('pin'))return previewPodium();
 if(route.has('vestuario')&&!project&&!route.has('pin'))return wardrobe();
 try{
 const cfg=window.TRIBECA_SUPABASE;
 client=await window.tribecaCreateAuthClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
 const {data,error}=await client.auth.getSession();
 if(error||!data?.session)throw Error('Inicia sesión en Tribeca Aula desde este navegador para entrar en Pique.');
 identity=data.session.user.id;
 client.auth.onAuthStateChange((_,s)=>{if(!s||s.user.id!==identity){document.querySelectorAll('dialog').forEach(x=>x.close());fail('La sesión ha cambiado. Vuelve al aula.')}});
 await start(true);
 }catch(e){fail(e.message?.includes('Inicia sesión')?e.message:'No se ha podido conectar con el aula. Comprueba la red y vuelve a intentarlo.')}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-do]');if(!b||b.disabled)return;
 const cmd=b.dataset.do,id=b.dataset.id;
 if(busy&&cmd!=='close')return;
 try{
 if(cmd==='close'){modal.close();return}
 if(cmd==='reload'){location.reload();return}
 if(cmd==='home'){if($('dressing'))return;if(route.has('vestuario')&&!project)return leaveWardrobe();if(!project)await start();return}
 if(cmd==='resume'||cmd==='previous'){if(modal.open)modal.close();await enter(await call('state',{room:id||home.resume}));return}
 if(cmd==='played'){played();return}
 if(cmd==='viewhistory'){modal.close();return api.history(id)}
 if(cmd==='wardrobe'&&!project&&!home?.host){
  if(state&&state.phase!=='end')return;
  await myWardrobe();return
 }
 if(!state)return;
 if(cmd==='history')return api.history(state.quiz);
 if(cmd==='qr'&&state.phase==='lobby'&&!state.locked)return popup('Escanea para abrir Pique','<div class="bigQR"><img src="pique/entrada.svg" alt="Acceso al juego desde Tribeca Aula"><strong>PIN · '+esc(state.pin)+'</strong><p>Inicia sesión en Tribeca Aula en este navegador e introduce el PIN.</p></div>','qr');
 if(cmd==='list')return popup('Resultados',state.players.map((p,i)=>'<p class="histrow">'+av(p.look,'still')+'<bdi>'+esc(p.nick)+'</bdi><b>'+p.points+' pts</b></p>').join(''));
 if(project)return;
 if(cmd==='testReady'&&teacherLobby(state)){
  if(!FX.isOn())return toast('Activa el altavoz de Pique para oír los avisos.',true);
  if(!FX.notifyReady())return toast('El navegador no ha podido activar el aviso.',true);
  return toast('Oirás este aviso con cada «Listo».',true)
 }
 if(cmd==='dress'){draft=true;accept(state,performance.now(),true);return}
 if(cmd==='responses'&&state.host){live.toggle(state);return}
 if(cmd==='people'&&state.host){popup('Control docente · Privado','','people');updatePeople();return}
 if(cmd==='project'){window.open('./pique.html#show='+state.id,'_blank','noopener,noreferrer');toast('Abre la pestaña del concurso en el proyector. Los controles se quedan aquí.');return}
 if(cmd==='report'&&scored(state))return api.report(state.id);
 if(cmd==='switch'&&state.phase==='end')return await piqueNext({s:state,call,popup,modal,esc,open:switchTo});
 if(cmd==='again'&&state.host&&state.phase==='end'){
  const prior=state;busy=true;
  try{const next=await call('create',{quiz:prior.quiz});if(state===prior)await switchTo(next)}
  finally{busy=false}
  return
 }
 if(cmd==='answer'){
   if(state.host||now()<state.start||now()>=state.deadline||state.phase!=='open')return;
   FX.play('choose');b.classList.add('pending');
   try{await act('answer',{choice:Number(b.dataset.i)})}finally{b.classList.remove('pending')}return
 }
 if(cmd==='remove'){popup('Retirar participante','<p>Se cerrará su acceso a esta partida.</p>'+button('confirmremove','Retirar de la sala','danger','data-id="'+id+'"'));return}
 if(cmd==='confirmremove'){modal.close();await act('remove',{tag:id});return}
 if(cmd==='resetnick'){await act('resetnick',{tag:id});return}
 if(cmd==='launch'){
   const pending=state.players.filter(p=>!p.ready&&p.online);
   if(pending.length)return popup('Aún no han pulsado «Listo»','<p>'+pending.map(p=>esc(p.nick)).join(', ')+'. Al empezar se usará el último avatar guardado.</p>'+button('next','Empezar igualmente','primary'));
   await act('next');return
 }
 if(cmd==='stop'){popup('¿Cerrar la partida?','<p>Si la cierras ahora, no aparecerá en los resultados ni sumará puntos.</p>'+button('finish','Cerrar partida','danger'));return}
 if(['next','lock','reveal','pause','finish'].includes(cmd)){if(modal.open)modal.close();await act(cmd);return}
 }catch(x){toast(x.message);schedule(0)}
});
boot()
})();
