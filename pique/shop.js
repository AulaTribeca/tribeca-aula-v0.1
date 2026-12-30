/* Pique · La cuenta real utiliza siempre el catálogo, el inventario y los precios del servidor. */
;(()=>{
'use strict';
const samplePrices={"11-11":300,"13-11":600,"17-7":250,"13-32":400,"13-33":650,"13-34":550,"13-35":750,"13-36":400,"13-37":600,"13-38":800,"13-39":400,"13-40":700,"13-41":600,"13-42":450,"13-43":650,"3-100":350,"3-101":450,"3-102":300,"3-103":400,"3-104":500,"3-105":500,"3-106":450,"3-107":550,"11-20":300,"11-21":250,"11-22":350,"11-23":400,"11-24":300,"11-25":450,"11-26":350,"11-27":500,"13-44":500,"13-45":650,"13-46":550,"13-47":750,"13-48":600,"13-49":700,"13-50":650,"13-51":800,"3-34":250,"3-35":300,"3-36":350,"3-37":400,"3-38":250,"3-39":300,"3-40":350,"3-41":400,"3-42":300,"3-43":350,"3-44":400,"3-45":350,"3-46":450,"3-47":400,"3-48":450,"3-49":500,"11-28":250,"11-29":300,"11-30":350,"11-31":400,"11-32":400,"11-33":500,"13-52":500,"13-53":550,"13-54":600,"13-55":650,"10-10":300,"10-11":250,"10-12":350,"3-118":300,"13-79":450,"11-39":200,"10-20":200,"3-116":250,"13-75":300,"11-42":250,"13-71":200,"3-130":300,"13-64":300,"3-120":350,"13-73":300,"3-121":350,"10-22":250,"13-77":350,"33-16":600,"33-17":600,"11-46":400,"12-18":200,"3-3":150,"3-8":150,"3-9":150,"3-11":150,"3-12":150,"3-13":150,"3-14":150,"3-15":150,"3-16":150,"3-17":150,"3-18":150,"3-19":150,"3-20":150,"3-21":150,"3-22":150,"3-23":150,"3-24":150,"3-25":150,"3-26":150,"3-27":150,"3-28":150,"3-29":150,"3-30":150,"3-31":150,"3-32":150,"3-33":150,"3-51":150,"3-52":150,"3-53":150,"3-54":150,"3-55":150,"3-56":150,"3-57":150,"3-58":150,"3-59":150,"3-60":150,"3-61":150,"3-62":150,"3-63":150,"3-64":150,"3-65":150,"3-66":150,"3-67":150,"3-68":150,"3-69":150,"3-70":150,"3-71":150,"3-72":150,"3-73":150,"3-74":150,"3-75":150,"3-76":150,"3-77":150,"3-78":150,"3-79":150,"3-80":150,"3-81":150,"3-82":150,"3-83":150,"3-84":150,"3-85":150,"3-86":150,"3-87":150,"3-88":150,"3-89":150,"3-90":150,"3-92":150,"3-93":150,"3-94":150,"3-95":150,"3-96":150,"3-97":150,"3-98":150,"3-99":150,"3-108":200,"3-109":200,"3-110":200,"3-111":200,"3-112":200,"3-113":200,"3-114":200,"3-115":200,"3-117":200,"3-119":200,"3-122":200,"3-123":200,"3-124":200,"3-125":200,"3-126":200,"3-127":200,"3-128":200,"3-129":200,"3-131":200,"3-132":200,"3-133":200,"3-134":200,"3-135":200,"13-3":150,"13-5":150,"13-6":150,"13-7":150,"13-9":150,"13-12":150,"13-13":150,"13-14":150,"13-15":150,"13-16":150,"13-17":150,"13-18":150,"13-19":150,"13-20":150,"13-21":150,"13-22":150,"13-23":150,"13-24":250,"13-25":250,"13-26":250,"13-27":250,"13-28":250,"13-29":150,"13-30":150,"13-31":150,"13-56":200,"13-57":200,"13-58":200,"13-60":200,"13-61":200,"13-62":200,"13-63":200,"13-65":200,"13-66":200,"13-67":200,"13-70":200,"13-74":200,"13-76":200,"13-78":200,"11-1":125,"11-3":125,"11-4":125,"11-5":125,"11-6":125,"11-7":125,"11-8":125,"11-9":125,"11-10":125,"11-12":125,"11-14":125,"11-15":125,"11-16":125,"11-17":125,"11-18":125,"11-19":125,"11-34":125,"11-35":125,"11-36":125,"11-37":125,"11-38":125,"11-40":125,"11-41":125,"11-43":125,"11-44":125,"11-45":125,"12-3":75,"12-4":75,"12-5":75,"12-6":75,"12-7":75,"12-8":75,"12-9":75,"12-10":75,"12-11":75,"12-12":75,"12-13":75,"12-14":75,"12-15":75,"12-16":75,"12-17":75,"10-2":100,"10-3":100,"10-4":100,"10-5":100,"10-6":100,"10-8":100,"10-9":100,"10-13":100,"10-14":100,"10-15":100,"10-16":100,"10-17":100,"10-18":100,"10-19":100,"10-21":100,"19-1":75,"19-2":75,"19-3":75,"19-4":75,"19-5":75,"19-6":75,"19-7":75,"19-8":75,"19-9":75,"47-1":75,"47-2":75,"47-3":75,"47-4":75,"47-5":75,"49-1":75,"49-2":75,"49-3":75,"49-4":75,"49-5":75,"49-6":75,"49-7":75,"49-8":75,"49-9":75,"49-10":75,"51-1":50,"51-2":50,"51-3":50,"51-4":50,"51-5":50,"51-6":50,"51-7":50,"51-8":50,"51-9":50,"51-10":50,"58-8":200,"58-9":200,"58-10":375,"58-11":375,"58-12":375,"58-13":200,"58-14":200,"58-15":200,"58-16":200,"58-19":200,"58-20":200,"58-21":200,"58-22":200,"58-23":200,"61-4":250,"61-7":250,"61-9":250,"61-10":250,"61-11":250,"61-12":250,"61-13":250,"61-14":250,"64-8":150,"64-9":325,"64-10":325,"64-11":325,"64-12":325,"64-13":150,"64-15":150,"64-17":150,"67-3":75,"67-4":75,"67-5":75,"67-6":75,"67-7":75};
const pretty=n=>Number(n).toLocaleString('es-ES',{useGrouping:'always'});
const parts={3:'Peinado',10:'Gafas',11:'Accesorio',12:'Pendientes',33:'Compañero',13:'Prenda',17:'Fondo',19:'Pinzas',47:'Mascarilla',49:'Piercing',51:'Sticker',58:'Parte de abajo',61:'Prenda entera',64:'Calzado',67:'Medias'};
const coin='<span class="pqs-coin" aria-hidden="true">P</span>';
const id=(slot,i)=>slot+'-'+i;
const collection=["33-16", "33-17", "11-46", "12-18"];
const recent=[...collection,'58-11','64-10','61-7','58-9','64-9','58-10','61-11','58-12','64-11',"3-118", "13-79", "11-39", "10-20", "3-116", "13-75", "11-42", "13-71", "3-130", "13-64", "3-120", "13-73", "3-121", "10-22", "13-77"];
const featured=recent.concat([3,11,13].flatMap((slot,col)=>Array.from({length:8},(_,i)=>({sku:id(slot,[100,20,44][col]+i),order:i*3+col}))).sort((a,b)=>a.order-b.order).map(x=>x.sku).filter(s=>!recent.includes(s)));
function model(look,k,i){
 const trial=look.slice();
 if(k===3)trial[30]=0;
 piqueCloset.change(trial,k,i);return trial;
}
window.piqueShop=function(demo,initial,exchange,apply,refresh,showcase=false,wearing=[]){
 let wallet=demo?{balance:2500,earned:2500,spent:0,prices:samplePrices,owned:Object.fromEntries(Object.keys(samplePrices).filter(s=>{const [k,i]=s.split('-').map(Number);return wearing[k]===i||showcase&&collection.includes(s)}).map(s=>[s,samplePrices[s]]))}:initial;
 const price=(k,i)=>wallet.prices[id(k,i)]||0;
 const owned=sku=>Object.hasOwn(wallet.owned,sku);
 const locked=(k,i)=>!!price(k,i)&&!owned(id(k,i));
 const list=filter=>{
  const all=Object.keys(wallet.prices).filter(s=>{const [k,i]=s.split('-').map(Number);return parts[k]&&i<=PiqueLooks.max[k]&&(k!==33||i===16||i===17)});
  const options=all.sort((a,b)=>wallet.prices[a]-wallet.prices[b]||a.localeCompare(b));
  if(filter==='Pokémon')return collection.filter(s=>all.includes(s));
  if(filter==='Hombro')return options.filter(s=>s.startsWith('33-'));
  if(filter==='Novedades')return featured.filter(s=>all.includes(s));
  if(filter==='Mis artículos')return options.filter(owned);
  if(filter==='A mi alcance')return options.filter(s=>!owned(s)&&wallet.prices[s]<=wallet.balance);
  if(filter==='Marcas')return options.filter(s=>piqueCloset.brand.includes(Number(s.split('-')[1]))&&s.startsWith('13-')||/^(58-1[012]|64-(9|1[0123]))$/.test(s));
  if(filter==='Disfraces')return options.filter(s=>s.startsWith('13-')&&piqueCloset.rack.Disfraces.includes(Number(s.split('-')[1])));
  if(filter==='Accesorios de cabeza')return options.filter(s=>/^(11|19)-/.test(s));
  if(filter==='Accesorios de cara')return options.filter(s=>/^(10|12|47|49|51)-/.test(s));
  if(filter==='Uniformes')return options.filter(s=>s.startsWith('13-')&&piqueCloset.rack.Uniformes.includes(+s.split('-')[1]));
  if(filter==='Faldas')return options.filter(s=>/^58-(3|17|18|19|20|21|22)$/.test(s));
  if(filter==='Pantalones')return options.filter(s=>s.startsWith('58-')&&!/^58-(3|17|18|19|20|21|22)$/.test(s));
  const k=({Peinados:3,Ropa:13,'Vestidos y petos':61,Calzado:64,Medias:67,Fondos:17})[filter];
  return k?options.filter(s=>s.startsWith(k+'-')):options;
 };
 const panel=document.createElement('dialog');
 panel.className='pqs-dialog';panel.setAttribute('aria-labelledby','pqs-title');
 document.body.append(panel);
 let busy=false;
 panel.oncancel=e=>{if(busy)e.preventDefault()};
 function close(){if(!busy&&panel.open)panel.close()}
 function display(html){
  panel.innerHTML=html;panel.querySelector('.pqs-cancel').onclick=close;
  if(!panel.open)panel.showModal()
 }
 const pts=n=>pretty(n)+' pts';
 const total=()=>pts(wallet.balance);
 const info=()=>{
  const count=Object.keys(wallet.owned).length;
  display('<div class="pqs-info"><h2 id="pqs-title">'+(demo?'Saldo de prueba':'Mis puntos')+'</h2><strong>'+coin+total()+'</strong>'+
   '<dl><div><dt>'+(demo?'De prueba':'Ganados')+'</dt><dd>'+pts(wallet.earned)+'</dd></div><div><dt>Gastados</dt><dd>'+pts(wallet.spent)+'</dd></div><div><dt>En propiedad</dt><dd>'+count+'</dd></div></dl>'+
   '<p>'+(demo?'Prueba las compras con puntos ficticios. El saldo se reinicia al salir.':'Suman los puntos y bonus de todos los Piques completos. Comprar conserva tu puntuación y tu puesto en la clasificación.')+'</p>'+
   '<button type="button" class="pqs-cancel">Volver</button></div>')
 };
 const preview=(sku,look)=>{
  if(busy||panel.open)return;
  const [k,i]=sku.split('-').map(Number),cost=price(k,i),sample=model(look,k,i);
  if(!cost||owned(sku)){apply(k,i,sample);return}
  const rest=wallet.balance-cost;
  const displayLook=sample.slice();
  if(k===3){displayLook[11]=0;displayLook[19]=0}
  if(k===67&&![2,3,15,16,17,18,19,20,21,22].includes(displayLook[58])&&!displayLook[61])piqueCloset.change(displayLook,58,2);
  const matching=k===13&&piqueCloset.paired[i];
  const gift=k===13&&piqueCloset.included[i];
  const bonus=gift&&locked(11,gift)?{['11-'+gift]:0}:{};
  if(matching&&(gift||!locked(11,matching)))piqueCloset.change(displayLook,11,matching);
  display('<div class="pqs-offer"><div class="pqs-look">'+avatarHTML(displayLook,'still',k===13||k>=58)+'</div><div class="pqs-copy"><small>'+(demo?'PRUEBA · PUNTOS FICTICIOS':'TIENDA · PIQUE')+'</small><h2 id="pqs-title">'+(rest<0?'Vista previa':'¿Te lo quedas?')+'</h2>'+
   '<dl><div><dt>Saldo actual</dt><dd>'+total()+'</dd></div><div><dt>'+parts[k]+'</dt><dd>−'+pts(cost)+'</dd></div><div><dt>'+(rest<0?'Te faltan':'Te quedarían')+'</dt><dd>'+pts(Math.abs(rest))+'</dd></div></dl>'+
   '<p role="status">'+(gift?'Incluye el complemento de cabeza a juego. ':matching&&!locked(11,matching)?'El complemento a juego ya está disponible. ':'')+(demo?'Esta prueba no gasta puntos reales.':rest<0?'Puedes conseguir más puntos jugando a Pique.':'La compra se conserva aunque salgas sin guardar el avatar.')+'</p>'+
   '<div class="pqs-actions"><button type="button" class="pqs-cancel" autofocus>'+(rest<0?'Volver':'Cancelar')+'</button>'+
   (rest<0?'':'<button type="button" class="pqs-confirm">'+(demo?'Simular compra':'Comprar')+' · '+pretty(cost)+'</button>')+'</div></div></div>');
  const confirm=panel.querySelector('.pqs-confirm');
  if(!confirm)return;
  confirm.onclick=async()=>{
   if(busy)return;
   busy=true;confirm.disabled=true;const back=panel.querySelector('.pqs-cancel');back.disabled=true;
   confirm.textContent='Confirmando…';
   try{
    const next=demo?{...wallet,balance:rest,spent:wallet.spent+cost,owned:{...wallet.owned,...bonus,[sku]:cost}}:await exchange(sku,cost);
    if(!next?.owned||!Object.hasOwn(next.owned,sku))throw Error('No se pudo confirmar la compra.');
    wallet=next;
    if(!panel.isConnected||!panel.open)return;
    panel.close();apply(k,i,sample,true);
   }catch(error){
    if(!panel.isConnected||!panel.open)return;
    panel.querySelector('[role=status]').textContent=error.message||'No se pudo confirmar. Comprueba tu saldo.';
    confirm.textContent='Reintentar';
    if(!demo){
     try{
      const latest=await exchange();
      if(latest?.owned){
       wallet=latest;
       if(!panel.isConnected||!panel.open)return;
       if(owned(sku)){panel.close();apply(k,i,sample,true);return}
       refresh();
       if(wallet.balance!==rest+cost||price(k,i)!==cost){
        confirm.hidden=true;back.textContent='Volver';panel.querySelector('[role=status]').textContent='El saldo o el precio ha cambiado. Revisa la tienda.';
       }
      }
     }catch{}
    }
   }finally{busy=false;back.disabled=false;confirm.disabled=false}
  }
 };
 return {locked,price,owned,preview,info,list,total,coin,pretty,parts,dispose:()=>panel.remove()};
}
})();
