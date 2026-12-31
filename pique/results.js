(function piqueResults(){
'use strict';
let nextId=0;
const captions={'seguro-segurisimo':'¿Seguro, segurísimo?','quien-se-la-sabe':'¿Quién se la sabe?','modo-fandom':'Modo fandom','ojo-al-dato':'Ojo al dato','english-u4':'Entertain us!','english-u4-mix':'Entertain us! · Pop culture'};
const safe=x=>String(x??'').replace(/[<>&"']/g,t=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[t]));
const digits=x=>Number(x??0).toLocaleString('es-ES');
const avatar=p=>`<span aria-hidden="true" class="pqr-face">${typeof window.avatarHTML==='function'?window.avatarHTML(Array.isArray(p.look)?p.look:[], 'still'):''}</span>`;
function openBox(label,privateBox=false){
 const el=document.createElement('dialog'),id='pqr-h'+(++nextId);
 el.className='pqr-modal'+(privateBox?' pqr-private':'');
 el.setAttribute('aria-labelledby',id);
 el.innerHTML=`<div class="pqr-heading"><div><div class="pqr-mark">PIQUE &nbsp; / &nbsp; ${privateBox?'SOLO DOCENTE':'TODOS LOS GRUPOS'}</div><h2 id="${id}">${safe(label)}</h2></div>
 <button class="pqr-close" type="button" aria-label="Cerrar" autofocus><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div>
 <div class="pqr-content"><p class="pqr-message" role="status">Cargando resultados…</p></div>`;
 el.querySelector('.pqr-close').onclick=()=>el.close();
 el.addEventListener('close',()=>el.remove(),{once:true});
 (document.fullscreenElement||document.body).append(el);
 el.showModal();
 return {el,content:el.querySelector('.pqr-content')};
}
function issue(el,content,e){
 if(el.open)content.innerHTML=`<p class="pqr-message" role="alert">${safe(e?.message||'No se han podido consultar los resultados. Cierra la ventana y vuelve a intentarlo.')}</p>`;
}
window.piqueHistory=async function(quizId,api){
 const {el,content}=openBox('Clasificación histórica');
 try{
  const result=await api.call('history',{quiz:quizId});
  if(!el.open)return;
  if(!Array.isArray(result))throw new Error('No se ha podido abrir la clasificación.');
  const rows=result.slice().sort((a,b)=>b.points-a.points);
  const title=captions[quizId]||'Este Pique';
  if(!rows.length){
   content.innerHTML=`<p class="pqr-message"><strong>${safe(title)}</strong><br>Aún no hay marcas. Cuando termine la primera partida completa, aparecerán aquí los resultados de quienes hayan respondido.</p>`;return;
  }
  const tied=new Set(rows.filter((p,i)=>i>0&&p.points===rows[i-1].points).map(p=>p.points));
  let rank=0;
  const mine=rows.find(p=>p.me);
  content.innerHTML=`<div class="pqr-notes"><div><strong>${safe(title)}</strong><div>Mejor marca de cada participante en partidas completas. A igualdad de puntos, se comparte el puesto.</div></div>${mine?'<button class="pqr-mine" type="button">Mi puesto</button>':''}</div>
   <div class="pqr-board" tabindex="0" role="region" aria-label="Resultados de todos los grupos">
   <table class="pqr-table" aria-label="Mejor marca por participante"><thead><tr><th scope="col" aria-label="Puesto">#</th><th scope="col">Apodo</th><th scope="col">Aciertos</th><th scope="col">Partidas</th><th scope="col">Puntos</th></tr></thead><tbody>${rows.map((p,i)=>{
     if(i===0||rows[i-1].points!==p.points)rank=i+1;
     const eq=tied.has(p.points);
     return `<tr class="${p.me?'pqr-own ':''}pqr-pos${Math.min(rank,4)}"${p.me?' tabindex="-1"':''}>
     <td><span class="pqr-place" aria-label="${eq?'Empate en el puesto':'Puesto'} ${rank}">${eq?'=':''}${rank}</span></td>
     <th scope="row"><div class="pqr-id">${avatar(p)}<div><bdi>${safe(p.nick)}</bdi>${p.me?'<span class="pqr-you">Tú</span>':''}<small class="pqr-mini">${digits(p.hits)} ${p.hits===1?'acierto':'aciertos'} · ${digits(p.games)} ${p.games===1?'partida':'partidas'}</small></div></div></th>
     <td>${digits(p.hits)}</td><td>${digits(p.games)}</td><td>${digits(p.points)}</td></tr>`;
   }).join('')}</tbody></table></div>`;
  if(mine)content.querySelector('.pqr-mine').onclick=()=>{
    const row=content.querySelector('.pqr-own');
    row.focus({preventScroll:true});row.scrollIntoView({block:'center',behavior:'instant'});
  };
 }catch(e){issue(el,content,e)}
};
function csvCell(value) {
 let s=String(value??'').replace(/[\u0000-\u001f\u007f\u2028\u2029]/g,' ');
 if(/^[=+\-@]/.test(s.normalize('NFKC').replace(/^[\s\u200B-\u200F\u202A-\u202E\u2060-\u206F]+/,'')))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
function exportCSV(room,results){
 const head=['Pique','Partida','Participante','Apodo','Puntos totales','Aciertos','Pregunta','Categoría','Enunciado','Opción elegida','Respuesta','Opción correcta','Solución','Resultado','Tiempo (ms)','Puntos','Envío (ISO)','Explicación'];
 const lines=[head];
 for(const {person,items} of results){
  for(const item of items){
   const {q,n,pick,letter,chosen,right,status}=item;
   lines.push([room.title,room.id,person.name,person.nick,person.points,person.hits,n,q.cat,[q.q,q.visual&&window.piqueVisualAlt?.(q.visual)].filter(Boolean).join(' · '),letter,chosen,String.fromCharCode(65+Number(q.correct)),right,status,pick?.ms,pick?.points,pick?.sent,q.why]);
  }
 }
 const blob=new Blob(['\uFEFF',lines.map(row=>row.map(csvCell).join(';')).join('\r\n')+'\r\n'],{type:'text/csv;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;
 a.download='Pique_'+String(room.id||'resultados').replace(/[^a-zA-Z0-9_-]/g,'_').slice(0,40)+'.csv';
 a.hidden=true;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),20000);
}
function reportData(room,data){
 const index=new Map(data.picks.map(p=>[p.tag+':'+p.n,p]));
 const used=Number.isInteger(room.n)?room.n:data.questions.length;
 const questions=data.questions.slice(0,used);
 return room.players.map(person=>{
  const items=questions.map((q,i)=>{
   const n=i+1, pick=index.get(person.tag+':'+n), has=pick?.choice!=null;
   const pending=has&&pick.points==null;
   const open=n===room.n&&['pause','open'].includes(room.phase);
   const kind=!has?(open?'pending':'empty'):pending?'pending':Number(pick.choice)===Number(q.correct)?'right':'wrong';
   const status={empty:'Sin respuesta',pending:has?'Sin puntuar':'En curso',right:'Acierto',wrong:'Error'}[kind];
   return {q,n,pick,kind,status,letter:has?String.fromCharCode(65+Number(pick.choice)):'',chosen:has?q.a[pick.choice]:'',right:q.a[q.correct]};
  });
  return {person,items};
 });
}
const elapsed=ms=>ms==null?'—':(ms/1000).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:3})+' s';
function record(item){
 const {n,q,pick,kind,status,letter,chosen,right}=item;
 const correct=String.fromCharCode(65+Number(q.correct));
 return `<li class="pqr-result pqr-${kind}">
   <div class="pqr-strip"><span class="pqr-num">${n}</span><b>${status}</b><span>${safe(q.cat)}</span><span>${elapsed(pick?.ms)}</span><strong>${pick?.points==null&&kind==='pending'?'—':digits(pick?.points)+' pts'}</strong></div>
   <div class="pqr-question">${safe(q.q)}</div>
   ${q.visual?'<div class="pq-figure">'+(window.piqueVisual?.(q.visual)||'')+'</div>':''}
   <div class="pqr-ans"><div><small>Respuesta</small>${letter?safe(letter+' · '+chosen):'—'}</div>
   <div><small>Solución</small>${safe(correct+' · '+right)}</div></div>
   ${q.why?`<p class="pqr-why">${safe(q.why)}</p>`:''}</li>`;
}
function questionHeading({n,q,right}){
 const solution=String.fromCharCode(65+Number(q.correct))+' · '+right;
 return `<div class="pqr-detail">
   <h3 class="pqr-question">${n}. ${safe(q.q)}</h3>
   ${q.visual?'<div class="pq-figure">'+(window.piqueVisual?.(q.visual)||'')+'</div>':''}
   <div class="pqr-solution">Solución · <b>${safe(solution)}</b></div>
   ${q.why?`<details><summary>Ver explicación</summary><p class="pqr-why">${safe(q.why)}</p></details>`:''}
 </div>`;
}
function answerRow({person,item}){
 const {letter,chosen,kind,status,pick}=item;
 return `<li class="pqr-result pqr-entry pqr-${kind}">
   <div class="pqr-person"><bdi>${safe(person.name||'Sin nombre')}</bdi><small><bdi>${safe(person.nick)}</bdi></small></div>
   <div class="pqr-choice">${letter?`<span class="pqr-num">${safe(letter)}</span><span>${safe(chosen)}</span>`:''}</div>
   <div class="pqr-verdict"><b>${status}</b>${letter?`<small>${elapsed(pick.ms)}</small>`:''}</div>
 </li>`;
}
const projecting=()=>document.body.classList.contains('project')||new URLSearchParams(location.hash.slice(1)).has('show');
window.piqueReport=async function(roomId,api){
 if(projecting())return;
 let room;
 try{room=await api.call('state',{room:roomId})}
 catch(e){if(!projecting())api.toast?.(e?.message||'No se ha podido abrir el informe.');return}
 if(projecting())return;
 if(room?.host!==true){api.toast?.('El informe solo está disponible para la profesora.');return}
 const {el,content}=openBox('Informe de partida',true);
 const protect=()=>{if(projecting())el.close()};
 window.addEventListener('hashchange',protect);
 el.addEventListener('close',()=>window.removeEventListener('hashchange',protect),{once:true});
 try{
  if(room.phase==='end'&&!room.complete)throw new Error('Esta partida se cerró sin terminar y no genera resultados.');
  const data=await api.call('report',{room:roomId});
  if(!el.open||projecting()){el.close();return}
  const results=reportData(room,data);
  const count=results[0]?.items.length||0;
  const title=`<strong>${safe(room.title)}</strong>`;
  if(!count){
   content.innerHTML=`<p class="pqr-message">${title}<br>${results.length?'Todavía no se ha abierto ninguna pregunta.':'No hay participantes en esta partida.'}</p>`;return;
  }
  content.innerHTML=`<div class="pqr-tools"><div class="pqr-caption">${title}<small>${room.complete?'Partida completa':'Partida en curso'} · ${count} de ${data.questions.length} preguntas</small></div>
  <button type="button" class="pqr-save">Exportar CSV<span> de la clase</span></button>
  <div class="pqr-modes" role="group" aria-label="Agrupar respuestas">
    <button class="pqr-by-person" type="button" aria-pressed="true">Por participante</button>
    <button class="pqr-by-question" type="button" aria-pressed="false">Por pregunta</button>
  </div>
  <select class="pqr-picker" aria-label="Participante">${results.map(({person},i)=>`<option value="${i}">${safe(person.name||'Sin nombre')} · ${safe(person.nick)}</option>`).join('')}</select>
  <select class="pqr-question-picker" aria-label="Pregunta" hidden>${results[0].items.map(({q,n},i)=>`<option value="${i}">${n}. ${safe(q.q)}</option>`).join('')}</select>
  <select class="pqr-filter" aria-label="Filtrar por resultado"><option value="">Todas</option><option value="wrong">Errores</option><option value="empty">Sin respuesta</option><option value="right">Aciertos</option><option value="pending">Sin puntuar</option></select></div>
  <div class="pqr-summary" aria-live="polite"></div>
  <div class="pqr-sheet" role="region" aria-label="Detalle de respuestas" tabindex="0">
    <div class="pqr-prompt"></div><ol class="pqr-list" aria-label="Respuestas individuales"></ol>
  </div>`;
  const get=key=>content.querySelector('.pqr-'+key),list=get('list'),summary=get('summary');
  const picker=get('picker'),question=get('question-picker'),filter=get('filter');
  const matches=item=>!filter.value||item.kind===filter.value;
  const empty='<li class="pqr-message">No hay respuestas con este filtro.</li>';
  function show(){
    if(picker.hidden){
      const i=Number(question.value);
      const rows=results.map(({person,items})=>({person,item:items[i]}));
      const answered=rows.filter(({item})=>item.letter).length;
      const hits=rows.filter(({item})=>item.kind==='right').length;
      const visible=rows.filter(({item})=>matches(item));
      summary.innerHTML=`<div>Respuestas · ${answered} de ${rows.length}${filter.value?' · '+visible.length+' con este filtro':''}</div><strong>${hits} ${hits===1?'acierto':'aciertos'}</strong>`;
      get('prompt').innerHTML=questionHeading(rows[0].item);
      list.innerHTML=visible.length?visible.map(answerRow).join(''):empty;
    }else{
      const {person,items}=results[Number(picker.value)],visible=items.filter(matches);
      summary.innerHTML=`${avatar(person)}<div><bdi>${safe(person.name||"Sin nombre")} · ${safe(person.nick)}</bdi><br>${digits(person.hits)} ${person.hits===1?'acierto':'aciertos'} · ${digits(visible.length)} ${visible.length===1?'registro':'registros'}</div><strong>${digits(person.points)} pts</strong>`;
      get('prompt').replaceChildren();
      list.innerHTML=visible.length?visible.map(record).join(''):empty;
    }
    get('sheet').scrollTop=0;
  }
  function group(byQuestion){
    picker.hidden=byQuestion;question.hidden=!byQuestion;
    get('by-person').setAttribute('aria-pressed',String(!byQuestion));
    get('by-question').setAttribute('aria-pressed',String(byQuestion));
    show();
  }
  get('by-person').onclick=()=>group(false);
  get('by-question').onclick=()=>group(true);
  picker.onchange=question.onchange=filter.onchange=show;
  get('save').onclick=()=>{try{exportCSV(room,results)}catch{get('summary').textContent='No se ha podido descargar el CSV. Comprueba los permisos del navegador.'}};
  show();
 }catch(e){issue(el,content,e)}
};
})();
