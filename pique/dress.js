/* Pique · Vestuario. Solo Guardar envía cambios a la sala. */
(()=>{
'use strict';
const {colors,labels,hex,rgb,presets,normal,AUTO}=PiqueLooks;
const {rack,crop,paired,change,basics}=piqueCloset;
const tabs=['Ideas','Pelo','Cara','Ojos','Boca','Ropa','Extras','Fondo'];
const group=[[0,69],[3,54,30,35,39,40],[1,45,22,18,43,9],[5,34,38,46,7,41],[8,32,42,23,21],[13],[11,19,10,47,12,49,51,33],[17]];
// Las ruedas pertenecen al elemento que se está editando.
const tints={
 3:[4,31,44],30:[4,31,44],35:[4,31,44],39:[4,31,44],40:[4,31,44],
 1:[2],45:[2],22:[2],18:[2],43:[2],9:[37],
 5:[6],34:[6],38:[6],46:[6],7:[25],41:[25],
 8:[24],32:[24],42:[24],23:[36],21:[29],
 47:[48],49:[50],51:[52],54:[55],58:[59,60],61:[62,63],64:[65,66],67:[68],13:[14,15],11:[20],10:[26],12:[27],19:[28],17:[16]
};
const optional=new Set([9,11,10,12,19,21,47,49,51,54,61,67]);
const tintNames={2:'Piel',4:'Base',6:'Iris',14:'Tejido',15:'Detalles',16:'Fondo',20:'Color del accesorio',24:'Labios',25:'Cejas',26:'Montura',27:'Pendientes',28:'Pinzas',29:'Barba',31:'Mechas',36:'Dientes',37:'Marcas',44:'Puntas',48:'Tela',50:'Metal',52:'Sticker',55:'Mechón',59:'Tejido',60:'Detalles',62:'Tejido',63:'Detalles',65:'Base',66:'Detalles',68:'Medias'};
const automatic={25:'Igual que el pelo',29:'Igual que el pelo',31:'Sin mechas',44:'Sin degradado'};
const names=['Modelos','Forma','Piel','Corte','Color','Forma','Iris','Cejas','Gesto','Marcas','Gafas','Accesorios de cabeza','Pendientes','Prenda','Tejido','Detalles','Color','Dibujo','Nariz','Pinzas','Color','Barba','Orejas','Dientes','Color de labios','Tono de cejas','Montura','Joya','Adorno','Tono de barba','Textura','Mechas','Labios','Hombro','Tamaño','Raya','Esmalte','Tono de marcas','Distancia','Volumen','Largo','Altura de cejas','Ancho de boca','Ancho de nariz','Puntas','Ancho de cara','Inclinación de ojos','Mascarillas','Tela','Piercings','Metal','Stickers','Color','Lado','Mechones','Color','Complexión','Altura','Parte de abajo','Tejido','Detalles','Vestidos y petos','Tejido','Detalles','Calzado','Base','Detalles','Medias','Color','Expresión'];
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
const focus={5:eyeBox,6:eyeBox,7:eyeBox,8:mouthBox,9:'45 68 110 64',10:'40 55 120 64',12:'30 84 54 52',13:crop,18:noseBox,21:'60 98 80 46',22:'23 58 80 61',23:mouthBox,32:mouthBox,47:'42 79 116 72',49:'51 60 98 72',51:'48 77 104 60',69:'34 39 132 108',34:eyeBox,38:eyeBox,41:eyeBox,42:mouthBox,43:noseBox,46:eyeBox};
let dispose=()=>{};
window.drawDress=(root,me,wallet,save,demo=false,exchange)=>{
 dispose();
 let section='Toda la ropa',shopFilter='Novedades';
 const shop=piqueShop(demo,wallet,exchange,applyPurchase,render,demo&&me.test==='pokemon');
 const {locked}=shop;
 const clothes=[[13,'Arriba'],[58,'Abajo'],[61,'Vestidos y petos'],[64,'Calzado'],[67,'Medias']];
 const shape=[[56,'Complexión'],[57,'Altura']];
 const lowerKeys=[56,57,58,61,64,67];
 let full=false;
 const racks={...rack};
 const filters={Todos:hairCatalog.Todos,Gratis:hairCatalog.Todos.filter(i=>!shop.price(3,i)),'Con puntos':hairCatalog.Todos.filter(i=>shop.price(3,i)),...hairCatalog};
 const regular={34:6,41:7,38:91,47:2,45:50,43:91,40:6,49:7,108:91,114:7,123:5,119:0,133:2,127:4,131:0,111:1};
 const steps=[
  {label:'Cara',title:'Elige la forma de tu cara',tab:2,key:1},
  {label:'Gesto',title:'Dale expresión',tab:0,key:69},
  {label:'Pelo',title:'Elige tu peinado',tab:1,key:3},
  {label:'Cuerpo',title:'Elige tu silueta',tab:5,key:56},
  {label:'Ropa',title:'Elige tu ropa',tab:5,key:13},
  {label:'Extras',title:'Añade accesorios',tab:6,key:11}
 ];
 let guided=!(me.shop||me.rack||me.test),stage=0;
 const stageOf=t=>({2:0,0:1,3:1,4:1,1:2,5:4,6:5})[t]??0;
 const safe=arr=>arr.map((v,i)=>locked(i,v)?i===3?(regular[v]??0):0:v);
 const headFirst=[0,46,40,41,38,39,42,17,34,35,36,37,43,44,45,12,18];
 const earrings=[0,18,...range(1,17)],partners=[0,16,17];
 const headwear=[...headFirst,...range(1,46).filter(i=>!headFirst.includes(i))];
 const views=[32,33,34,35,36,37,38,39,...range(24,8),...range(0,24)];
 const original=demo&&(me.rack||me.test)?normal(me.look):safe(normal(me.look));
 let look=original.slice(),tab=0,key=0,tint=0,page=0,filter='Todos',wheel,saving=false,frame=0;
 const undo=[],redo=[],same=(a,b)=>a.join()===b.join();
 const form=document.createElement('form');
 form.className='pq-dress'+(demo?' pqd-demo':'');form.noValidate=true;
 form.setAttribute('aria-label','Personaliza tu avatar');
 const tool=(c,id,t,show=false)=>`<button type="button" class="pqd-${c}" aria-label="${t}" title="${t}">${icon(id)}${show?t:''}</button>`;
 form.innerHTML=`<section class="pqd-left">
 <header><button type="button" class="pqs-open" aria-label="Abrir la tienda"><span>Tienda</span></button>${tool('undo','back','Deshacer')}${tool('redo','forward','Rehacer')}${tool('reset','undo','Restaurar el original')}</header>
 <button type="button" class="pqd-preview" aria-label="Ver reacción al acertar" title="Ver reacción al acertar"></button>
 <button type="button" class="pqg-view" aria-label="Ver cuerpo entero"></button>
 <div class="pqd-mix">${tool('roll','shuffle','Al azar',true)}<button type="button" class="pqg-toggle"></button></div>
 <div class="pqd-identity">
 ${demo?'<p>Prueba con puntos ficticios. Los cambios no se guardan.</p>':me.personal?'<p>Lo que compres es tuyo. Guarda el avatar para la próxima partida.</p>':'<label>Tu apodo<input autocomplete="off" type="text" spellcheck="false" maxlength="16" minlength="2" placeholder="Tu apodo" required enterkeyhint="done"></label><p>Otras clases verán tu apodo. Evita los datos personales.</p>'}
 <div class="pqd-warning" role="alert" hidden></div></div>
 <button class="pqd-save" type="submit">${demo?'Volver a Pique':me.personal?'Guardar avatar':'Guardar y jugar'} ${icon('enter')}</button>
 </section><section class="pqd-edit">
 <nav class="pqg-nav" aria-label="Pasos del vestuario">${steps.map((step,i)=>`<button type="button" data-guide="${i}"><i>${i+1}</i>${step.label}</button>`).join('')}</nav>
 <nav aria-label="Partes del avatar" class="pqd-tabs">${tabs.map((t,i)=>`<button type="button" data-pqd-tab="${i}">${icon(i)}${t}</button>`).join('')}</nav>
 <div class="pqd-sub"></div>
 <div class="pqd-zone"></div>
 <div class="pqd-footer">${tool('prev','prev','Página anterior')}<div class="pqd-caption" aria-live="polite"></div><span class="pqd-count"></span>${tool('next','next','Página siguiente')}</div>
 <div class="pqg-actions"><button type="button" class="pqg-back">${icon('prev')}Anterior</button><span aria-live="polite"></span><button type="button" class="pqg-next"></button></div></section>`;
 root.replaceChildren(form);
 const get=s=>form.querySelector(s),all=s=>[...form.querySelectorAll(s)];
 const preview=get('.pqd-preview'),sub=get('.pqd-sub'),gallery=get('.pqd-zone'),caption=get('.pqd-caption'),prev=get('.pqd-prev'),next=get('.pqd-next'),warning=get('.pqd-warning'),go=get('.pqd-save'),nick=get('.pqd-identity input');
 if(nick)nick.value=me.nick||'';
 const zoom=document.createElement('dialog');zoom.className='pqg-zoom';
 document.body.append(zoom);
 zoom.onclick=()=>zoom.close();
 function pose(on){full=on;form.classList.toggle('pqg-full',on)}
 function enlarge(){
  zoom.innerHTML='<button type="button" aria-label="Cerrar vista ampliada">×</button>'+avatarHTML(look,'idle',true);
  zoom.showModal()
 }
 const clearError=()=>{warning.hidden=true;warning.textContent='';nick?.removeAttribute('aria-invalid')};
 const fail=(msg,invalid=false)=>{warning.textContent=msg;warning.hidden=false;if(invalid)nick.setAttribute('aria-invalid','true')};
 const resetWheel=()=>{wheel?.destroy();wheel=undefined};
 let revert;
 const observer=new MutationObserver(()=>{if(!form.isConnected)dispose()});observer.observe(document.getElementById('root')||root,{childList:true});
 dispose=()=>{zoom.remove();shop.dispose();observer.disconnect();resetWheel();cancelAnimationFrame(frame);clearTimeout(revert)};
 const col=k=>hex(look[k]===AUTO?look[4]:look[k]);
 function remember(candidate){
  if(same(candidate,look))return;
  undo.push(look);if(undo.length>80)undo.shift();redo.length=0;look=candidate;
 }
 const canPaint=()=>!!tints[key]&&(!optional.has(key)||!!look[key])&&(key!==23||!!look[23]||look[8]===5);
 function quickValues(){
  if(key===1||key===69)return range(0,8);
  if(key===56||key===57)return range(0,PiqueLooks.max[key]+1);
  const primary=[3,13,58,64].includes(key);
  const items=primary?basics[key].slice():[0,...(basics[key]||[])];
  if(!primary){
   for(let i=1;i<=PiqueLooks.max[key];i++){
    if(shop.owned(key+'-'+i)&&!items.includes(i)&&items.length<8)items.push(i);
   }
  }
  if(!items.includes(look[key]))items[items.length-1]=look[key];
  return items
 }
 const galleryValues=()=>guided?quickValues():key===-1?shop.list(shopFilter):key===13?racks[section]:key===11?headwear:key===12?earrings:key===33?partners:key===69?range(0,8):key===3?filters[filter]:key===0?views:labels[key].map((_,i)=>i);
 const selected=()=>key===-1?null:key===69?PiqueLooks.gestureIndex(look):key?look[key]:presets.findIndex(p=>same(p,look));
 const locate=()=>{if(guided||key===0){page=0;return}page=Math.max(0,Math.floor(galleryValues().indexOf(selected())/8))};
 function update(trial=look,mood='idle'){
  clearTimeout(revert);preview.innerHTML=avatarHTML(trial,mood,full);
  preview.setAttribute('aria-label',preview.title=full?'Ampliar cuerpo entero':'Ver reacción al acertar');
  const view=get('.pqg-view');
  view.setAttribute('aria-label',view.title=full?'Ver retrato':'Ver cuerpo entero');
  view.innerHTML='<svg class="pqd-icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(full?'<circle cx="12" cy="8" r="4"/><path d="M4 21q0-7 8-7t8 7"/>':'<circle cx="12" cy="4" r="2"/><path d="M6 14l2-6h8l2 6M10 10v5L9 22M14 10v5l1 7M10 15h4"/>')+'</svg>';
  get('.pqd-undo').disabled=!undo.length;get('.pqd-redo').disabled=!redo.length;
  get('.pqd-reset').disabled=same(original,look);
 }
 function visit(i,part){
  guided=true;stage=i;tab=steps[i].tab;key=part??steps[i].key;
  pose(tab===5);filter='Todos';section='Toda la ropa';page=tint=0;render()
 }
 function guide(){
  form.classList.toggle('pqg-guided',guided);
  get('.pqg-nav').hidden=!guided;
  get('.pqd-tabs').hidden=guided;
  get('.pqg-actions').hidden=!guided||!!tint;
  const toggle=get('.pqg-toggle');
  toggle.textContent=guided?'Más opciones':'Paso a paso';
  toggle.setAttribute('aria-label',guided?'Más opciones de personalización':'Volver a la guía paso a paso');
  if(!guided)return;
  all('[data-guide]').forEach((el,i)=>{
   el.classList.toggle('passed',i<stage);
   el.setAttribute('aria-current',i===stage?'step':'false');
   el.querySelector('i').innerHTML=i<stage?icon('tick'):String(i+1)
  });
  get('.pqg-back').disabled=stage===0;
  get('.pqg-actions span').textContent='Paso '+(stage+1)+' de '+steps.length;
  get('.pqg-next').innerHTML=stage<steps.length-1?'Siguiente '+icon('next'):(demo?'Probar otro':me.personal?'Guardar':'Jugar')+' '+icon(demo?'undo':'tick');
 }
 function controls(){
  guide();
  all('[data-pqd-tab]').forEach((el,i)=>el.setAttribute('aria-pressed',String(tab===i)));
  sub.className='pqd-sub';
  const open=get('.pqs-open');
  open.innerHTML=shop.coin+'<span>Tienda</span><b>'+shop.total()+'</b>';
  open.setAttribute('aria-label','Tienda · '+shop.total()+(demo?' de prueba':''));
  open.setAttribute('aria-pressed',String(key===-1));
  racks.Disponibles=rack['Toda la ropa'].filter(i=>!locked(13,i));
  if(key===-1){
   sub.classList.add('pqd-shop');
   sub.innerHTML='<select class="pqs-filter" aria-label="Filtrar tienda">'+['Novedades','Pokémon','Todo','A mi alcance','Peinados','Accesorios de cabeza','Accesorios de cara','Hombro','Ropa','Pantalones','Faldas','Vestidos y petos','Calzado','Medias','Uniformes','Disfraces','Marcas','Fondos','Mis artículos'].map(x=>'<option'+(x===shopFilter?' selected':'')+'>'+x+'</option>').join('')+'</select><button type="button" class="pqd-badges pqs-info-btn">'+shop.coin+(demo?'Saldo de prueba':'Mis puntos')+'</button>';
   get('.pqs-filter').onchange=e=>{shopFilter=e.target.value;page=0;options()};
   return
  }
  if(key===17&&!tint){sub.innerHTML='<strong>Fondo</strong>';return}
  if(tint){
   sub.classList.add('pqd-paintbar');
   sub.innerHTML=tints[key].map(k=>`<button type="button" data-tint-key="${k}" aria-pressed="${tint===k}"><i style="background:${col(k)}"></i>${tintNames[k]}</button>`).join('')
     +'<button type="button" class="pqd-done">'+icon('tick')+'Listo</button>';
   return;
  }
  if(guided){
   if(stage===5){
    const choices=[[11,'Cabeza'],[10,'Cara'],[12,'Pendientes']];
    if(shop.owned('33-16')||shop.owned('33-17'))choices.push([33,'Hombro']);
    sub.classList.add('pqd-chips');sub.style.setProperty('--n',choices.length);
    sub.innerHTML=choices.map(([k,t])=>'<button type="button" data-key="'+k+'" aria-pressed="'+(key===k)+'">'+t+'</button>').join('');
   }else if(stage===3||stage===4){
    const choices=stage===3?shape:clothes;
    sub.classList.add('pqd-chips','pqg-ward');sub.style.setProperty('--n',choices.length);
    sub.innerHTML=choices.map(([k,t])=>'<button type="button" data-key="'+k+'" aria-pressed="'+(key===k)+'">'+(k===61?'<span>Vestidos y petos</span>':t)+'</button>').join('');
   }else{
    sub.classList.add('pqg-heading');
    sub.innerHTML='<strong>'+steps[stage].title+'</strong>'+(key===69?'':'<button type="button" class="pqg-paint"><span><i></i>'+(key===1?'Color de piel':'Color')+'</span></button>');
   }
   return
  }
  const keys=group[tab];
  if(tab===5){
   sub.classList.add('pqd-shop','pqg-catalogue');
   sub.innerHTML='<select class="pqg-group" aria-label="Grupo de prendas">'+[...clothes,...shape].map(([k,t])=>'<option value="'+k+'"'+(key===k?' selected':'')+'>'+(k===58?'Pantalones y faldas':k===13?'Parte de arriba':t)+'</option>').join('')+'</select>'+(key===13?'<select class="pqd-rack" aria-label="Filtrar ropa">'+Object.keys(racks).map(x=>'<option'+(x===section?' selected':'')+'>'+x+'</option>').join('')+'</select>':'')+'<button type="button" class="pqd-badges pqs-go">'+shop.coin+'Tienda</button>';
   get('.pqg-group').onchange=e=>{key=Number(e.target.value);pose(true);locate();render()};
   if(key===13)get('.pqd-rack').onchange=e=>{section=e.target.value;page=0;options()};
   return
  }
  if(tab===6){
   sub.classList.add('pqd-accessories');
   const acc=(title,opts)=>'<div class="pqd-family"><small>'+title+'</small><div>'+opts.map(k=>'<button type="button" aria-label="'+names[k]+'" data-key="'+k+'" aria-pressed="'+(key===k)+'">'+(k===11?'Tocados':k===47?'Mascarillas':names[k])+'</button>').join('')+'</div></div>';
   sub.innerHTML=acc('Accesorios de cabeza',[11,19])+acc('Accesorios de cara',[10,47,12,49,51])+acc('Compañero',[33]);
   return
  }
  sub.style.setProperty('--n',keys.length>5?Math.ceil(keys.length/2):keys.length);
  sub.classList.add('pqd-chips');
  sub.innerHTML=keys.map(k=>`<button type="button" aria-label="${names[k]}" title="${names[k]}" data-key="${k}" aria-pressed="${key===k}">${short[k]||names[k]}</button>`).join('');
 }
 function status(){
  if(guided&&!tint){get('.pqd-footer').hidden=true;return}
  const values=galleryValues(),count=tint?1:Math.ceil(values.length/8);
  get('.pqd-footer').hidden=tint?!(tint in automatic):![3,13,51,-1].includes(key)&&count===1;
  get('.pqd-footer').classList.toggle('pqd-pages',count>1);
  prev.hidden=next.hidden=count<=1;
  get('.pqd-count').textContent=count>1?(page+1)+' / '+count:'';
  caption.innerHTML='';
  if(tint){
   if(tint in automatic)caption.innerHTML='<button type="button" class="pqd-auto" aria-pressed="'+(look[tint]===AUTO)+'">'+automatic[tint]+'</button>';
  }else if(key===-1){
   caption.textContent=values.length===0?'':(demo?'De prueba · ':'Saldo · ')+shop.total();
  }else if(key===3){
   caption.innerHTML='<select aria-label="Filtrar peinados">'+Object.keys(filters).map(t=>'<option'+(filter===t?' selected':'')+'>'+t+'</option>').join('')+'</select><span>'+values.length+' peinados</span>';
   caption.querySelector('select').onchange=e=>{filter=e.target.value;page=0;options()};
  }else if(key===13){
   const wear=look[13],hat=paired[wear];
   if(!look[61]&&hat&&values.includes(wear)){
    caption.innerHTML='<button type="button" class="pqd-match">'+(look[11]===hat?'Quitar complemento':locked(11,hat)?'Añadir · '+shop.price(11,hat)+' pts':'Completar conjunto')+'</button>';
   }else caption.textContent=values.length+' prendas';
  }
  else if(key===51&&look[51])caption.innerHTML='<button type="button" class="pqd-flip">Cambiar de lado</button>';
  else if(count>1)caption.innerHTML=range(0,count).map(n=>'<i aria-hidden="true" class="pqd-step'+(n===page?' current':'')+'"></i>').join('');
 }
 function options(){
  resetWheel();status();gallery.replaceChildren();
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
  const picked=selected(),allValues=galleryValues(),values=guided?allValues:allValues.slice(8*page,8*page+8);
  if(!values.length){
   gallery.className='pqd-zone pqs-empty';
   gallery.innerHTML='<p>'+(shopFilter==='Mis artículos'?'Las piezas que compres aparecerán aquí.':'Todavía no hay artículos disponibles con tu saldo.')+'</p><button type="button" class="pqd-badges pqs-reset-list">Ver toda la tienda</button>';
   return
  }
  gallery.style.setProperty('--items',values.length);
  gallery.className='pqd-zone pqd-gallery'+(values.length<=4?' pqd-few':'')+(focus[key]?' pqd-closeup':'')+(values.length===5||values.length===6?' pqd-six':'')+(guided&&values.length===10?' pqg-ten':'');
  gallery.innerHTML=values.map(value=>{
   const market=key===-1;
   const [k,i]=market?value.split('-').map(Number):[key,value];
   let trial=k?look.slice():safe(presets[i]);
   if(k)change(trial,k,i);
   if([3,30,35,39,40,54].includes(k)){trial[11]=0;trial[19]=0}
   if([13,22,12].includes(k)){trial[3]=11;trial[11]=trial[30]=0;trial[39]=trial[40]=2}
   if([1,8,9,18,21,23,32,42,43,49,51,69].includes(k))trial[47]=0;
   if([49,51,69].includes(k)){trial[10]=0;trial[11]=0}
   if(k===49&&[4,9,10].includes(i)){trial[3]=11;trial[30]=0}
   if(k===51)trial[9]=0;
   if(guided&&k===1){trial[11]=trial[10]=trial[19]=trial[33]=0}
   if(guided&&k===56)trial[33]=0;
   if(k===19)trial[11]=0;
   if([5,7,34,38,41,46].includes(k))trial[10]=0;
   const cost=shop.price(k,i),lockedNow=locked(k,i);
   const active=!lockedNow&&(!(k===13||k===58)||!look[61])&&(market?look[k]===i:i===picked);
   const desc=k===33?(i===0?'Sin compañero':i===16?'Pikachu':'Eevee'):k===11&&i===46?'Gorra de Pikachu':k===12&&i===18?'Pendientes de Poké Ball':names[k];
   const item=desc+', opción '+(allValues.indexOf(value)+1)+' de '+allValues.length+(cost?(lockedNow?', vista previa gratuita, precio '+cost+' puntos':', en propiedad'):'');
   const badge=lockedNow?'<i class="pqd-level">'+shop.coin+cost+'</i>':active?'<i>'+icon('tick')+'</i>':cost?'<i class="pqs-owned">'+icon('star')+'</i>':'';
   if(k!==33&&[12,13,22,47,49,51].includes(k))trial[33]=0;
   if(k===64){trial[61]=0;trial[58]=2}
   if(k===67){trial[61]=0;trial[58]=2;trial[64]=0}
   const manikin=lowerKeys.includes(k);
   if(manikin&&k!==56&&k!==57){trial[56]=0;trial[57]=2;trial[33]=0}
   let portrait=k===33?piquePartner.tile(i):avatarHTML(trial,'still',manikin);
   if(manikin){
    const frameBox=({58:'-42 288 284 416',61:'-55 130 310 588',64:i===5?'0 561 200 182':'-6 611 212 130',67:'-27 374 254 341'})[k];
    if(frameBox)portrait=portrait.replace('viewBox="-88 -102 376 850"','viewBox="'+frameBox+'"')
   }
   const view=k===10&&i===10?'37 53 126 80':focus[k];
   if(view)portrait=portrait.replace('viewBox="0 0 200 200"','viewBox="'+view+'"');
   const tintButton=active&&canPaint()?`<button type="button" class="pqd-tint" aria-label="Cambiar color · ${names[k]}" style="--pigment:${col(tints[k][0])}"><span></span></button>`:'';
   return `<div class="pqd-tile"><button type="button" data-pqd-option="${value}" class="pqd-item" aria-label="${item}" data-locked="${lockedNow}" aria-pressed="${active}"><span class="pqd-face">${portrait}</span>${badge}</button>${tintButton}</div>`
  }).join('')
 }
 function applyPurchase(k,i,sample,bought=false){
  if(!form.isConnected)return;
  remember(sample);pose(k===13||lowerKeys.includes(k));
  if(key===-1){
   tab={3:1,10:6,11:6,12:6,13:5,17:7,19:6,33:6,47:6,49:6,51:6,58:5,61:5,64:5,67:5}[k];key=k;tint=0;
   section=k===13&&i>=56?'Novedades':k===13&&i>=52?'Disfraces':k===13&&i>=44?'Especiales':k===13&&i>=32?'Marcas':'Toda la ropa';filter=k===3&&i>=108?'Novedades':k===3&&i>=100?'Especiales':k===3&&i>=34&&i<50?'Fantasía':'Todos';locate()
  }
  render();
  if(bought){
   const note=document.createElement('span');note.className='pqs-note';note.setAttribute('role','status');
   note.textContent=(demo?'Prueba realizada':'¡Ya es tuyo!')+' · '+shop.total();get('.pqd-left').append(note);
   setTimeout(()=>note.remove(),2100)
  }
 }
 function render(){cancelAnimationFrame(frame);update();controls();options()}
 function closeTint(focus){
  tint=0;render();
  if(focus)get('.pqd-tint')?.focus({preventScroll:true});
 }
 form.addEventListener('keydown',e=>{
  if(tint&&e.key==='Escape'&&!saving){e.preventDefault();e.stopPropagation();closeTint(true)}
 });
 function turn(dir){if(guided)return;const n=Math.ceil(galleryValues().length/8);if(n>1){page=(page+dir+n)%n;options()}}
 function step(stack,other){
  if(!stack.length)return;
  other.push(look);look=stack.pop();
  if(!canPaint())tint=0;
  if(key===13&&!racks[section].includes(look[13]))section='Toda la ropa';
  if(key===3&&!filters[filter].includes(look[3]))filter='Todos';
  locate();render()
 }
 function random(){
  const pick=a=>a[Math.floor(Math.random()*a.length)],v=safe(pick(presets));
  v[3]=pick(guided?basics[3]:filters.Todos.filter(i=>!locked(3,i)));v[30]=0;v[14]=rgb(pick(colors[14]));v[16]=rgb(pick(colors[16]));PiqueLooks.express(v,pick([0,1,2,3,4,6,7]));
  change(v,13,pick(guided?basics[13]:rack['Toda la ropa'].filter(i=>!locked(13,i))));
  if(!guided&&Math.random()<.32){const sticker=pick(range(1,10));if(!locked(51,sticker))change(v,51,sticker)}
  if(!guided&&Math.random()<.25)change(v,54,pick(range(1,7)));
  remember(v);tint=0;filter='Todos';section='Toda la ropa';locate();render()
 }
 form.addEventListener('click',e=>{
  const btn=e.target.closest('button');
  if(!btn||saving||btn.type==='submit'||btn.closest('.pqw-wheel'))return;

  clearError();
  if(btn.matches('.pqg-view')){pose(!full);update();return}
  if(btn.hasAttribute('data-guide')){visit(Number(btn.dataset.guide));return}
  if(btn.matches('.pqg-back')){if(stage)visit(stage-1);return}
  if(btn.matches('.pqg-next')){
   if(stage<steps.length-1)visit(stage+1);
   else if(demo)visit(0);
   else form.requestSubmit(go);
   return
  }
  if(btn.matches('.pqg-toggle')){
   if(guided){guided=false;tint=0;locate();render()}
   else visit(tab===5&&[56,57].includes(key)?3:stageOf(tab),tab===5?key:tab===6&&[11,10,12,33].includes(key)&&(key!==33||look[33])?key:undefined);
   return
  }
  if(btn.matches('.pqs-open,.pqs-go,.pqs-reset-list')){
   guided=false;
   if(btn.matches('.pqs-reset-list'))shopFilter='Todo';
   if(btn.matches('.pqs-go'))shopFilter=({58:'Pantalones',61:'Vestidos y petos',64:'Calzado',67:'Medias'})[key]||'Ropa';
   tab=8;key=-1;tint=0;page=0;render();
  }else if(btn.matches('.pqs-info-btn'))shop.info();
  else if(btn.hasAttribute('data-pqd-tab')){
   section='Toda la ropa';tint=0;tab=Number(btn.dataset.pqdTab);key=group[tab][0];pose(tab===5);filter='Todos';locate();render()
  }else if(btn.matches('.pqd-tint,.pqg-paint')||btn.hasAttribute('data-tint-key')){
   if(!canPaint())return;
   tint=Number(btn.dataset.tintKey)||tints[key][0];
   render();
   if(!e.detail)get('.pqw-wheel-disc')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-done')){
   closeTint(!e.detail);
  }else if(btn.hasAttribute('data-key')){
   const request=Number(btn.dataset.key);key=request;if(tab===5)pose(true);locate();render();
   if(!e.detail)get('[data-key="'+request+'"]').focus({preventScroll:true})
  }else if(btn.hasAttribute('data-pqd-option')){
   if(key===-1){shop.preview(btn.dataset.pqdOption,look);return}
   const i=Number(btn.dataset.pqdOption);
   if(locked(key,i)){shop.preview(key+'-'+i,look);return}
   const trial=key?look.slice():safe(presets[i]);
   if(key===3&&trial[3]!==i)trial[30]=0;
   if(key)change(trial,key,i);
   
   remember(trial);render();
   if(!e.detail)get('[data-pqd-option="'+i+'"]')?.focus({preventScroll:true});
  }else if(btn.matches('.pqd-flip')){
   const v=look.slice();v[53]=1-v[53];remember(v);render()
  }else if(btn.matches('.pqd-match')){
   const v=look.slice(),hat=paired[v[13]];
   if(locked(11,hat)){shop.preview('11-'+hat,look);return}
   change(v,11,v[11]===hat?0:hat);
   if(v[11]&&hat===37)v[20]=v[14];
   remember(v);render()
  }else if(btn===prev)turn(-1);
  else if(btn===next)turn(1);
  else if(btn===preview){if(full){enlarge();return}update(look,'hit');revert=setTimeout(()=>update(),1200)}
  else if(btn.matches('.pqd-undo'))step(undo,redo);
  else if(btn.matches('.pqd-redo'))step(redo,undo);
  else if(btn.matches('.pqd-roll'))random();
  else if(btn.matches('.pqd-auto')){let v=look.slice();v[tint]=AUTO;remember(v);render()}
  else if(btn.matches('.pqd-reset')){remember(original.slice());tint=0;filter='Todos';section='Toda la ropa';locate();render()}
 });
 let swipe;
 gallery.addEventListener('touchstart',e=>{swipe=!wheel&&e.touches.length===1?e.touches[0]:null},{passive:true});
 gallery.addEventListener('touchend',e=>{if(!swipe||saving||wheel)return;let dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(dy))turn(dx>0?-1:1);swipe=null},{passive:true});
 nick?.addEventListener('input',clearError);
    form.onsubmit=async ev=>{
      ev.preventDefault();if(saving)return;clearError();
      if(demo){await save();return}const nickname=me.personal?'':nick.value.normalize('NFC').trim().replace(/ +/g,' ');
      if(!me.personal&&!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9 ._-]{1,15}$/.test(nickname)){
        fail('Elige un apodo de 2 a 16 caracteres que empiece por una letra.',true);return;
      }
      get('.pqw-wheel input')?.blur();get('.pqd-edit').inert=true;saving=true;if(nick){nick.blur();nick.readOnly=true}go.disabled=true;const originalLabel=go.innerHTML;go.textContent='Guardando…';
      try{await save({nick:nickname,look:look.slice()})}
      catch(err){fail(err?.message||'No se ha podido guardar. Inténtalo otra vez.')}
      finally{get('.pqd-edit').inert=false;saving=false;if(nick)nick.readOnly=false;go.disabled=false;go.innerHTML=originalLabel}
    };
    if(me.test==='cuerpo'){visit(3);return}
    if(guided){visit(0);return}
    if(me.shop){tab=8;key=-1}
    else if(demo&&me.test==='pokemon'){tab=6;key=33}
    else if(demo&&me.test==='gestos'){tab=0;key=69}
    else if(demo&&me.test==='rastas'){tab=1;key=3;filter='Rastas'}
    else if(demo&&['bandanas','gorros','gafas','mascarillas','stickers','piercings','pendientes'].includes(me.test)){
     tab=6;key=({gafas:10,mascarillas:47,stickers:51,piercings:49,pendientes:12})[me.test]||11
    }
    else if(demo&&me.rack&&Object.hasOwn(rack,me.rack)){tab=5;key=13;pose(true);section=me.rack}
    locate();render();
  };
})();

