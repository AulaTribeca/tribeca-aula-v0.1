;(()=>{
'use strict';
// The teacher's response list is opt-in. Never mount it in the projected view.
window.piqueLive=({project,call,esc,now})=>{
 const canRead=s=>!project&&s?.host&&['open','pause','show'].includes(s.phase);
 const id=s=>s.id+':'+s.n;
 const collator=new Intl.Collator('es',{sensitivity:'base',numeric:true});
 const symbols=['▲','◆','●','■'];
 let active=null,question=null,panel=null,signature='',expired=false;
 const lock='<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/></svg>';
 function trigger(s){
  if(!canRead(s))return '<span id="count"></span>';
  return '<button type="button" class="pql-toggle" data-do="responses" aria-expanded="false">'+lock+
   '<span class="pql-label">Ver respuestas</span><span id="count"></span></button>'
 }
 function mark(){
  const b=document.querySelector('.pql-toggle');
  if(!b)return;
  b.setAttribute('aria-expanded',String(!!panel));
  b.querySelector('.pql-label').textContent=panel?'Ocultar respuestas':'Ver respuestas'
 }
 function close(focus=false){
  if(!panel)return;
  panel.remove();panel=null;signature='';
  document.body.classList.remove('pq-live');mark();
  if(focus)document.querySelector('.pql-toggle')?.focus({preventScroll:true})
 }
 function reset(){close();active=question=null}
 function toggle(s){
  if(!canRead(s))return;
  if(panel){close(true);return}
  panel=document.createElement('aside');
  panel.className='pql-board';panel.setAttribute('aria-label','Respuestas privadas');
  panel.innerHTML='<header><div><span class="pql-private">'+lock+'Solo docente</span><h2></h2></div>'+
   '<button type="button" class="tool" aria-label="Ocultar respuestas">×</button></header>'+
   '<div class="pql-summary" role="status"></div><div class="pql-scroll" tabindex="0" role="region" aria-label="Respuestas del grupo">'+
   '<table><thead><tr><th scope="col">Participante</th><th scope="col">Respuesta</th></tr></thead><tbody></tbody></table></div>';
  panel.querySelector('button').onclick=()=>close(true);
  document.body.append(panel);document.body.classList.add('pq-live');
  update(s);
  panel.querySelector('button').focus({preventScroll:true})
 }
 function choice(p){
  if(p.choice==null)return '';
  const a=question?.a?.[p.choice];
  return a==null?'Opción '+String.fromCharCode(65+p.choice):String(a)
 }
 function row(p,s){
  const i=p.choice,has=i!=null,show=s.phase==='show',right=i===s.correct;
  const name='<bdi>'+esc(p.name||p.nick)+'</bdi>'+(p.name&&p.nick!==p.name?'<small><bdi>'+esc(p.nick)+'</bdi></small>':'');
  const choiceMark=has?'<span class="pql-letter c'+Number(i)+'">'+String.fromCharCode(65+i)+'<span aria-hidden="true">'+(symbols[i]||'')+'</span></span>':'';
  const status=has&&show?'<small class="pql-'+(right?'hit':'miss')+'">'+(right?(s.rapid&&p.earned>s.stake?'⚡ Primer acierto':'✓ Acierto'):'× Error')+' · '+Number(p.earned||0)+' pts</small>':'';
  const text=has?'<div class="pql-pick">'+choiceMark+'<div><bdi>'+esc(choice(p))+'</bdi>'+status+'</div></div>':
   '<span class="pql-wait">'+(expired?'Sin respuesta':'Pendiente')+'</span>';
  return '<tr><th scope="row">'+name+'</th><td>'+text+'</td></tr>'
 }
 function draw(){
  if(!panel||!canRead(active))return;
  const s=active,show=s.phase==='show';
  expired=show||s.phase==='open'&&now()>=s.deadline;
  // A new answer does not increment the room revision.
  const sig=JSON.stringify([id(s),s.phase,expired,s.correct,question?.a,s.players.map(p=>[p.tag,p.name,p.nick,p.choice,p.earned])]);
  if(signature===sig)return;
  signature=sig;
  const players=s.players.slice().sort((x,y)=>collator.compare(x.name||x.nick,y.name||y.nick)||collator.compare(x.nick,y.nick));
  const sent=players.filter(p=>p.choice!=null).length;
  const hits=show?players.filter(p=>p.choice===s.correct).length:0;
  panel.querySelector('h2').textContent='Pregunta '+s.n+' de '+s.total;
  const summary=panel.querySelector('.pql-summary');
  summary.textContent=sent+' de '+players.length+' han respondido'+
   (show?' · '+hits+(hits===1?' acierto':' aciertos'):s.phase==='pause'?' · En pausa':expired?' · Tiempo agotado':'');
  panel.querySelector('tbody').innerHTML=players.map(p=>row(p,s)).join('')
 }
 async function recover(item,s){
  // If the teacher reloads while paused, state only includes the option index.
  try{
   const report=await call('report',{room:s.id});
   if(item!==question||!panel||active?.phase!=='pause')return;
   item.a=report.questions?.[s.n-1]?.a;
   draw()
  }catch{/* Letters and shapes remain available until the room resumes. */}
  finally{item.loading=false}
 }
 function update(s){
  if(!canRead(s)){reset();return}
  if(active&&s.id!==active.id)reset();
  active=s;
  if(question?.key!==id(s)){
   question={key:id(s)};
   if(panel)panel.querySelector('.pql-scroll').scrollTop=0
  }
  if(s.a)question.a=s.a;
  if(!panel)return;
  if(!question.a&&!question.loading&&s.phase==='pause'&&now()>(question.retry||0)){
   question.loading=true;question.retry=now()+15000;recover(question,s)
  }
  const b=document.querySelector('.pql-toggle');
  if(b?.getAttribute('aria-expanded')!=='true')mark();
  draw()
 }
 function timeout(){if(panel&&!expired&&active?.phase==='open')draw()}
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&panel&&!document.querySelector('dialog[open]'))close(true)
 });
 return {trigger,update,toggle,choice,timeout,reset}
};
})();
