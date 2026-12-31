;(()=>{
'use strict';
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
window.piqueNext=async({s,call,popup,modal,esc,open})=>{
 const choose=s.host;
 const controls=choose?'<label>Buscar por título, nivel, materia o unidad<input class="pqn-search" type="search" autocomplete="off" placeholder="Buscar un Pique" autofocus></label><div class="pqn-games"></div>':
  '<form class="pqn-form"><label for="new-pin">PIN de la siguiente partida</label><input id="new-pin" required inputmode="numeric" pattern="[0-9]{6}" maxlength="16" title="Introduce las seis cifras del PIN" autocomplete="off" placeholder="000000" aria-describedby="pqn-note" autofocus><button class="primary" type="submit">Entrar en la sala →</button></form>';
 popup(choose?'Elegir otro Pique':'Introducir otro PIN','<div class="pqn-next">'+controls+'<p role="status" id="pqn-note"></p></div>','nextRoom');
 const box=modal.querySelector('.pqn-next'),message=box.querySelector('#pqn-note');
 const valid=()=>modal.open&&box.isConnected;
 let pending=false;
 const cancel=e=>{if(pending)e.preventDefault()};
 modal.addEventListener('cancel',cancel);
 modal.addEventListener('close',()=>modal.removeEventListener('cancel',cancel),{once:true});
 async function go(action,args){
  if(pending||!valid())return;
  pending=true;message.textContent='Abriendo sala…';
  modal.querySelectorAll('button,input').forEach(b=>b.disabled=true);
  try{
   const next=await call(action,args);
   if(!valid())return;
   if(next.host!==s.host||next.phase==='end')throw Error('Esta sala ya no está disponible.');
   await open(next)
  }catch(e){
   if(valid())message.textContent=e.message||'No se pudo abrir la sala. Inténtalo otra vez.'
  }finally{
   pending=false;
   if(valid()){
    modal.querySelectorAll('button,input').forEach(b=>b.disabled=false);
    box.querySelector('input').focus();if(!choose)box.querySelector('input').select()
   }
  }
 }
 if(!choose){
  const input=box.querySelector('#new-pin');
  input.oninput=()=>{
   const pin=input.value.replace(/\s+/g,'');
   if(pin!==input.value)input.value=pin;
   message.textContent=''
  };
  box.querySelector('form').onsubmit=e=>{
   e.preventDefault();
   // This PIN is for a new contest, even if the previous one was opened from a unit.
   go('join',{pin:input.value})
  };
  return
 }
 const list=box.querySelector('.pqn-games'),search=box.querySelector('input');
 message.textContent='Cargando tus piques…';
 try{
  const catalog=await call('home');if(!valid())return;
  if(!catalog.host)throw Error('Necesitas una sesión docente.');
  const removed=new Set((catalog.trash||[]).map(d=>d.id));
  const options=catalog.decks.filter(d=>!removed.has(d.id)).sort((a,b)=>Number(a.id===s.quiz)-Number(b.id===s.quiz));
  function render(){
   const keys=normalize(search.value).split(/\s+/);
   const html=options.map(d=>{
    const detail=[d.course,d.subject,d.unit].filter(Boolean).join(' · ');
    const data=normalize([d.title,detail,d.book].join(' '));
    if(!keys.every(k=>data.includes(k)))return '';
    const room=(catalog.rooms||[]).find(r=>r.phase!=='end'&&r.quiz===d.id);
    const action=room?'Volver a la sala':d.id===s.quiz?'Repetir':'Crear sala';
    return '<button type="button" data-quiz="'+esc(d.id)+'"><span><strong>'+esc(d.title)+'</strong><small>'+esc(detail)+(detail?' · ':'')+d.times.length+(d.times.length===1?' pregunta':' preguntas')+'</small></span><b>'+action+' →</b></button>'
   }).join('');
   list.innerHTML=html;message.textContent=html?'':options.length?'No hay coincidencias. Prueba otra búsqueda.':'No tienes piques disponibles.'
  }
  search.oninput=render;render();
  list.onclick=e=>{
   const b=e.target.closest('button[data-quiz]');if(!b)return;
   go('create',{quiz:b.dataset.quiz})
  }
 }catch(e){if(valid())message.textContent=e.message}
};
})();
