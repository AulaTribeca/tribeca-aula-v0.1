(()=>{
'use strict';
const $=id=>document.getElementById(id),root=$('root'),modal=$('modal'),route=new URLSearchParams(location.hash.slice(1));
const esc=x=>String(x??'').replace(/[<>"'&]/g,c=>({'<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;','&':'&amp;'}[c]));
const button=(act,txt,cls='minor',attrs='')=>'<button class="'+cls+'" data-do="'+act+'" '+attrs+'>'+txt+'</button>';
const av=(look,mode='idle')=>'<span class="ava">'+avatarHTML(look,mode)+'</span>';
const screenId=route.get('show'),project=!!screenId,focus=route.get('quiz')||'';
let client,identity,home,state,epoch=0,busy=false,polling=0,controller,stamp='',roster='',draft=false,offset=0,toastId,clockDigit=-1,preflight=-1,record=null,awake;
let errorCount=0,attempt=0;
const now=()=>performance.now()+offset;
const music=new Audio();music.loop=true;music.preload='none';music.src='./assets/encore-calm.mp3';music.volume=.28;
function toast(message){clearTimeout(toastId);$('alert').textContent=message;$('alert').hidden=false;toastId=setTimeout(()=>$('alert').hidden=true,4400)}
function pressed(el,value){el.setAttribute('aria-pressed',String(value))}
$('motion').onclick=()=>{const q=document.body.classList.toggle('quiet');pressed($('motion'),!q);$('motion').title=q?'Animar los focos':'Pausar los focos'};
$('sound').onclick=()=>pressed($('sound'),FX.toggle());
$('music').onclick=async()=>{if(!music.paused){music.pause();pressed($('music'),false)}else try{await music.play();pressed($('music'),true)}catch{toast('El navegador no ha podido activar la música.')}};
async function fullscreen(){
 try{if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
 else{const el=document.documentElement;await (el.requestFullscreen||el.webkitRequestFullscreen).call(el,{navigationUI:'hide'})}}
 catch{toast('Vista ampliada. El navegador mantiene sus barras.')}
}
$('full').onclick=fullscreen;
async function wake(){if(state&&state.phase!=='end'&&!document.hidden&&navigator.wakeLock&&!awake)try{awake=await navigator.wakeLock.request('screen');awake.onrelease=()=>awake=null}catch{}}
function expand(){if(!document.fullscreenElement&&document.fullscreenEnabled)fullscreen();wake()}
function onExit(){if(awake)awake.release().catch(()=>{});music.pause();pressed($('music'),false)}
window.addEventListener('pagehide',onExit);
async function call(op,args={},poll=false){
 const ctrl=new AbortController();if(poll)controller=ctrl;
 const timeout=setTimeout(()=>ctrl.abort(),poll?5400:11500);
 try{
 const req=client.rpc('pique_v1',{p_action:op,p_payload:args});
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
 const demoRacks=new Map([['marcas',['Marcas',32]],['uniformes',['Uniformes',24]],['urbana',['Urbana y hip hop',12]],['preppy',['Preppy',18]],['estampados',['Estampados',30]],['disfraces',['Disfraces',52]],['chef',['Uniformes',27]],['pirata',['Disfraces',54]],['novedades',['Novedades',56]]]);
 const outfit=route.has('vestuario')&&demoRacks.get(route.get('ropa'));
 if(outfit){
  piqueCloset.change(look,13,outfit[1]);
  if(piqueCloset.paired[outfit[1]])piqueCloset.change(look,11,piqueCloset.paired[outfit[1]]);
 }
 const test=route.get('extras');
 if(test==='cuerpo'||test==='poses'){look[69]=1;piqueCloset.change(look,58,5);piqueCloset.change(look,64,7)}
 if(test==='pokemon'){
  piqueCloset.change(look,11,46);piqueCloset.change(look,12,18);piqueCloset.change(look,33,16);
 }
 if(test==='bandanas')piqueCloset.change(look,11,13);
 if(test==='stickers')piqueCloset.change(look,51,1);
 if(test==='rastas')piqueCloset.change(look,3,134);
 if(test==='gorros'){look[39]=4;piqueCloset.change(look,11,1);look[20]=PiqueLooks.rgb('#475f89')}
 const finish=async saved=>{
  if(identity){await leaveWardrobe();if(saved)toast('Avatar guardado.');return}
  invalidate();
  $('subtitle').textContent='Vestuario de prueba';
  root.innerHTML='<section class="center pq-sample"><h2>'+(saved?'Avatar guardado':'Has salido sin guardar')+'</h2>'+
   (saved||stored?avatarHTML(saved||stored,'idle',true):'')+
   (saved?'<p>La prueba se ha guardado en este navegador.</p>':'')+
   '<button type="button" class="primary" id="sample-again">Abrir el vestuario</button><a href="./">Ir a Tribeca Aula</a></section>';
  $('sample-again').onclick=()=>{route.delete('extras');route.delete('ropa');route.delete('tienda');history.replaceState(null,'',location.pathname+location.search+'#vestuario');wardrobe()};
 };
 drawDress($('dressing'),{look,rack:outfit?.[0],test,shop:route.has('tienda'),teacher:!!identity},null,async({look})=>{
  if(identity)await call('save_demo',{look});
  else try{localStorage.setItem(example,JSON.stringify(look))}catch{throw Error('El navegador no permite guardar la prueba.')}
  await finish(look)
 },true,null,()=>finish(null));
}
function leaveWardrobe(){
 route.delete('vestuario');route.delete('ropa');route.delete('tienda');route.delete('extras');
 history.replaceState(null,'',location.pathname+location.search+(route.size?'#'+route.toString():''));
 if(identity)return start();
 return boot();
}
const api={call,toast,wardrobe,refresh:()=>start(),open:s=>enter(s),history:id=>piqueHistory(id,api),report:id=>piqueReport(id,api)};
function invalidate(){epoch++;clearTimeout(polling);controller?.abort();state=null;stamp=roster='';record=null;busy=false;draft=false;document.body.classList.remove('reading');$('pre').hidden=true;if(modal.open)modal.close();root.className='';root.innerHTML='';$('subtitle').textContent='';errorCount=0;clockDigit=preflight=-1}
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
 joinView();
 if(initial&&route.get('pin')){let code=route.get('pin');route.delete('pin');history.replaceState(null,'',location.pathname+(focus?'#quiz='+encodeURIComponent(focus):''));$('code').value=code;await join(code)}
 }
 }catch(e){if(run===epoch)fail(e.message)}
}
async function redeem(sku,price){
 if(!sku)return (await call('store')).wallet;
 return call('exchange',{sku,price})
}
async function myWardrobe(shop=false){
 const version=epoch;
 const data=await call('store');
 if(version!==epoch)return;
 invalidate();
 $('subtitle').textContent='Mi vestuario';
 root.className='scene dress';
 root.innerHTML='<div id="dressing"></div>';
 drawDress($('dressing'),{look:data.look||PiqueLooks.presets[24],personal:true,shop},data.wallet,async ({look})=>{
  const run=epoch;
  await call('save_outfit',{look});
  if(epoch===run){toast('Avatar guardado para tu próxima partida.');await start()}
 },false,redeem,()=>start());
}
const scored=r=>r.phase==='end'&&r.complete===true;
function joinView(){
 const deck=home.decks.find(d=>d.id===focus);
 $('subtitle').textContent=deck?.title||'Tribeca Aula';
 let linked=focus&&deck;
 root.innerHTML='<section class="center welcome"><div class="mascots">'+[PiqueLooks.presets[26],PiqueLooks.presets[24],PiqueLooks.presets[25]].map(l=>av(l,'idle')).join('')+'</div><div><h1 class="logo">PIQUE</h1><p class="kicker">'+(linked?esc(deck.title):'Tribeca Aula')+'</p></div>'+
 '<form id="enter"><label for="code">PIN de la partida</label><input id="code" required inputmode="numeric" autocomplete="off" placeholder="000000" pattern="[0-9]{6}" maxlength="6" aria-describedby="warn"><button class="primary">Entrar en la sala →</button><div id="warn" role="alert"></div></form>'+
 '<div class="pqs-home">'+(home.resume?button('resume','Volver a mi partida'):'')+button('shop','Tienda y vestuario','record')+
 (home.rooms.some(scored)?button('played','Mis resultados'):'')+'</div></section>';
 $('enter').onsubmit=e=>{e.preventDefault();expand();join($('code').value.trim())}
}
async function join(pin){
 if(busy)return;busy=true;
 const no=epoch;
 try{const s=await call('join',{pin,quiz:focus});if(no===epoch)await enter(s)}
 catch(e){if($('warn'))$('warn').textContent=e.message}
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
 try{
  const board=await call('history',{quiz:s.quiz});
  if(state?.id!==s.id)return;record=board[0]||null;writeRecord();
 }catch{}
}
function writeRecord(){if($('record'))$('record').textContent=record?'Récord · '+record.nick+' · '+record.points+' pts':'Clasificación histórica'}
function schedule(delay){
 clearTimeout(polling);if(!state||state.phase==='end')return;
 polling=setTimeout(poll,delay??(document.hidden?4200:state.phase==='open'?950:state.phase==='lobby'?1250:1050))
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
   drawDress($('dressing'),me,s.wallet,v=>act('style',v),false,redeem,()=>{
    if(!state?.players.find(p=>p.me)?.ready)return act('style',{discard:true});
    draft=false;accept(state,performance.now(),true)
   })
  }else if(mode==='lobby')lobby(s);
  else if(mode==='end'){finale(s,old?.id===s.id&&old.phase!=='end');onExit();if(s.complete){FX.play('win');piqueBurst()}}
  else if(mode==='pause')root.innerHTML='<div class="center"><span class="kicker">Pregunta '+s.n+' / '+s.total+'</span><h1 class="pauseTitle">En pausa</h1><p>Quedan '+Math.ceil(s.remaining/1000)+' segundos</p>'+panel(s,button('next','Reanudar →','primary'))+'</div>';
  else question(s,me);
  if(mode==='show'){
    const hit=me?me.earned>0:s.players.some(p=>p.earned>0);
    FX.play(hit?'hit':'miss');if(hit)piqueBurst()
  }
 }
 if($('counts'))$('counts').textContent=s.players.filter(p=>p.online).length+' en la sala';
 if(mode==='lobby')rosterView(s);
 if($('count'))$('count').textContent=s.players.filter(p=>p.answered).length+' de '+s.players.length+(s.players.length===1?' respuesta':' respuestas');
 if(modal.open&&modal.dataset.mode==='people')updatePeople();
 tick()
}
function panel(s,main){
 if(!s.host||project)return '';
 return '<div class="panel">'+button('people','Participantes')+button('project','Proyectar')+
 (s.phase==='lobby'?button('lock',s.locked?'Abrir entradas':'Cerrar entradas'):'')+
 (s.n===s.total&&s.phase==='show'?'':button('stop',s.phase==='lobby'?'Cerrar sala':'Terminar','danger'))+main+'</div>'
}
function lobby(s){
 const pin=esc(s.pin);
 const qr=s.host&&!s.locked?'<button class="roomQR" data-do="qr" title="Ampliar código QR" aria-label="Ampliar código QR"><img width="144" height="144" src="pique/entrada.svg" alt="Abrir Pique"></button>':'';
 root.innerHTML='<div class="lobbyTop">'+qr+'<div><p class="kicker">'+(s.locked?'Acceso cerrado':'PIN de la sala')+'</p><div class="bigpin">'+pin.slice(0,3)+' '+pin.slice(3)+'</div></div>'+
 '<div class="intro"><h1>'+esc(s.title)+'</h1><p>'+s.total+' preguntas'+(s.bonus?' · +50 por cada 3 aciertos seguidos':' · 100 puntos por acierto')+'</p></div></div>'+
 '<div class="bar"><span id="total"></span>'+button('history','Clasificación histórica','record','id="record"')+'</div>'+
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
   FX.play('choose');
  }
  node.querySelector('bdi').textContent=p.nick+(p.me?' · tú':'');node.querySelector('small').textContent=!p.online?'Sin conexión':p.ready?'✓ Listo':'En el vestuario';
 }
 old.forEach(x=>x.remove())
}
const icons=['▲','◆','●','■'];
function question(s,me){
 const show=s.phase==='show';
 const lang=String(s.quiz||'').startsWith('english-')?'en':'es';
 const visual=s.visual&&window.piqueVisual?.(s.visual);
 root.classList.toggle('pq-visual',!!visual);
 root.classList.toggle('pq-spanish',lang==='es');
 const text=show?(s.host?'Solución':me?.earned?'¡Acierto! +'+me.earned+' pts':me?.answered?'Revisa tu elección':'Sin respuesta'):'';
 const next=s.n===s.total?button('finish','Ver podio →','primary'):button('next','Siguiente →','primary');
 root.innerHTML='<div class="qbar"><span>'+s.n+' / '+s.total+'</span><span class="category">'+esc(s.cat)+'</span><span class="stake">'+s.stake+' pts</span><span id="count"></span><b id="clock">'+(show?'Solución':'')+'</b></div>'+
 '<div class="track"><div id="timebar"></div></div><h1 class="prompt" lang="'+lang+'">'+esc(s.q)+'</h1>'+
 (visual?'<div class="pq-figure">'+visual+'</div>':s.visual?'<p role="alert">Falta el dibujo. Actualiza la página.</p>':'')+
 '<div class="answers">'+s.a.map((a,i)=>{
 let right=show&&s.correct===i,picked=me?.choice===i;
 return '<button data-do="answer" data-i="'+i+'" class="pick c'+i+(show?(right?' right':picked?' wrong':' dim'):me?.answered?(picked?' picked':' dim'):'')+'" '+(show||s.host||me?.answered?'disabled':'')+'><span class="symbol">'+icons[i]+'</span><span><span lang="'+lang+'">'+esc(a)+'</span>'+(right||picked?'<small>'+(right?'✓ Correcta':'')+(right&&picked?' · ':'')+(picked?'Tu respuesta':'')+'</small>':'')+'</span></button>'
 }).join('')+'</div>'+
 (show?'<div class="reason">'+(me?av(me.look,me.earned?'hit':'miss'):'')+'<div><b>'+text+'</b> '+esc(s.why)+'</div></div>':'')+
 (s.host?panel(s,show?next:button('pause','Ⅱ Pausa')+button('reveal','Mostrar solución','primary')):'<div class="mine"><span>'+esc(me?.nick)+' · '+me?.points+' pts</span><span>'+(show?'Racha · '+me.streak:me.answered?'Respuesta guardada':'Elige una opción')+'</span></div>');
 if(!show)clockDigit=-1
}
function tick(){
 if(!state||state.phase!=='open'){$('pre').hidden=true;preflight=-1;return}
 const t=now(),before=Math.max(0,Math.ceil((state.start-t)/1000));
 if(before!==preflight){
   if(before){$('digit').textContent=before;FX.play('tick')}
   else if(preflight>0)FX.play('go');
   preflight=before;$('pre').hidden=!before
 }
 const left=Math.max(0,Math.min(state.duration,state.deadline-t)),seconds=Math.ceil(left/1000);
 if($('timebar'))$('timebar').style.transform='scaleX('+left/state.duration+')';
 if($('clock')&&seconds!==clockDigit){clockDigit=seconds;$('clock').textContent=seconds+' s';$('clock').classList.toggle('urgent',seconds<=5);if(seconds<=5&&!before)FX.play(seconds?'hurry':'timeout');if(seconds===0&&!busy)schedule(20)}
}
setInterval(tick,90);
function finale(s,justFinished){
 if(!scored(s)){
  document.querySelectorAll('dialog[open]').forEach(x=>x.close());
  root.innerHTML='<section class="center"><p class="kicker">'+esc(s.title)+'</p><h1>Partida sin resultados</h1><p class="waitmsg">'+(s.n?'Esta partida no cuenta para la clasificación ni suma puntos.':'La sala se cerró antes de empezar.')+'</p>'+
   (project?'':'<div class="panel">'+(s.host?button('again','Nueva sala →'):'')+button('home',s.host?'Biblioteca':'Inicio','primary')+'</div>')+'</section>';
  return
 }
 const sorted=s.players,top=sorted.slice(0,3);
 const me=sorted.find(p=>p.me);
 const hasWallet=me&&!s.host&&s.wallet;
 const reward=hasWallet?button('shop','Tienda','minor pqc-unlock'):'';
 const reveal=hasWallet?'<div class="pqc-reveal"><b>'+(justFinished?'+'+me.points+' puntos':'Puntos de la partida · '+me.points)+'</b><span>Saldo disponible · '+Number(s.wallet.balance).toLocaleString('es-ES',{useGrouping:'always'})+' pts</span></div>':'';
 const rank=p=>sorted.findIndex(x=>x.points===p.points)+1;
 const heads=sorted.filter(p=>p.points===sorted[0]?.points);
 root.innerHTML='<div class="finishTop"><p class="kicker">'+esc(s.title)+'</p><h1>'+(heads.length>1?'¡Empate!':'¡Gana '+esc(sorted[0]?.nick||'el equipo')+'!')+'</h1></div>'+
 reveal+'<div class="podium">'+top.map((p,i)=>'<div class="star" style="--rank:'+rank(p)+';--place:'+([2,1,3][i])+'">'+avatarHTML(p.look,rank(p)===1?'win':'hit',true)+'<bdi>'+esc(p.nick)+'</bdi><div><b>'+rank(p)+'º</b><strong>'+p.points+' pts</strong></div></div>').join('')+'</div>'+
 '<div class="panel">'+button('list','Resultados')+reward+button('history','Histórico','primary')+(project?'':s.host?button('report','Informe privado')+button('again','Nueva sala →')+button('home','Biblioteca'):button('home','Salir'))+'</div>'
}
function popup(title,html,mode=''){
 if(modal.open)modal.close();modal.dataset.mode=mode;modal.innerHTML='<div class="dlgtitle"><h2>'+esc(title)+'</h2>'+button('close','×','minor','aria-label="Cerrar"')+'</div><div id="dlgbody">'+html+'</div>';modal.showModal()
}
function updatePeople(){
 if(!state?.host||project)return;
 const sig=JSON.stringify(state.players.map(p=>[p.tag,p.nick,p.online,p.ready,p.choice,p.points]));
 if($('dlgbody').dataset.sig===sig)return;
 $('dlgbody').dataset.sig=sig;
 $('dlgbody').innerHTML=state.players.map(p=>'<div class="padmin">'+av(p.look,'still')+'<div><b>'+esc(p.name)+' · '+esc(p.nick)+'</b><br><small>'+(!p.online?'Sin conexión':p.ready?'Listo':'En la sala')+' · '+p.points+' pts'+(p.choice!=null?' · '+esc(state.a?.[p.choice]||('Opción '+(p.choice+1))):'')+'</small></div>'+button('resetnick','Cambiar apodo','minor','data-id="'+p.tag+'"')+button('remove','Retirar','danger','data-id="'+p.tag+'"')+'</div>').join('')||'<p>Aún no ha entrado nadie.</p>';
}
async function boot(){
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
 if(cmd==='shop'&&!project&&!home?.host){
  if(state&&state.phase!=='end')return;
  await myWardrobe(state?.phase==='end');return
 }
 if(!state)return;
 if(cmd==='history')return api.history(state.quiz);
 if(cmd==='qr'&&state.phase==='lobby'&&!state.locked)return popup('Escanea para abrir Pique','<div class="bigQR"><img src="pique/entrada.svg" alt="Acceso al juego desde Tribeca Aula"><strong>PIN · '+esc(state.pin)+'</strong><p>Inicia sesión en Tribeca Aula en este navegador e introduce el PIN.</p></div>','qr');
 if(cmd==='list')return popup('Resultados',state.players.map((p,i)=>'<p class="histrow">'+av(p.look,'still')+'<bdi>'+esc(p.nick)+'</bdi><b>'+p.points+' pts</b></p>').join(''));
 if(project)return;
 if(cmd==='dress'){draft=true;accept(state,performance.now(),true);return}
 if(cmd==='people'){popup('Control docente · Privado','','people');updatePeople();return}
 if(cmd==='project'){window.open('./pique.html#show='+state.id,'_blank','noopener,noreferrer');toast('Abre la pestaña del concurso en el proyector. Los controles se quedan aquí.');return}
 if(cmd==='report'&&scored(state))return api.report(state.id);
 if(cmd==='again'){await enter(await call('create',{quiz:state.quiz}));return}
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
   if(pending.length)return popup('Quedan participantes en el vestuario','<p>'+pending.map(p=>esc(p.nick)).join(', ')+'. Al empezar se usará el último avatar guardado.</p>'+button('next','Empezar igualmente','primary'));
   await act('next');return
 }
 if(cmd==='stop'){popup('¿Cerrar la partida?','<p>Si la cierras ahora, no aparecerá en los resultados ni sumará puntos.</p>'+button('finish','Cerrar partida','danger'));return}
 if(['next','lock','reveal','pause','finish'].includes(cmd)){if(modal.open)modal.close();await act(cmd);return}
 }catch(x){toast(x.message);schedule(0)}
});
boot()
})();
