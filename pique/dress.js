/* Pique · Vestuario. «Listo» confirma el avatar y el apodo en la sala. */
(()=>{
'use strict';
const {colors,hex,rgb,normal,AUTO}=PiqueLooks;
const {rack,crop,paired,change}=piqueCloset;
// Las ruedas pertenecen al elemento que se está editando.
const tints={
 3:[4,31,44],30:[4,31,44],35:[4,31,44],39:[4,31,44],40:[4,31,44],
 71:[2],1:[2],45:[2],22:[2],18:[2],43:[2],9:[37],
 5:[6],34:[6],38:[6],46:[6],7:[25],41:[25],
 8:[24],32:[24],42:[24],23:[36],21:[29],
 47:[48],49:[50],51:[52],54:[55],61:[62,63],13:[14,15],11:[20],10:[26],12:[27],19:[28],17:[16]
};
const optional=new Set([9,11,10,12,19,21,47,49,51,54,61]);
const tintNames={2:'Piel',4:'Base',6:'Iris',14:'Tejido',15:'Detalles',16:'Fondo',20:'Color del accesorio',24:'Labios',25:'Cejas',26:'Montura',27:'Pendientes',28:'Pinzas',29:'Barba',31:'Reflejos',36:'Dientes',37:'Marcas',44:'Puntas',48:'Tela',50:'Metal',52:'Sticker',55:'Mechón',62:'Tejido',63:'Detalles'};
const automatic={25:'Igual que el pelo',29:'Igual que el pelo',31:'Sin reflejos',44:'Sin degradado'};
const sampleLabels={4:'Pelo',20:'Accesorio',24:'Labios',52:'Sticker'};
const sampleSource={20:14,25:4,29:4,26:14,27:14,28:14,37:14,48:14,62:14};
const samples={
 2:[0,2,4,5,7,9,10,11],4:[0,2,4,7,8,11,13,14],6:[0,2,3,4,5,6,7,9],
 14:[0,3,5,6,8,11,13,15],16:[0,3,4,6,8,10,12,14],55:[1,5,6,7,8,9,10,11]
};
const names=['Modelos','Forma','Piel','Corte','Color','Forma','Iris','Cejas','Gesto','Marcas','Gafas','Accesorios de cabeza','Pendientes','Prenda','Tejido','Detalles','Color','Dibujo','Nariz','Pinzas','Color','Barba','Orejas','Dientes','Color de labios','Tono de cejas','Montura','Joya','Adorno','Tono de barba','Textura','Reflejos','Labios','','Tamaño','Raya','Esmalte','Tono de marcas','Distancia','Volumen','Largo','Altura de cejas','Ancho de boca','Ancho de nariz','Puntas','Ancho de cara','Inclinación de ojos','Mascarillas','Tela','Piercings','Metal','Stickers','Color','Lado','Mechones','Color',...Array(5).fill(''),'Prenda',...Array(8).fill(''),'Expresión','Rasgos'];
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
    catalogue:'M4 4h6v6H4ZM14 4h6v6h-6ZM4 14h6v6H4ZM14 14h6v6h-6Z',
    pencil:'M4 15 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-7 2 2-7zm10-10 5 5M4 15l5 5',
    shuffle:'M3 6h2c5 0 7 12 13 12h3M18 15l3 3-3 3M3 18h2q2 0 4-3m5-6q2-3 4-3h3m-3-3 3 3-3 3',
    undo:'M3 11a9 9 0 1 1 3 8M3 4v7h7',
    tick:'m4 12 5 5L20 6',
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
const eyeBox='52 58 96 48',mouthBox='69 101 62 34',noseBox='79.5 76 41 34.5';
const focus={5:eyeBox,6:eyeBox,7:eyeBox,8:mouthBox,9:'45 68 110 64',10:'40 55 120 64',12:'30 84 54 52',13:crop,61:crop,18:noseBox,21:'60 98 80 46',22:'23 58 80 61',23:mouthBox,32:mouthBox,47:'42 79 116 72',49:'51 60 98 72',51:'48 77 104 60',70:'34 39 132 108',34:eyeBox,38:eyeBox,41:eyeBox,42:mouthBox,43:noseBox,46:eyeBox};
// Los controles 70 y 71 combinan varios rasgos.
const steps=[
 ['Cara',2,[[71,'Rasgos'],[1,'Forma'],[18,'Nariz'],[22,'Orejas'],[9,'Marcas'],[21,'Barba'],[0,'Avatares']]],
 ['Expresión',3,[[70,'Gesto'],[5,'Ojos'],[7,'Cejas'],[8,'Boca'],[32,'Labios'],[23,'Dientes']]],
 ['Pelo',1,[[3,'Peinado'],[30,'Textura'],[39,'Volumen'],[40,'Largo'],[35,'Raya'],[54,'Mechones']]],
 ['Ropa',5,[[13,'Prendas'],[61,'Vestidos y petos']]],
 ['Extras',6,[[11,'Cabeza'],[10,'Gafas'],[12,'Pendientes'],[19,'Pinzas'],[47,'Mascarillas'],[49,'Piercings'],[51,'Stickers'],[17,'Fondo']]]
];
const details={1:[[1,'Forma de cara'],[45,'Anchura de cara']],18:[[18,'Forma de nariz'],[43,'Anchura de nariz']],5:[[5,'Forma de ojos'],[34,'Tamaño'],[38,'Separación'],[46,'Inclinación']],7:[[7,'Forma de cejas'],[41,'Altura de cejas']],8:[[8,'Forma de boca'],[42,'Anchura de boca']]};
const filters={3:hairCatalog,13:rack};
const groupFor=k=>Number(Object.keys(details).find(n=>details[n].some(([id])=>id===k))??k);
const indexFor=k=>steps.findIndex(s=>s[2].some(([id])=>id===groupFor(k)));
const listSelect=(cls,label,rows,val)=>'<select class="'+cls+'" aria-label="'+label+'">'+rows.map(([id,text])=>'<option value="'+id+'"'+(id===val?' selected':'')+'>'+text+'</option>').join('')+'</select>';
let dispose=()=>{};
window.drawDress=(root,me,save,discard)=>{
 dispose();
 const demo=!!me.demo;
 const original=normal(me.look),undo=[],redo=[],same=(a,b)=>a.join()===b.join();
 const collections=[PiqueClassic,PiqueQuick];
 let look=original.slice(),key=0,stage=0,tint=0,style='',collection=0,page=0;
 let frame=0,wheel,saving=false,revert,watch,fromStrip=false;
 const current=()=>collections[collection];
 const pageSize=8;
 const findLook=()=>current().findIndex(v=>same(v,look));
 const choosePage=()=>{const found=findLook();if(found>=0)page=Math.floor(found/pageSize)};
 const form=document.createElement('form');
 form.className='pq-dress'+(demo?' pqd-demo':'');form.noValidate=true;
 form.setAttribute('aria-label','Personaliza tu avatar');
 const tool=(c,id,t,show=false)=>'<button type="button" class="pqd-'+c+'" aria-label="'+t+'" title="'+t+'">'+icon(id)+(show?t:'')+'</button>';
 const avThumb=v=>avatarHTML(v,'still');
 const navigation='<nav class="pqg-nav" aria-label="Pasos del vestuario">'+steps.map(([text,ic],i)=>'<button type="button" data-guide="'+i+'">'+icon(ic)+'<span>'+text+'</span></button>').join('')+'</nav>';
 const inRoom=!demo&&!me.personal;
 // El descarte inicial también marcaría al participante como listo en el servidor.
 const canLeave=!inRoom||me.ready;
 const confirmTitle=inRoom?'Guarda tu avatar y tu apodo y avisa a tu profesora de que puedes empezar.':'Guarda tu avatar y cierra el vestuario.';
 form.innerHTML='<section class="pqd-left"><header><button type="button" class="pqd-reset" title="Recuperar el avatar inicial" aria-label="Recuperar el avatar inicial">'+avThumb(original)+'<span>Mi avatar</span></button>'+
   tool('undo','back','Deshacer')+tool('redo','forward','Rehacer')+'</header>'+
  '<div class="pq-stage"><button type="button" class="pqd-preview"></button>'+
  '<div class="pq-switch">'+tool('roll','shuffle','Al azar')+'</div></div>'+
  '<div class="pqd-identity">'+(inRoom?'<label>Tu apodo<input autocomplete="off" type="text" spellcheck="false" maxlength="16" minlength="2" placeholder="Tu apodo" required enterkeyhint="done"></label><p>Elige un apodo sin datos personales.</p>':
   demo&&!me.teacher?'<p>La prueba se guarda en este navegador.</p>':'')+
  '<div class="pqd-warning" id="pqd-warning" role="alert" hidden></div></div>'+
  '<div class="pq-exit"><button class="pqd-save" type="submit" title="'+confirmTitle+'">'+icon('tick')+(inRoom?'Listo':'Guardar avatar')+'</button>'+
  '<button type="button" class="pqd-leave"'+(canLeave?'':' hidden disabled')+'>Salir sin guardar</button></div></section>'+
  '<section class="pq-quick" aria-label="Avatares rápidos">'+
  '<header><h2>Elige tu avatar</h2><button class="pq-custom" type="button" aria-label="Personalizar mi avatar" aria-describedby="pq-custom-hint">'+icon('pencil')+
  '<span>Personalizar<span class="pq-long"> mi avatar</span><small id="pq-custom-hint">Cara, pelo, ropa y colores</small></span>'+icon('next')+'</button></header>'+
  '<div class="pq-picks"></div><footer><select class="pq-collection" aria-label="Colección de avatares"><option>Clásicos</option><option>Más estilos</option></select><div class="pq-pages">'+
  '<button class="pq-less" type="button" aria-label="Avatares anteriores">'+icon('prev')+'</button><span class="pq-tally" aria-live="polite"></span>'+
  '<button class="pq-more" type="button">Más avatares '+icon('next')+'</button></div>'+
  '</footer></section>'+
  '<section class="pqd-edit" hidden>'+navigation+'<div class="pqd-sub"></div><div class="pqd-filters"></div><div class="pqd-colors" role="group" hidden></div><div class="pqd-zone"></div>'+
  '<div class="pqg-actions"><button type="button" class="pqg-back">'+icon('prev')+'Anterior</button><button class="pqg-index" type="button">'+icon('catalogue')+'Todas las opciones</button><button type="button" class="pqg-next"></button></div></section>';
 root.replaceChildren(form);
 const get=s=>form.querySelector(s),all=s=>[...form.querySelectorAll(s)];
 const quick=get('.pq-quick'),picks=get('.pq-picks'),editor=get('.pqd-edit');
 const strip=get('.pqd-colors');
 const preview=get('.pqd-preview'),sub=get('.pqd-sub'),gallery=get('.pqd-zone'),bar=get('.pqd-filters'),go=get('.pqd-save'),warning=get('.pqd-warning'),nick=get('.pqd-identity input');
 if(nick)nick.value=me.nick||'';
 const index=document.createElement('dialog');
 index.className='pqg-directory';index.setAttribute('aria-label','Todas las opciones');
 document.body.append(index);
 index.onclick=e=>{if(e.target===index||e.target.closest('.pqg-x'))index.close()};
 const observer=new MutationObserver(()=>{if(!form.isConnected)destroy()});
 observer.observe(document.getElementById('root')||root,{childList:true});
 function destroy(){
  index.remove();observer.disconnect();watch?.disconnect();wheel?.destroy();
  cancelAnimationFrame(frame);clearTimeout(revert)
 }
 dispose=destroy;
 function directory(){
  const label=(k,v,t)=>v===13?'Camisetas, camisas y chaquetas':k===5&&v!==5?'Ojos · '+t:t;
  index.innerHTML='<header><h2>Todas las opciones</h2><button class="pqg-x" type="button" aria-label="Cerrar">×</button></header>'+
   '<div class="pqg-list">'+steps.map(([name,ic,opts])=>'<section><h3>'+icon(ic)+name+'</h3><div>'+
    opts.flatMap(([k,title])=>(details[k]||[[k,title]]).map(([v,t])=>'<button type="button" data-jump="'+v+'" aria-pressed="'+(v===key)+'">'+label(k,v,t)+'</button>')).join('')+'</div></section>').join('')+'</div>';
  for(const btn of index.querySelectorAll('[data-jump]'))btn.onclick=()=>{index.close();openPart(+btn.dataset.jump)};
  index.showModal();index.scrollTop=0
 }
 const clearError=()=>{warning.hidden=true;warning.textContent='';nick?.removeAttribute('aria-invalid');nick?.removeAttribute('aria-describedby')};
 const fail=(msg,invalid=false)=>{
  warning.textContent=msg;warning.hidden=false;
  if(invalid){nick.setAttribute('aria-invalid','true');nick.setAttribute('aria-describedby',warning.id);nick.focus()}
 };
 const col=k=>hex(look[k]===AUTO?look[4]:look[k]);
 function remember(candidate){
  if(same(candidate,look))return;
  undo.push(look);if(undo.length>80)undo.shift();redo.length=0;look=candidate;
 }
 const canPaint=()=>!!tints[key]&&(!optional.has(key)||!!look[key])&&(key!==23||!!look[23]||look[8]===5)
  &&!(key===13&&look[61])&&!(key===54&&look[3]===10);
 function colorStrip(){
  strip.hidden=!!tint||!canPaint();strip.replaceChildren();
  if(strip.hidden)return;
  const k=tints[key][0],source=sampleSource[k]||k,name=sampleLabels[k]||tintNames[k];
  const tones=samples[source]||range(0,8);
  strip.setAttribute('aria-label','Color · '+name);
  strip.innerHTML='<button type="button" class="pqg-paint" title="Abrir la rueda de color · '+name+'"><i style="--pigment:'+col(k)+'"></i>Cambiar color</button>'+
   '<span>'+name+'</span><div class="pqd-samples">'+tones.map(i=>{
    const color=colors[k][i],label=PiqueLooks.labels[source]?.[i]||'Tono '+(i+1);
    return '<button type="button" data-swatch="'+i+'" title="'+label+'" aria-label="'+name+' · '+label+'" aria-pressed="'+(look[k]===rgb(color))+'" style="--tone:'+color+'"></button>'
   }).join('')+'</div>';
 }
 const apply=(k,i)=>{
  if(k===0)return current()[i].slice();
  const v=look.slice();
  if(k===71)Object.assign(v,PiqueLooks.features[i]);else change(v,k,i);
  return v
 };
 const selected=()=>key===70?PiqueLooks.gestureIndex(look):key===71?PiqueLooks.features.findIndex(f=>Object.entries(f).every(([k,v])=>v===look[k])):key?look[key]:findLook();
 function galleryValues(){
  if(key===71)return [0,1,2,3,8,9,10,11,4,5,6,7,12,13,14,15];
  if(key===70)return range(0,8);
  const group=filters[key];
  const choices=group?group[style]||Object.values(group)[0]:range(0,PiqueLooks.max[key]+1);
  const prefer=key===11?[0,47,51,48,50,52,49,46,40,41,38,39,42,17,34,35,36,37,43,44,45,12,18]:
   key===12?[0,19,20,21,22]:key===10?[0,23,24,25,26]:[];
  return [...new Set([...prefer,...choices])].filter(i=>key!==12||i!==18)
 }
 function update(trial=look,mood='idle'){
  clearTimeout(revert);
  preview.innerHTML=avatarHTML(trial,mood);
  preview.setAttribute('aria-label',preview.title='Ver reacción al acertar');
  get('.pqd-undo').disabled=!undo.length;get('.pqd-redo').disabled=!redo.length;
  get('.pqd-reset').disabled=same(original,look);
 }
 function openPart(n,section=''){
  if(n===0)choosePage();
  stage=indexFor(n);
  key=n;style=section;tint=0;render(true)
 }
 function visit(i){openPart(steps[i][2][0][0])}
 function renderQuick(){
  const list=current(),start=page*pageSize,count=list.length;
  get('.pq-collection').selectedIndex=collection;
  get('.pq-tally').textContent=(page+1)+' / '+Math.ceil(count/pageSize);
  const batch=collection+'-'+page;
  if(picks.dataset.batch!==batch){
   picks.dataset.batch=batch;
   picks.innerHTML=list.slice(start,start+pageSize).map((v,j)=>
    '<button type="button" data-quick="'+(start+j)+'" aria-label="Avatar '+(start+j+1)+' de '+count+'" style="--paper:'+hex(v[16])+'">'+
      avThumb(v)+'<i>'+icon('tick')+'</i></button>').join('');
  }
  for(const el of picks.children)el.setAttribute('aria-pressed',String(same(list[+el.dataset.quick],look)))
 }
 get('.pq-collection').onchange=e=>{collection=e.target.selectedIndex;page=0;choosePage();renderQuick()};
 function controls(){
  quick.hidden=key!==0;editor.hidden=key===0;
  if(!key){renderQuick();return}
  all('[data-guide]').forEach((el,i)=>el.setAttribute('aria-current',i===stage?'step':'false'));
  get('.pqg-next').hidden=stage===steps.length-1;
  get('.pqg-next').innerHTML='Siguiente '+icon('next');
  get('.pqg-actions').hidden=!!tint;
  colorStrip();
  sub.className='pqd-sub';bar.hidden=false;bar.replaceChildren();
  if(tint){
   sub.classList.add('pqd-paintbar');
   sub.innerHTML=tints[key].map(k=>'<button type="button" data-tint-key="'+k+'" aria-pressed="'+(tint===k)+'"><i style="background:'+col(k)+'"></i>'+tintNames[k]+'</button>').join('')+
    '<button type="button" class="pqd-done" title="Volver al editor de avatar">'+icon('prev')+'Volver</button>';
   if(tint in automatic)bar.innerHTML='<button type="button" class="pqd-auto" aria-pressed="'+(look[tint]===AUTO)+'">'+automatic[tint]+'</button>';
   else bar.hidden=true;
   return
  }
  const main=groupFor(key);
  sub.innerHTML=steps[stage][2].map(([n,t])=>'<button type="button" data-key="'+n+'" aria-pressed="'+(n===main)+'">'+t+'</button>').join('');
  let html='';
  if(details[main])html+=listSelect('pqd-detail','Ajuste de '+names[main],details[main],key);
  if(filters[key])html+=listSelect('pqd-rack','Filtrar estilos',Object.keys(filters[key]).map((t,j)=>[t,!j&&key===3?'Todos los peinados':t]),style||Object.keys(filters[key])[0]);
  if(key===13&&!look[61]&&paired[look[13]]){
   const hat=paired[look[13]];
   html+='<button type="button" class="pqd-match">'+(look[11]===hat?'Quitar complemento':'Completar conjunto')+'</button>';
  }
  if(key===51&&look[51])html+='<button type="button" class="pqd-flip">Cambiar de lado</button>';
  if(key===54&&look[3]===10)html+='<span>El corte al cero no admite mechones.</span><button type="button" data-key="3">Elegir peinado</button>';
  else if([3,54].includes(key)&&look[11])html+='<button type="button" class="pqd-uncover">Quitar gorro</button>';
  bar.hidden=!html;
  bar.innerHTML=html+'<span class="pqd-count"></span>';
  if(get('.pqd-detail'))get('.pqd-detail').onchange=e=>openPart(+e.target.value);
  if(get('.pqd-rack'))get('.pqd-rack').onchange=e=>{style=e.target.value;options(true)};
 }
 function previewTile(k,i){
  const trial=apply(k,i);
  if([3,30,35,39,40,54].includes(k)){trial[11]=0;trial[19]=0}
  if([13,61,22,12,71,1,45].includes(k)){trial[3]=11;trial[11]=trial[30]=0;trial[39]=trial[40]=2}
  if([1,8,9,18,21,23,32,42,43,45,49,51,70,71].includes(k))trial[47]=0;
  if([49,51,70,71,1,45].includes(k)){trial[10]=0;trial[11]=0}
  if(k===49&&[4,9,10].includes(i)){trial[3]=11;trial[30]=0}
  if(k===51)trial[9]=0;
  if(k===19)trial[11]=0;
  if([5,7,34,38,41,46].includes(k)){trial[10]=0;trial[8]=0}
  // En el detalle solo interesa la nariz. El retrato grande conserva los accesorios.
  if(k===18||k===43){
   trial[9]=trial[10]=trial[21]=trial[49]=trial[51]=trial[11]=0;
   trial[3]=11;trial[30]=trial[54]=0
  }
  if([71,1,45].includes(k)){trial[19]=trial[12]=trial[51]=trial[49]=0}
  let portrait=avThumb(trial);
  const view=k===10&&i===10?'37 53 126 80':focus[k];
  if(view)portrait=portrait.replace('viewBox="0 0 200 200"','viewBox="'+view+'"');
  return portrait
 }
 function options(reset=false){
  const scroll=reset?0:gallery.scrollTop;
  watch?.disconnect();wheel?.destroy();wheel=undefined;gallery.replaceChildren();
  if(!key)return;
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
  if(key===54&&look[3]===10){
   gallery.className='pqd-zone';delete gallery.dataset.group;
   if(look[54])gallery.innerHTML='<button type="button" class="pqd-clear-locks" data-pqd-option="0">Quitar los mechones guardados</button>';
   return
  }
  const picked=selected(),values=galleryValues();
  const amount=get('.pqd-count');if(amount)amount.textContent=values.length+(values.length===1?' opción':' opciones');
  gallery.className='pqd-zone pqd-gallery'+(focus[key]?' pqd-closeup':'')+(values.length<=6?' pq-few':'');
  gallery.dataset.group=key;
  gallery.innerHTML=values.map((value,pos)=>{
   const k=key,i=value;
   const active=(k!==13||!look[61])&&i===picked;
   const desc=k===18?'Nariz · '+PiqueLooks.labels[18][i]:k===43?'Anchura de nariz · '+['Muy estrecha','Estrecha','Media','Ancha','Muy ancha'][i]:
    k===54?'Mechones · '+piqueMechones.names[i]:k===1?'Cara · '+PiqueLooks.labels[1][i]:k===11&&i===46?'Gorra de Pikachu':names[k];
   const item=desc+', opción '+(pos+1)+' de '+values.length;
   const badge=active?'<i class="pqd-picked">'+icon('tick')+'</i>':'';
   const tintButton=active&&k!==18&&canPaint()?'<button type="button" class="pqd-tint" aria-label="Cambiar color · '+names[k]+'" style="--pigment:'+col(tints[k][0])+'"><span></span></button>':'';
   return '<div class="pqd-tile"><button type="button" data-pqd-option="'+value+'" class="pqd-item" title="'+desc+'" aria-label="'+item+'" aria-pressed="'+active+'"><span class="pqd-face" data-slot="'+k+'" data-i="'+i+'"></span>'+badge+'</button>'+tintButton+'</div>'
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
 function render(reset=false){cancelAnimationFrame(frame);update();controls();options(reset)}
 function closeTint(focus){
  tint=0;render();
  const opener=fromStrip?get('.pqg-paint'):get('.pqd-tint');
  if(!fromStrip)opener?.scrollIntoView({block:'nearest'});
  if(focus)opener?.focus({preventScroll:true});
 }
 form.addEventListener('keydown',e=>{
  if(tint&&e.key==='Escape'&&!saving){e.preventDefault();e.stopPropagation();closeTint(true)}
 });
 function step(stack,other){
  if(!stack.length)return;
  other.push(look);look=stack.pop();
  if(!canPaint())tint=0;
  if(!key)choosePage();
  render()
 }
 function random(){
  const list=current(),i=findLook(),n=Math.floor(Math.random()*(list.length-(i>=0?1:0)));
  const chosen=i>=0&&n>=i?n+1:n;
  remember(list[chosen].slice());page=Math.floor(chosen/pageSize);
  openPart(0)
 }
 form.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||saving||btn.type==='submit'||btn.closest('.pqw-wheel'))return;
  clearError();
  if(btn.matches('.pqd-leave')){finish(false);return}
  if(btn.matches('[data-quick]')){remember(apply(0,+btn.dataset.quick));update();renderQuick();return}
  if(btn.matches('.pq-more,.pq-less')){
   const pages=Math.ceil(current().length/pageSize);
   page=(page+pages+(btn.matches('.pq-more')?1:-1))%pages;renderQuick();return
  }
  if(btn.matches('.pq-custom')){visit(0);if(!e.detail)get('[data-guide="0"]').focus();return}
  if(btn.matches('.pqg-index')){directory();return}
  if(btn.hasAttribute('data-guide')){visit(Number(btn.dataset.guide));return}
  if(btn.matches('.pqg-back,.pqg-next')){
   if(stage===0&&btn.matches('.pqg-back'))openPart(0);
   else visit(Math.max(0,Math.min(steps.length-1,stage+(btn.matches('.pqg-next')?1:-1))));
   return
  }else if(btn.hasAttribute('data-swatch')){
   if(!canPaint())return;
   const k=tints[key][0],index=Number(btn.dataset.swatch),v=look.slice();
   v[k]=rgb(colors[k][index]);remember(v);render();
   if(!e.detail)get('[data-swatch="'+index+'"]')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-tint,.pqg-paint')||btn.hasAttribute('data-tint-key')){
   if(!canPaint())return;
   if(!tint)fromStrip=btn.matches('.pqg-paint');
   tint=Number(btn.dataset.tintKey)||tints[key][0];
   render();
   if(!e.detail)get('.pqw-wheel-disc')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-done'))closeTint(!e.detail);
  else if(btn.hasAttribute('data-key')){
   const request=Number(btn.dataset.key);openPart(request);
   if(!e.detail)(request?get('[data-key="'+request+'"]'):get('.pq-custom')).focus({preventScroll:true})
  }else if(btn.hasAttribute('data-pqd-option')){
   const i=Number(btn.dataset.pqdOption);
   const trial=apply(key,i);
   if(key===5&&trial[5]>=12&&PiqueLooks.gestureIndex(trial)===3)trial[46]=2;
   remember(trial);
   render();
   if(!e.detail)get('[data-pqd-option="'+i+'"]')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-uncover')){remember(apply(11,0));render()}
  else if(btn.matches('.pqd-flip')){
   const v=look.slice();v[53]=1-v[53];remember(v);render()
  }else if(btn.matches('.pqd-match')){
   const v=look.slice(),hat=paired[v[13]];
   change(v,11,v[11]===hat?0:hat);
   if(v[11]&&hat===37)v[20]=v[14];
   remember(v);render()
  }else if(btn===preview){
   update(look,'hit');revert=setTimeout(()=>update(),1200)
  }else if(btn.matches('.pqd-undo'))step(undo,redo);
  else if(btn.matches('.pqd-redo'))step(redo,undo);
  else if(btn.matches('.pqd-roll'))random();
  else if(btn.matches('.pqd-auto')){let v=look.slice();v[tint]=AUTO;remember(v);render()}
  else if(btn.matches('.pqd-reset')){remember(original.slice());tint=0;style='';if(!key)choosePage();render(true)}
 });
 nick?.addEventListener('input',clearError);
 async function finish(keep){
  if(saving||(!keep&&!canLeave))return;clearError();
  const nickname=keep&&nick?nick.value.normalize('NFC').trim().replace(/ +/g,' '):'';
  if(keep&&nick&&!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]{1,15}$/.test(nickname)){
   fail('Elige un apodo de 2 a 16 caracteres que empiece por una letra.',true);return;
  }
  if(keep)get('.pqw-wheel input')?.blur();
  saving=true;form.inert=true;form.setAttribute('aria-busy','true');
  const target=keep?go:get('.pqd-leave'),label=target.innerHTML;
  target.textContent=!keep?'Saliendo…':inRoom?'Confirmando…':'Guardando…';
  let issue='';
  try{if(keep)await save({nick:nickname,look:look.slice()});else await discard()}
  catch(err){
   issue=err?.message||(!keep?'No se ha podido salir del vestuario. Inténtalo otra vez.':inRoom?'No se ha podido confirmar. Vuelve a pulsar «Listo».':'No se ha podido guardar el avatar. Inténtalo otra vez.');
  }
  finally{
   form.inert=false;form.removeAttribute('aria-busy');saving=false;target.innerHTML=label;
  }
  if(issue&&form.isConnected){
   const invalid=!!nick&&/apodo/i.test(issue);
   fail(issue,invalid);if(!invalid)target.focus()
  }
 }
 form.onsubmit=e=>{e.preventDefault();finish(true)};
 if(me.rack){openPart(13,me.rack);return}
 const jumps={gestos:70,rasgos:71,pokemon:11,narices:18,mechones:54,rastas:3,bandanas:11,gorros:11,gafas:10,mascarillas:47,stickers:51,piercings:49,pendientes:12};
 if(Object.hasOwn(jumps,me.test))openPart(jumps[me.test],me.test==='rastas'?'Rastas':'');
 else render(true);
};
})();
