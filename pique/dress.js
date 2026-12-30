/* Pique · Vestuario. Solo Guardar envía cambios a la sala. */
(()=>{
'use strict';
const {colors,labels,hex,rgb,presets,normal,AUTO}=PiqueLooks;
const {rack,crop,paired,change,basics}=piqueCloset;
// Las ruedas pertenecen al elemento que se está editando.
const tints={
 3:[4,31,44],30:[4,31,44],35:[4,31,44],39:[4,31,44],40:[4,31,44],
 71:[2],1:[2],45:[2],22:[2],18:[2],43:[2],9:[37],
 5:[6],34:[6],38:[6],46:[6],7:[25],41:[25],
 8:[24],32:[24],42:[24],23:[36],21:[29],
 47:[48],49:[50],51:[52],54:[55],58:[59,60],61:[62,63],64:[65,66],67:[68],13:[14,15],11:[20],10:[26],12:[27],19:[28],17:[16]
};
const optional=new Set([9,11,10,12,19,21,47,49,51,54,61,67]);
const tintNames={2:'Piel',4:'Base',6:'Iris',14:'Tejido',15:'Detalles',16:'Fondo',20:'Color del accesorio',24:'Labios',25:'Cejas',26:'Montura',27:'Pendientes',28:'Pinzas',29:'Barba',31:'Mechas',36:'Dientes',37:'Marcas',44:'Puntas',48:'Tela',50:'Metal',52:'Sticker',55:'Mechón',59:'Tejido',60:'Detalles',62:'Tejido',63:'Detalles',65:'Base',66:'Detalles',68:'Medias'};
const automatic={25:'Igual que el pelo',29:'Igual que el pelo',31:'Sin mechas',44:'Sin degradado'};
const names=['Modelos','Forma','Piel','Corte','Color','Forma','Iris','Cejas','Gesto','Marcas','Gafas','Accesorios de cabeza','Pendientes','Prenda','Tejido','Detalles','Color','Dibujo','Nariz','Pinzas','Color','Barba','Orejas','Dientes','Color de labios','Tono de cejas','Montura','Joya','Adorno','Tono de barba','Textura','Mechas','Labios','Hombro','Tamaño','Raya','Esmalte','Tono de marcas','Distancia','Volumen','Largo','Altura de cejas','Ancho de boca','Ancho de nariz','Puntas','Ancho de cara','Inclinación de ojos','Mascarillas','Tela','Piercings','Metal','Stickers','Color','Lado','Mechones','Color','Complexión','Altura','Parte de abajo','Tejido','Detalles','Vestidos y petos','Tejido','Detalles','Calzado','Base','Detalles','Medias','Color','Pose','Expresión','Rasgos'];
const short={11:'Cabeza',47:'Mascarillas',19:'Pinzas',41:'Altura',42:'Anchura',43:'Anchura',45:'Contorno',46:'Ángulo'};
const art=[
'M8 2l2 5 5 2-5 2-2 5-2-5-5-2 5-2zm9 10 1.5 3.5L22 17l-3.5 1.5L17 22l-1.5-3.5L12 17l3.5-1.5z',
'M4 17C0 7 7 2 12 3c5-1 12 4 8 14l-2 3M5 13c6-1 8-5 8-5s2 4 6 5M6 20l-2-3',
'M4 11a8 9 0 1 1 16 0c0 5-5 10-8 10s-8-5-8-10zm5 0v1m6-1v1m-5 4q2 2 4 0',
'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7m7 0a3 3 0 1 1 6 0 3 3 0 1 1-6 0',
'M2 11Q9 5 12 8Q15 5 22 11Q12 25 2 11zm0 0q10 3 20 0',
'M9 3Q12 8 15 3L22 7l-3 5-2-1v10H7V11l-2 1-3-5Z',
'M2 13a4 4 0 1 1 8 0 4 4 0 1 1-8 0m12 0a4 4 0 1 1 8 0 4 4 0 1 1-8 0m-4-1q2-2 4 0M2 12l1-5 2-2m17 7-1-5-2-2',
'M4 3h16q1 0 1 1v16q0 1-1 1H4q-1 0-1-1V4q0-1 1-1zm0 15 5-6 3 3 3-4 6 7M7 8a1.4 1.4 0 1 0 2.8 0 1.4 1.4 0 0 0-2.8 0'
];
const paths={
    back:'M9 5 3 11l6 6M4 11h11a5 5 0 0 1 0 10',forward:'M15 5l6 6-6 6M20 11H9a5 5 0 0 0 0 10',prev:'m15 6-6 6 6 6',next:'m9 6 6 6-6 6',
    body:'M14.7 4a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 1 1 5.4 0M3 8l6 1-1 6-2 7m15-14-6 1 1 6 2 7m-8 0 2-7 2 7',
    pause:'M8 5h2v14H8ZM15 5h2v14h-2Z',play:'M7 4l12 8-12 8Z',
    catalogue:'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
    full:'M12 2a2.8 2.8 0 1 1-.01 0M5 10l5-1-1 6-2 7m12-12-5-1 1 6 2 7m-7 0 2-7 2 7',
    lock:'M6 10h12v10H6zM8 10V7a4 4 0 0 1 8 0v3M12 14v2',
    shuffle:'M3 6h2c5 0 7 12 13 12h3M18 15l3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3',
    undo:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
    tick:'m4 12 5 5L20 6',
    star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    enter:'M3 12h17M14 6l6 6-6 6'
  };
  const icon=id=>'<svg aria-hidden="true" focusable="false" class="pqd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+(paths[id]||art[id])+'"/></svg>';

const range=(start,n)=>Array.from({length:n},(_,i)=>i+start);
const first=[108,114,122,134,119,127,111,125,50,68,91,52,79,95,53,77];
const hairCatalog={
 'Todos':[...first,...range(0,136).filter(i=>!first.includes(i))],
 'Novedades':range(108,28),
 'Mullet':[122,123,124,125,126,5],
 'Rastas':[132,133,134,135],
 'Moños':[114,115,116,117,110,111,15,24,28,41,58,59],
 'Anime':[118,119,120,121,104,114,115,117],
 'Cortos':[108,116,118,122,128,132,...range(66,38),5,6,10,11,12,16,18,22,27,29,32,33,34,35,38,40,43],
 'Rizos cortos':[108,...range(86,14),12,16,32,43,102,103],
 'Rizos largos':[113,50,51,52,53,58,59,61,62,65,23,37,106,107],
 'Rizos y ondas':[108,109,110,111,112,113,121,123,124,126,...range(50,16),...range(86,14),1,4,5,9,12,14,16,23,32,37,38,43,45,48,70,73,74,77,81,85,102,103,106,107],
 'Largos':[113,115,119,120,125,126,129,131,134,135,50,51,52,53,58,59,61,62,65,0,2,3,7,8,9,14,19,20,21,23,26,28,30,36,44,46,47,104,105,106,107],
 'Medios':[109,110,111,112,114,117,121,123,124,127,130,133,54,55,56,57,60,63,64,1,4,13,17,25,31,32,33,37,39,45],
 'Degradados':[68,69,70,75,76,78,86,87,90,93,95,97,99,6],
 'Con flequillo':[127,128,129,130,131,114,115,117,118,119,120,121,122,123,124,125,126,53,54,55,69,70,71,72,74,77,79,80,81,82,83,85,87,88,91,92,94,96,98,6,11,13,25,29],
 'Afro':[108,109,110,111,112,113,56,57,90,95,16,2,3,43,103],
 'Trenzas y twists':[2,3,19,26,30,47,105],
 'Recogidos':[110,111,114,115,116,117,120,130,135,58,59,60,61,1,7,15,21,24,28,36,41,44,49,105,106],
 'Fantasía':[118,119,120,121,...range(34,16),...range(100,8)],'Especiales':[...range(100,8),116,118,120,121,130]
};
const eyeBox='52 58 96 48',mouthBox='69 101 62 34',noseBox='73 77 54 38';
const focus={5:eyeBox,6:eyeBox,7:eyeBox,8:mouthBox,9:'45 68 110 64',10:'40 55 120 64',12:'30 84 54 52',13:crop,18:noseBox,21:'60 98 80 46',22:'23 58 80 61',23:mouthBox,32:mouthBox,47:'42 79 116 72',49:'51 60 98 72',51:'48 77 104 60',70:'34 39 132 108',34:eyeBox,38:eyeBox,41:eyeBox,42:mouthBox,43:noseBox,46:eyeBox};
// 69 pertenece a la pose. Los controles 70 y 71 combinan varios rasgos.
const steps=[
 ['Cara',2,[[71,'Rasgos'],[1,'Forma'],[18,'Nariz'],[22,'Orejas'],[9,'Marcas'],[21,'Barba'],[0,'Modelos']]],
 ['Expresión',3,[[70,'Gesto'],[5,'Ojos'],[7,'Cejas'],[8,'Boca'],[32,'Labios'],[23,'Dientes']]],
 ['Pelo',1,[[3,'Peinado'],[30,'Textura'],[39,'Volumen'],[40,'Largo'],[35,'Raya'],[54,'Mechones']]],
 ['Cuerpo','body',[[56,'Complexión'],[57,'Altura'],[69,'Pose']]],
 ['Ropa',5,[[13,'Arriba'],[58,'Abajo'],[61,'Vestidos y petos'],[64,'Calzado'],[67,'Medias']]],
 ['Extras',6,[[11,'Cabeza'],[10,'Gafas'],[12,'Pendientes'],[33,'Hombro'],[19,'Pinzas'],[47,'Mascarillas'],[49,'Piercings'],[51,'Stickers'],[17,'Fondo']]]
];
const details={1:[[1,'Forma de cara'],[45,'Anchura de cara']],18:[[18,'Forma de nariz'],[43,'Anchura de nariz']],5:[[5,'Forma de ojos'],[34,'Tamaño'],[38,'Separación'],[46,'Inclinación']],7:[[7,'Forma de cejas'],[41,'Altura de cejas']],8:[[8,'Forma de boca'],[42,'Anchura de boca']]};
const storeFilters=['Novedades','Pokémon','Todo','A mi alcance','Peinados','Accesorios de cabeza','Accesorios de cara','Hombro','Ropa','Pantalones','Faldas','Vestidos y petos','Calzado','Medias','Uniformes','Disfraces','Marcas','Fondos','Mis artículos'];
const paid=new Set([3,10,11,12,13,17,19,33,47,49,51,58,61,64,67]);
const longView=new Set([56,57,58,61,64,67,69]);
const filters={3:hairCatalog,13:rack,58:{'Todas las prendas':range(0,24),'Pantalones':[0,1,4,5,6,7,8,9,10,11,12,13,14,23],'Shorts':[2,15,16],'Faldas':[3,17,18,19,20,21,22],'Marcas':[10,11,12]}};
const groupFor=k=>Number(Object.keys(details).find(n=>details[n].some(([id])=>id===k))??k);
const indexFor=k=>steps.findIndex(s=>s[2].some(([id])=>id===groupFor(k)));
const listSelect=(cls,label,rows,val)=>'<select class="'+cls+'" aria-label="'+label+'">'+rows.map(([id,text])=>'<option value="'+id+'"'+(id===val?' selected':'')+'>'+text+'</option>').join('')+'</select>';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('quiet');
let dispose=()=>{};
window.drawDress=(root,me,wallet,save,demo=false,exchange,discard)=>{
 dispose();
 const shop=piqueShop(demo,wallet,exchange,applyPurchase,render,demo&&me.test==='pokemon',demo?normal(me.look):[]);
 const {locked}=shop;
 const regular={34:6,41:7,38:91,47:2,45:50,43:91,40:6,49:7,108:91,114:7,123:5,119:0,133:2,127:4,131:0,111:1};
 const safe=arr=>arr.map((v,i)=>locked(i,v)?i===3?(regular[v]??0):0:v);
 const original=safe(normal(me.look)),undo=[],redo=[],same=(a,b)=>a.join()===b.join();
 let look=original.slice(),key=71,prevKey=71,stage=0,tint=0,style='',availability='Todo',shopFilter='Novedades';
 let full=false,frame=0,wheel,saving=false,revert,watch,poseTimer,poseIndex=0,playing=!reduce(),lastPos=look[69],transient=false;
 const form=document.createElement('form');
 form.className='pq-dress'+(demo?' pqd-demo':'');form.noValidate=true;
 form.setAttribute('aria-label','Personaliza tu avatar');
 const tool=(c,id,t,show=false)=>'<button type="button" class="pqd-'+c+'" aria-label="'+t+'" title="'+t+'">'+icon(id)+(show?t:'')+'</button>';
 const navigation='<nav class="pqg-nav" aria-label="Pasos del vestuario">'+steps.map(([text,ic],i)=>'<button type="button" data-guide="'+i+'">'+icon(ic)+'<span>'+text+'</span></button>').join('')+'</nav>';
 const inRoom=!demo&&!me.personal;
 form.innerHTML='<section class="pqd-left"><header><button type="button" class="pqs-open" aria-label="Tienda"></button>'+
   tool('undo','back','Deshacer')+tool('redo','forward','Rehacer')+tool('reset','undo','Restaurar el original')+'</header>'+
  '<div class="pq-stage"><button type="button" class="pqd-preview"></button>'+
  '<div class="pq-switch"><button type="button" class="pqg-view"></button><button type="button" class="pqg-play"></button>'+tool('roll','shuffle','Al azar')+'</div></div>'+
  '<div class="pqd-identity">'+(inRoom?'<label>Tu apodo<input autocomplete="off" type="text" spellcheck="false" maxlength="16" minlength="2" placeholder="Tu apodo" required enterkeyhint="done"></label><p>Elige un apodo sin datos personales.</p>':
   demo?'<p>'+(me.teacher?'Prueba con puntos ficticios.':'Prueba con puntos ficticios. Se guarda en este navegador.')+'</p>':'<p>Puedes probar las piezas con candado sin gastar puntos.</p>')+
  '<div class="pqd-warning" role="alert" hidden></div></div>'+
  '<div class="pq-exit"><button class="pqd-save" type="submit">'+icon('tick')+'Guardar avatar y salir</button><button type="button" class="pqd-leave">Salir sin guardar</button></div></section>'+
  '<section class="pqd-edit">'+navigation+'<div class="pqd-sub"></div><div class="pqd-filters"></div><div class="pqd-zone"></div>'+
  '<div class="pqg-actions"><button type="button" class="pqg-back">'+icon('prev')+'Anterior</button><button class="pqg-index" type="button">'+icon('catalogue')+'Todas las opciones</button><button type="button" class="pqg-next"></button></div></section>';
 root.replaceChildren(form);
 const get=s=>form.querySelector(s),all=s=>[...form.querySelectorAll(s)];
 const preview=get('.pqd-preview'),sub=get('.pqd-sub'),gallery=get('.pqd-zone'),bar=get('.pqd-filters'),go=get('.pqd-save'),warning=get('.pqd-warning'),nick=get('.pqd-identity input');
 if(nick)nick.value=me.nick||'';
 const zoom=document.createElement('dialog'),index=document.createElement('dialog');
 zoom.className='pqg-zoom';index.className='pqg-directory';
 zoom.setAttribute('aria-label','Cuerpo entero');index.setAttribute('aria-label','Todas las opciones');
 document.body.append(zoom,index);
 zoom.onclick=()=>zoom.close();
 index.onclick=e=>{if(e.target===index||e.target.closest('.pqg-x'))index.close()};
 const observer=new MutationObserver(()=>{if(!form.isConnected)destroy()});
 observer.observe(document.getElementById('root')||root,{childList:true});
 function destroy(){
  zoom.remove();index.remove();shop.dispose();observer.disconnect();watch?.disconnect();wheel?.destroy();
  cancelAnimationFrame(frame);clearTimeout(revert);clearTimeout(poseTimer)
 }
 dispose=destroy;
 function directory(){
  const label=(k,v,t)=>v===13?'Camisetas, camisas y chaquetas':v===58?'Pantalones, shorts y faldas':k===5&&v!==5?'Ojos · '+t:t;
  index.innerHTML='<header><h2>Todas las opciones</h2><button class="pqg-x" type="button" aria-label="Cerrar">×</button></header>'+
   '<div class="pqg-list">'+steps.map(([name,ic,opts])=>'<section><h3>'+icon(ic)+name+'</h3><div>'+
    opts.flatMap(([k,title])=>(details[k]||[[k,title]]).map(([v,t])=>'<button type="button" data-jump="'+v+'" aria-pressed="'+(v===key)+'">'+label(k,v,t)+'</button>')).join('')+'</div></section>').join('')+'</div>';
  for(const btn of index.querySelectorAll('[data-jump]'))btn.onclick=()=>{index.close();openPart(+btn.dataset.jump)};
  index.showModal();index.scrollTop=0
 }
 const clearError=()=>{warning.hidden=true;warning.textContent='';nick?.removeAttribute('aria-invalid')};
 const fail=(msg,invalid=false)=>{warning.textContent=msg;warning.hidden=false;if(invalid)nick.setAttribute('aria-invalid','true')};
 const col=k=>hex(look[k]===AUTO?look[4]:look[k]);
 function remember(candidate){
  if(same(candidate,look))return;
  undo.push(look);if(undo.length>80)undo.shift();redo.length=0;look=candidate;
 }
 const canPaint=()=>!!tints[key]&&(!optional.has(key)||!!look[key])&&(key!==23||!!look[23]||look[8]===5);
 const apply=(k,i)=>{
  if(k===0)return safe(presets[i]);
  const v=look.slice();
  if(k===71)Object.assign(v,PiqueLooks.features[i]);else change(v,k,i);
  return v
 };
 const selected=()=>key===-1?null:key===70?PiqueLooks.gestureIndex(look):key===71?PiqueLooks.features.findIndex(f=>Object.entries(f).every(([k,v])=>v===look[k])):key?look[key]:presets.findIndex(p=>same(p,look));
 function galleryValues(){
  if(key===-1)return shop.list(shopFilter);
  if(key===71)return [0,1,2,3,8,9,10,11,4,5,6,7,12,13,14,15];
  if(key===70)return range(0,8);
  if(key===0)return [...range(32,8),...range(24,8),...range(0,24)];
  if(key===56)return [0,6,2,7,1,8,3,9,4,10,5,11];
  const group=filters[key];
  const choices=group?group[style]||Object.values(group)[0]:key===33?[0,16,17]:range(0,PiqueLooks.max[key]+1);
  if(!paid.has(key))return choices;
  const prefer=key===11?[0,46,40,41,38,39,42,17,34,35,36,37,43,44,45,12,18]:key===12?[0,18]:[];
  const items=Array.from(new Set([...prefer,...choices]));
  const first=items.filter(i=>!locked(key,i)),other=items.filter(i=>locked(key,i));
  // Las piezas nuevas se ven desde la primera fila incluso con muchos estilos básicos.
  if(availability==='Disponibles')return first;
  if(availability==='Con puntos')return other;
  const result=[];
  while(first.length||other.length)result.push(...first.splice(0,3),...other.splice(0,2));
  return result
 }
 function move(n,animate=true){
  lastPos=n;
  window.piquePose(preview.querySelector('svg'),n,animate&&!reduce());
 }
 function schedulePose(){
  clearTimeout(poseTimer);
  if(!full||!playing||reduce()||tint||key===69)return;
  poseTimer=setTimeout(()=>{
   if(!form.isConnected)return;
   if(!document.hidden&&!document.querySelector('dialog[open]')&&!reduce()){
    const n=transient?look[69]:[1,2,3,4,0].filter(p=>p!==look[69])[poseIndex++%4];
    transient=!transient;move(n)
   }
   schedulePose()
  },transient?2300:5900)
 }
 function motionButton(){
  const b=get('.pqg-play');b.hidden=!full||reduce()||key===69;
  b.innerHTML=icon(playing?'pause':'play');b.setAttribute('aria-label',b.title=playing?'Pausar poses':'Animar poses');b.setAttribute('aria-pressed',String(playing))
 }
 function update(trial=look,mood='idle',animate=false){
  clearTimeout(revert);transient=false;
  if(animate&&full&&preview.querySelector('[data-pq-rig]'))move(trial[69]);
  else {lastPos=trial[69];preview.innerHTML=avatarHTML(trial,mood,full)}
  form.classList.toggle('pqg-full',full);
  preview.setAttribute('aria-label',preview.title=full?'Ampliar cuerpo entero':'Ver reacción al acertar');
  const view=get('.pqg-view');
  view.setAttribute('aria-label',view.title=full?'Ver retrato':'Ver cuerpo entero');view.innerHTML=icon(full?2:'full');
  motionButton();schedulePose();
  get('.pqd-undo').disabled=!undo.length;get('.pqd-redo').disabled=!redo.length;
  get('.pqd-reset').disabled=same(original,look);
 }
 function openPart(n,section=''){
  if(n===-1&&key!==-1)prevKey=key;
  if(n!==-1)stage=indexFor(n);
  key=n;style=section;availability='Todo';tint=0;
  if(n!==-1)full=stage===3||stage===4;
  render(true);
 }
 function visit(i){openPart(steps[i][2][0][0])}
 function controls(){
  const market=key===-1,open=get('.pqs-open');
  form.classList.toggle('pq-market',market);
  all('[data-guide]').forEach((el,i)=>el.setAttribute('aria-current',!market&&i===stage?'step':'false'));
  open.innerHTML=shop.coin+'<span>Tienda</span><b>'+shop.total().replace(' pts','<span> pts</span>')+'</b>';
  open.setAttribute('aria-label','Tienda · '+shop.total()+(demo?' de prueba':''));open.setAttribute('aria-pressed',String(market));
  get('.pqg-back').disabled=!market&&stage===0;
  get('.pqg-next').hidden=!market&&stage===5;
  get('.pqg-next').innerHTML=market?'Cerrar tienda':('Siguiente '+icon('next'));
  get('.pqg-actions').hidden=!!tint;
  sub.className='pqd-sub';bar.hidden=false;bar.replaceChildren();
  if(market){
   sub.classList.add('pq-shopbar');
   sub.innerHTML='<strong>Tienda</strong>'+listSelect('pqs-filter','Filtrar tienda',storeFilters.map(t=>[t,t]),shopFilter)+'<button type="button" class="pqs-info-btn">'+shop.coin+'Mis puntos</button>';
   get('.pqs-filter').onchange=e=>{shopFilter=e.target.value;options(true)};bar.hidden=true;return
  }
  if(tint){
   sub.classList.add('pqd-paintbar');
   sub.innerHTML=tints[key].map(k=>'<button type="button" data-tint-key="'+k+'" aria-pressed="'+(tint===k)+'"><i style="background:'+col(k)+'"></i>'+tintNames[k]+'</button>').join('')+
    '<button type="button" class="pqd-done">'+icon('tick')+'Listo</button>';
   if(tint in automatic)bar.innerHTML='<button type="button" class="pqd-auto" aria-pressed="'+(look[tint]===AUTO)+'">'+automatic[tint]+'</button>';
   else bar.hidden=true;
   return
  }
  const main=groupFor(key);
  sub.innerHTML=steps[stage][2].map(([n,t])=>'<button type="button" data-key="'+n+'" aria-pressed="'+(n===main)+'">'+t+'</button>').join('');
  let html='';
  if(details[main])html+=listSelect('pqd-detail','Ajuste de '+names[main],details[main],key);
  if(filters[key])html+=listSelect('pqd-rack','Filtrar estilos',Object.keys(filters[key]).map((t,j)=>[t,!j&&key===3?'Todos los peinados':t]),style||Object.keys(filters[key])[0]);
  if(paid.has(key))html+=listSelect('pqd-available','Disponibilidad',['Todo','Disponibles','Con puntos'].map(t=>[t,t]),availability);
  if(key===13&&!look[61]&&paired[look[13]]){
   const hat=paired[look[13]];
   html+='<button type="button" class="pqd-match">'+(look[11]===hat?'Quitar complemento':locked(11,hat)?'Añadir · '+shop.price(11,hat)+' pts':'Completar conjunto')+'</button>';
  }
  if(key===51&&look[51])html+='<button type="button" class="pqd-flip">Cambiar de lado</button>';
  if(key===69)html+='<span>Elige la pose del podio.</span>';
  if(key===71||key===1)html+='<button type="button" class="pqg-paint"><i style="--pigment:'+col(2)+'"></i>Color de piel</button>';
  if(key===0)html+='<span>Un modelo cambia todo el conjunto.</span>';
  if(key===67&&!look[61]&&![2,3,15,16,17,18,19,20,21,22].includes(look[58]))html+='<span>Se ven con falda o shorts.</span>';
  if(key===3&&look[11])html+='<button type="button" class="pqd-uncover">Quitar gorro</button>';
  bar.hidden=!html;
  bar.innerHTML=html+'<span class="pqd-count"></span>';
  if(get('.pqd-detail'))get('.pqd-detail').onchange=e=>openPart(+e.target.value);
  if(get('.pqd-rack'))get('.pqd-rack').onchange=e=>{style=e.target.value;options(true)};
  if(get('.pqd-available'))get('.pqd-available').onchange=e=>{availability=e.target.value;options(true)};
 }
 function previewTile(k,i){
  const trial=apply(k,i);
  if([3,30,35,39,40,54].includes(k)){trial[11]=0;trial[19]=0}
  if([13,22,12,71,1,45].includes(k)){trial[3]=11;trial[11]=trial[30]=0;trial[39]=trial[40]=2}
  if([1,8,9,18,21,23,32,42,43,45,49,51,70,71].includes(k))trial[47]=0;
  if([49,51,70,71,1,45].includes(k)){trial[10]=0;trial[11]=0}
  if(k===49&&[4,9,10].includes(i)){trial[3]=11;trial[30]=0}
  if(k===51)trial[9]=0;
  if(k===19)trial[11]=0;
  if([5,7,34,38,41,46].includes(k)){trial[10]=0;trial[8]=0}
  if([12,13,22,47,49,51,1,45,71].includes(k))trial[33]=0;
  if([71,1,45].includes(k)){trial[19]=trial[12]=trial[51]=trial[49]=0}
  if(k===64||k===67){trial[61]=0;trial[58]=2}
  if(k===67)trial[64]=0;
  if(longView.has(k)){
   if(k!==69)trial[69]=0;
   if(k!==56&&k!==57&&k!==69){trial[56]=0;trial[57]=2;trial[33]=0}
   if(k===56){trial[57]=2;trial[33]=trial[11]=0;trial[61]=0;trial[13]=0;trial[58]=6;trial[59]=0x405277;trial[14]=0x7965cb;trial[64]=0}
  }
  let portrait=k===33?piquePartner.tile(i):avatarHTML(trial,'still',longView.has(k));
  const frameBox=({58:'-32 303 264 399',61:'-48 160 296 550',64:i===5?'0 559 200 185':'-4 603 208 141',67:'-30 380 260 327',56:'-73 26 346 719'})[k];
  if(frameBox)portrait=portrait.replace('viewBox="-88 -102 376 850"','viewBox="'+frameBox+'"');
  const view=k===10&&i===10?'37 53 126 80':focus[k];
  if(view)portrait=portrait.replace('viewBox="0 0 200 200"','viewBox="'+view+'"');
  return portrait
 }
 function options(reset=false){
  const scroll=reset?0:gallery.scrollTop;
  watch?.disconnect();wheel?.destroy();wheel=undefined;gallery.replaceChildren();
  if(tint){
   gallery.className='pqd-zone pqd-palette';
   const k=tint;
   wheel=piqueWheel(gallery,col(k),(color,done)=>{
    if(saving||tint!==k)return;
    const trial=look.slice();trial[k]=rgb(color);
    if(done){remember(trial);get('.pqd-auto')?.setAttribute('aria-pressed','false')}
    const chip=get('[data-tint-key="'+k+'"] i');if(chip)chip.style.background=color;
    cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>update(done?look:trial))
   },colors[k].slice(0,12));return
  }
  const picked=selected(),values=galleryValues();
  const amount=get('.pqd-count');if(amount)amount.textContent=values.length+(values.length===1?' opción':' opciones');
  if(!values.length){
   gallery.className='pqd-zone pqs-empty';
   gallery.innerHTML='<p>'+(key!==-1?'No hay opciones con estos filtros.':shopFilter==='Mis artículos'?'Las piezas que compres aparecerán aquí.':'Todavía no hay artículos disponibles con tu saldo.')+'</p><button type="button" class="pqs-reset-list">Ver todo</button>';
   return
  }
  gallery.className='pqd-zone pqd-gallery'+(longView.has(key)&&key!==64?' pq-tall':'')+(focus[key]?' pqd-closeup':'')+(values.length<=6?' pq-few':'');
  gallery.dataset.group=key;
  const market=key===-1;
  gallery.innerHTML=values.map((value,pos)=>{
   const [k,i]=market?value.split('-').map(Number):[key,value];
   const cost=shop.price(k,i),lockedNow=locked(k,i);
   const active=!lockedNow&&(!(k===13||k===58)||!look[61])&&(market?look[k]===i:i===picked);
   const desc=k===33?(i===0?'Sin compañero':i===16?'Pikachu':'Eevee'):k===11&&i===46?'Gorra de Pikachu':k===12&&i===18?'Pendientes de Poké Ball':names[k];
   const item=desc+', opción '+(pos+1)+' de '+values.length+(cost?(lockedNow?', bloqueada, probar por cero puntos, comprar por '+cost+' puntos':', en propiedad'):'');
   const badge=lockedNow?'<i class="pqd-level">'+icon('lock')+cost+' pts</i>':active?'<i class="pqd-picked">'+icon('tick')+'</i>':cost?'<i class="pqs-owned">'+icon('star')+'</i>':'';
   const tintButton=active&&canPaint()?'<button type="button" class="pqd-tint" aria-label="Cambiar color · '+names[k]+'" style="--pigment:'+col(tints[k][0])+'"><span></span></button>':'';
   return '<div class="pqd-tile"><button type="button" data-pqd-option="'+value+'" class="pqd-item" aria-label="'+item+'" data-locked="'+lockedNow+'" aria-pressed="'+active+'"><span class="pqd-face" data-slot="'+k+'" data-i="'+i+'"></span>'+badge+'</button>'+tintButton+'</div>'
  }).join('');
  gallery.scrollTop=scroll;
  // El catálogo completo se puede recorrer y enfocar. Solo se dibuja la zona visible.
  const paint=el=>{if(!el.firstChild&&el.isConnected)el.innerHTML=previewTile(+el.dataset.slot,+el.dataset.i)};
  if(!window.IntersectionObserver){all('.pqd-face').forEach(paint);return}
  watch=new IntersectionObserver((entries,observer)=>{
   if(observer!==watch)return;
   for(const e of entries)if(e.isIntersecting)paint(e.target);else e.target.replaceChildren()
  },{root:gallery,rootMargin:'100px 0px'});
  const nodes=all('.pqd-face');
  if(!scroll)nodes.slice(0,8).forEach(paint);
  for(const el of nodes)watch.observe(el);
 }
 function applyPurchase(k,i,sample,bought=false){
  if(!form.isConnected)return;
  remember(sample);
  if(key===-1||key!==k){openPart(k);const item=get('[data-pqd-option="'+i+'"]');item?.scrollIntoView({block:'nearest'})}
  else {if(availability==='Con puntos')availability='Todo';render();get('[data-pqd-option="'+i+'"]')?.scrollIntoView({block:'nearest'})}
  if(bought){
   const note=document.createElement('span');note.className='pqs-note';note.setAttribute('role','status');
   note.textContent=(demo?'Prueba realizada':'¡Ya es tuyo!')+' · '+shop.total();get('.pqd-left').append(note);
   setTimeout(()=>note.remove(),2100)
  }
 }
 function render(reset=false,animate=false){cancelAnimationFrame(frame);update(look,'idle',animate);controls();options(reset)}
 function closeTint(focus){
  tint=0;render();
  get('.pqd-tint')?.scrollIntoView({block:'nearest'});
  if(focus)get('.pqd-tint')?.focus({preventScroll:true});
 }
 form.addEventListener('keydown',e=>{
  if(tint&&e.key==='Escape'&&!saving){e.preventDefault();e.stopPropagation();closeTint(true)}
 });
 function step(stack,other){
  if(!stack.length)return;
  other.push(look);look=stack.pop();
  if(!canPaint())tint=0;
  render()
 }
 function random(){
  const pick=a=>a[Math.floor(Math.random()*a.length)],v=safe(pick(presets));
  Object.assign(v,pick(PiqueLooks.features));
  v[3]=pick(filters[3].Todos.filter(i=>!locked(3,i)));v[30]=0;v[14]=rgb(pick(colors[14]));v[16]=rgb(pick(colors[16]));
  v[56]=pick(range(0,12));v[57]=pick(range(0,5));v[69]=pick(range(0,5));
  for(const k of [13,58,64])change(v,k,pick(range(0,PiqueLooks.max[k]+1).filter(i=>!locked(k,i))));
  remember(v);tint=0;style='';availability='Todo';render(true)
 }
 form.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||saving||btn.type==='submit'||btn.closest('.pqw-wheel'))return;
  clearError();
  if(btn.matches('.pqd-leave')){finish(false);return}
  if(btn.matches('.pqg-view')){full=!full;update();return}
  if(btn.matches('.pqg-play')){
   playing=!playing;motionButton();
   if(!playing){clearTimeout(poseTimer);transient=false;move(look[69])}
   else{transient=true;move((look[69]+1)%5);schedulePose()}
   return
  }
  if(btn.matches('.pqg-index')){directory();return}
  if(btn.hasAttribute('data-guide')){visit(Number(btn.dataset.guide));return}
  if(btn.matches('.pqg-back,.pqg-next')){
   if(key===-1)openPart(prevKey);
   else visit(Math.max(0,Math.min(steps.length-1,stage+(btn.matches('.pqg-next')?1:-1))));
   return
  }
  if(btn.matches('.pqs-reset-list')){
   if(key===-1)shopFilter='Todo';
   openPart(key);return
  }
  if(btn.matches('.pqs-open')){openPart(key===-1?prevKey:-1)}
  else if(btn.matches('.pqs-info-btn'))shop.info();
  else if(btn.matches('.pqd-tint,.pqg-paint')||btn.hasAttribute('data-tint-key')){
   if(!canPaint())return;
   tint=Number(btn.dataset.tintKey)||tints[key][0];
   render();
   if(!e.detail)get('.pqw-wheel-disc')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-done'))closeTint(!e.detail);
  else if(btn.hasAttribute('data-key')){
   const request=Number(btn.dataset.key);openPart(request);
   if(!e.detail)get('[data-key="'+request+'"]').focus({preventScroll:true})
  }else if(btn.hasAttribute('data-pqd-option')){
   if(key===-1){shop.preview(btn.dataset.pqdOption,look);return}
   const i=Number(btn.dataset.pqdOption);
   if(locked(key,i)){shop.preview(key+'-'+i,look);return}
   const trial=apply(key,i);
   if(key===5&&trial[5]>=12&&PiqueLooks.gestureIndex(trial)===3)trial[46]=2;
   remember(trial);
   if(key===69&&!full){full=true;render()}else render(false,key===69);
   if(!e.detail)get('[data-pqd-option="'+i+'"]')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-uncover')){remember(apply(11,0));render()}
  else if(btn.matches('.pqd-flip')){
   const v=look.slice();v[53]=1-v[53];remember(v);render()
  }else if(btn.matches('.pqd-match')){
   const v=look.slice(),hat=paired[v[13]];
   if(locked(11,hat)){shop.preview('11-'+hat,look);return}
   change(v,11,v[11]===hat?0:hat);
   if(v[11]&&hat===37)v[20]=v[14];
   remember(v);render()
  }else if(btn===preview){
   if(full){
    zoom.innerHTML='<button type="button" aria-label="Cerrar vista ampliada">×</button>'+avatarHTML(look,'idle',true,lastPos);
    zoom.showModal()
   }else{update(look,'hit');revert=setTimeout(()=>update(),1200)}
  }else if(btn.matches('.pqd-undo'))step(undo,redo);
  else if(btn.matches('.pqd-redo'))step(redo,undo);
  else if(btn.matches('.pqd-roll'))random();
  else if(btn.matches('.pqd-auto')){let v=look.slice();v[tint]=AUTO;remember(v);render()}
  else if(btn.matches('.pqd-reset')){remember(original.slice());tint=0;style='';availability='Todo';render(true)}
 });
 nick?.addEventListener('input',clearError);
 async function finish(keep){
  if(saving)return;clearError();
  const nickname=keep&&nick?nick.value.normalize('NFC').trim().replace(/ +/g,' '):'';
  if(keep&&nick&&!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]{1,15}$/.test(nickname)){
   fail('Elige un apodo de 2 a 16 caracteres que empiece por una letra.',true);return;
  }
  if(keep)get('.pqw-wheel input')?.blur();
  saving=true;form.inert=true;
  const target=keep?go:get('.pqd-leave'),label=target.innerHTML;
  target.textContent=keep?'Guardando…':'Saliendo…';
  try{if(keep)await save({nick:nickname,look:look.slice()});else await discard()}
  catch(err){fail(err?.message||'No se ha podido salir del vestuario. Inténtalo otra vez.')}
  finally{form.inert=false;saving=false;target.innerHTML=label}
 }
 form.onsubmit=e=>{e.preventDefault();finish(true)};
 if(me.shop){openPart(-1);return}
 if(me.rack){openPart(13,me.rack);return}
 const jumps={cuerpo:56,poses:69,gestos:70,rasgos:71,pokemon:33,rastas:3,bandanas:11,gorros:11,gafas:10,mascarillas:47,stickers:51,piercings:49,pendientes:12};
 openPart(Object.hasOwn(jumps,me.test)?jumps[me.test]:71,me.test==='rastas'?'Rastas':'');
};
})();
