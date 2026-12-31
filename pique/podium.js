;(()=>{
'use strict';
const trophy='<svg class="pqf-cup" viewBox="0 0 52 50" aria-hidden="true"><path fill="none" stroke="#ffd574" stroke-width="4" d="M12 9H4q0 17 14 17M40 9h8q0 17-14 17M26 31v10M18 42h16"/><path fill="#ffb338" d="M10 3h32q0 30-16 30T10 3M14 43h24v4H14z"/><path fill="#ffeb88" d="M10 3h25Q35 28 24 32 10 29 10 3"/><path fill="#8e441f" d="m25 8 2.5 5.3 5.8.8-4.1 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.9-.8Z"/></svg>';
const crown='<svg class="pqf-crown" aria-hidden="true" viewBox="0 0 100 65"><path fill="#ffb42c" stroke="#ffed96" stroke-width="3" d="m7 16 24 17L50 6l19 27 24-17-11 38H18Z"/><path fill="#ffe67d" d="M7 16 31 33l4 15H17zm43-9 12 41H38Z"/><path fill="#fff5a9" d="M17 53h66v7H17Z"/><path fill="#ec4d89" d="m50 24 7 11-7 10-7-10Z"/><g fill="#fff6ba"><circle cx="7" cy="16" r="5"/><circle cx="50" cy="6" r="5"/><circle cx="93" cy="16" r="5"/></g></svg>';
const laurel='<svg class="pqf-leaf" aria-hidden="true" viewBox="0 0 40 60"><path d="M36 58Q5 40 15 13" fill="none" stroke="currentColor" stroke-width="2"/><path fill="currentColor" d="M14 19Q9 9 23 0 24 12 14 19M13 29Q3 26 3 12 12 17 13 29M14 34Q13 23 24 18 24 28 14 34M19 43Q5 41 1 31q12 1 18 12M21 45q-4-10 5-18 3 12-5 18M31 55Q17 56 10 47q14-1 21 8M32 54q-7-8-1-18 6 8 1 18"/></svg>';
const digits=x=>Number(x||0).toLocaleString('es-ES');
function standings(list){
 const sorted=[...list].sort((a,b)=>b.points-a.points);
 let rank=0;
 return sorted.map((p,i)=>{
  if(i===0||p.points!==sorted[i-1].points)rank=i+1;
  return {p,rank}
 })
}
window.piquePodium=({root,s,project,call,button,av,esc,music,animate})=>{
 const results=standings(s.players),mine=results.find(({p})=>p.me);
 const groups=new Map();
 for(const {rank,p} of results){
  if(rank>3)break;
  if(!groups.has(rank))groups.set(rank,[]);
  groups.get(rank).push(p)
 }
 const winners=groups.get(1)||[];
 const finale=winners.length===1?'¡Gana '+winners[0].nick+'!':winners.length?'¡Empate en el primer puesto!':'Partida terminada';
 const medals=['','Oro','Plata','Bronce'];
 function place([rank,people]){
  const tone=rank===1?'gold':rank===2?'silver':'bronze';
  const face=p=>'<div class="pqf-id">'+av(p.look,rank===1?'win':'hit')+'<bdi>'+esc(p.nick)+'</bdi></div>';
  return '<section class="star pqf-'+tone+'" data-rank="'+rank+'" aria-label="'+medals[rank]+' · '+rank+'.º" aria-hidden="true">'+
   '<div class="pqf-pilots" data-size="'+(people.length===1?'one':people.length===2?'pair':'many')+'">'+
   (rank===1?crown:'')+'<div class="pqf-people" '+(people.length>2?'tabindex="0"':'')+'>'+people.map(face).join('')+'</div></div>'+
   '<div class="pqf-step"><span class="pqf-metal">'+laurel+'<strong>'+rank+'</strong>'+laurel+'</span>'+
   '<span class="pqf-points">'+digits(people[0].points)+' <small>pts</small></span></div></section>'
 }
 const score=mine&&!s.host?'<p class="pq-score"><b>'+mine.rank+'.º · '+digits(mine.p.points)+' puntos</b> · '+mine.p.hits+' de '+s.total+(s.total===1?' acierto':' aciertos')+'</p>':'';
 const actions=project?'':button('switch',s.host?'Elegir otro Pique →':'Introducir otro PIN →','primary')+
  (s.host?button('report','Informe privado')+button('again','Repetir Pique')+button('home','Biblioteca'):button('wardrobe','Editar mi avatar')+button('home','Inicio'));
 root.classList.add('pq-final');
 root.innerHTML='<header class="pqf-head"><div class="pqf-label">'+trophy+'<span>'+esc(s.title)+'</span></div>'+
  '<h1 aria-live="polite"></h1></header>'+
  '<div class="pqf-main"><div class="pqf-stage"><div class="pqf-rays" aria-hidden="true"></div>'+
  '<div class="podium" data-places="'+groups.size+'">'+[...groups].map(place).join('')+'</div></div>'+
  '<section class="pqf-history" aria-labelledby="pqf-title"><div class="pqf-histhead"><div><h2 id="pqf-title">Clasificación histórica</h2><p>Mejor marca de cada jugador</p></div>'+
  button('history','Ampliar','minor','aria-label="Ampliar clasificación histórica"')+'</div>'+
  '<div class="pqf-chart" role="region" aria-label="Clasificación histórica de este Pique" tabindex="0"><p role="status">Cargando marcas…</p></div></section></div>'+
  '<div class="pqf-after">'+score+'<div class="panel">'+actions+button('list','Resultados')+button('replayPodium','↻ Ver podio de nuevo')+'</div></div>'+
  '<div class="pqf-before">'+button('skipPodium','Saltar presentación →')+'</div>';
 const find=sel=>root.querySelector(sel);
 const main=find('.pqf-main'),history=find('.pqf-history'),chart=find('.pqf-chart'),title=find('h1'),before=find('.pqf-before'),after=find('.pqf-after');
 const columns=[...root.querySelectorAll('.podium .star')];
 let timers=[],run=0;
 const later=(f,delay)=>timers.push(setTimeout(()=>{if(main.isConnected)f()},delay));
 function clear(){timers.forEach(clearTimeout);timers=[]}
 async function records(){
  const req=++run;
  try{
   const data=await call('history',{quiz:s.quiz});
   if(!Array.isArray(data))throw Error();
   if(!main.isConnected||req!==run)return;
   chart.innerHTML=data.length?'<ol>'+standings(data).map(({p,rank})=>'<li class="pqf-pos'+Math.min(4,rank)+(p.me?' pqf-own':'')+'">'+
    '<span class="pqf-num">'+rank+'</span><bdi>'+esc(p.nick)+'</bdi>'+(p.me?'<span class="pqf-you">Tú</span>':'')+'<strong>'+digits(p.points)+' <small>pts</small></strong></li>').join('')+'</ol>':
    '<p>Aún no hay marcas para este Pique.</p>'
  }catch{
   if(!main.isConnected||req!==run)return;
   chart.innerHTML='<p>No se pudo cargar el histórico.</p><button class="minor">Reintentar</button>';
   chart.querySelector('button').onclick=records
  }
 }
 function reveal(col){
  col.setAttribute('aria-hidden','false');col.classList.add('pqf-up')
 }
 function winner(celebrate){
  title.textContent=finale;root.classList.add('pqf-won');
  if(celebrate){FX.play('win');piqueBurst()}
 }
 function complete(){
  clear();
  columns.forEach(reveal);
  if(!root.classList.contains('pqf-won'))winner(false);
  const focus=before.contains(document.activeElement);
  before.hidden=true;after.hidden=false;history.inert=false;
  root.classList.add('pqf-done');
  if(focus)after.querySelector('button')?.focus({preventScroll:true})
 }
 function start(play){
  clear();
  const immediate=!play||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const focus=after.contains(document.activeElement);
  root.classList.remove('pqf-done','pqf-won');
  root.classList.toggle('pqf-instant',immediate);
  columns.forEach(c=>{c.setAttribute('aria-hidden','true');c.classList.remove('pqf-up')});
  history.inert=true;before.hidden=false;after.hidden=true;
  if(focus)before.querySelector('button').focus({preventScroll:true});
  if(play)music.celebrate();else music.skip();
  if(immediate){winner(play);complete();return}
  title.textContent='La gran final';
  for(const col of columns){
   const rank=Number(col.dataset.rank);
   later(()=>{
    reveal(col);
    if(rank===1)winner(true);
    else{title.textContent=rank===3?'Tercer puesto':'Segundo puesto';FX.play('ready')}
   },[0,4500,2280,580][rank])
  }
  if(!groups.has(3))later(()=>{title.textContent='¡Último redoble!'},900);
  later(()=>{title.textContent=winners.length===1?'¿Quién se lleva el oro?':'Y el oro es para…'},3500);
  later(complete,5950)
 }
 before.querySelector('button').onclick=()=>{music.skip();root.classList.add('pqf-instant');complete()};
 find('[data-do=replayPodium]').onclick=()=>start(true);
 start(animate);records();
 return ()=>{clear();run++;music.skip()}
};
})();
