/* Pique · La cuenta real utiliza siempre el catálogo, el inventario y los precios del servidor. */
;(()=>{
'use strict';
const samplePrices={"11-11":300,"13-11":600,"17-7":250,"13-32":400,"13-33":650,"13-34":550,"13-35":750,"13-36":400,"13-37":600,"13-38":800,"13-39":400,"13-40":700,"13-41":600,"13-42":450,"13-43":650,"3-100":350,"3-101":450,"3-102":300,"3-103":400,"3-104":500,"3-105":500,"3-106":450,"3-107":550,"11-20":300,"11-21":250,"11-22":350,"11-23":400,"11-24":300,"11-25":450,"11-26":350,"11-27":500,"13-44":500,"13-45":650,"13-46":550,"13-47":750,"13-48":600,"13-49":700,"13-50":650,"13-51":800,"3-34":250,"3-35":300,"3-36":350,"3-37":400,"3-38":250,"3-39":300,"3-40":350,"3-41":400,"3-42":300,"3-43":350,"3-44":400,"3-45":350,"3-46":450,"3-47":400,"3-48":450,"3-49":500,"11-28":250,"11-29":300,"11-30":350,"11-31":400,"11-32":400,"11-33":500,"13-52":500,"13-53":550,"13-54":600,"13-55":650,"10-10":300,"10-11":250,"10-12":350,"3-118":300,"13-79":450,"11-39":200,"10-20":200,"3-116":250,"13-75":300,"11-42":250,"13-71":200,"3-130":300,"13-64":300,"3-120":350,"13-73":300,"3-121":350,"10-22":250,"13-77":350};
const pretty=n=>Number(n).toLocaleString('es-ES',{useGrouping:'always'});
const parts={3:'Peinado',10:'Gafas',11:'Accesorio',13:'Prenda',17:'Fondo'};
const coin='<span class="pqs-coin" aria-hidden="true">P</span>';
const id=(slot,i)=>slot+'-'+i;
const recent=["3-118", "13-79", "11-39", "10-20", "3-116", "13-75", "11-42", "13-71", "3-130", "13-64", "3-120", "13-73", "3-121", "10-22", "13-77"];
const featured=recent.concat([3,11,13].flatMap((slot,col)=>Array.from({length:8},(_,i)=>({sku:id(slot,[100,20,44][col]+i),order:i*3+col}))).sort((a,b)=>a.order-b.order).map(x=>x.sku).filter(s=>!recent.includes(s)));
function model(look,k,i){
 const trial=look.slice();
 if(k===3)trial[30]=0;
 piqueCloset.change(trial,k,i);return trial;
}
window.piqueShop=function(demo,initial,exchange,apply,refresh){
 let wallet=demo?{balance:2500,earned:2500,spent:0,prices:samplePrices,owned:{}}:initial;
 const price=(k,i)=>wallet.prices[id(k,i)]||0;
 const owned=sku=>Object.hasOwn(wallet.owned,sku);
 const locked=(k,i)=>!!price(k,i)&&!owned(id(k,i));
 const list=filter=>{
  const all=Object.keys(wallet.prices).filter(s=>{const [k,i]=s.split('-').map(Number);return parts[k]&&i<=PiqueLooks.max[k]});
  const options=all.sort((a,b)=>wallet.prices[a]-wallet.prices[b]||a.localeCompare(b));
  if(filter==='Novedades')return featured.filter(s=>all.includes(s));
  if(filter==='Mis artículos')return options.filter(owned);
  if(filter==='A mi alcance')return options.filter(s=>!owned(s)&&wallet.prices[s]<=wallet.balance);
  if(filter==='Marcas')return options.filter(s=>piqueCloset.brand.includes(Number(s.split('-')[1]))&&s.startsWith('13-'));
  if(filter==='Disfraces')return options.filter(s=>s.startsWith('13-')&&piqueCloset.rack.Disfraces.includes(Number(s.split('-')[1])));
  if(filter==='Accesorios de cabeza')return options.filter(s=>s.startsWith('11-'));
  if(filter==='Accesorios de cara')return options.filter(s=>s.startsWith('10-'));
  const k=({Peinados:3,Ropa:13,Fondos:17})[filter];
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
  const matching=k===13&&piqueCloset.paired[i];
  if(matching&&!locked(11,matching))piqueCloset.change(displayLook,11,matching);
  display('<div class="pqs-offer"><div class="pqs-look">'+avatarHTML(displayLook,'still')+'</div><div class="pqs-copy"><small>'+(demo?'PRUEBA · PUNTOS FICTICIOS':'TIENDA · PIQUE')+'</small><h2 id="pqs-title">'+(rest<0?'Vista previa':'¿Te lo quedas?')+'</h2>'+
   '<dl><div><dt>Saldo actual</dt><dd>'+total()+'</dd></div><div><dt>'+parts[k]+'</dt><dd>−'+pts(cost)+'</dd></div><div><dt>'+(rest<0?'Te faltan':'Te quedarían')+'</dt><dd>'+pts(Math.abs(rest))+'</dd></div></dl>'+
   '<p role="status">'+(matching&&!locked(11,matching)?'El complemento a juego ya está disponible. ':'')+(demo?'Esta prueba no gasta puntos reales.':rest<0?'Puedes conseguir más puntos jugando a Pique.':'La compra es permanente y no afecta a tu clasificación.')+'</p>'+
   '<div class="pqs-actions"><button type="button" class="pqs-cancel" autofocus>'+(rest<0?'Volver':'Cancelar')+'</button>'+
   (rest<0?'':'<button type="button" class="pqs-confirm">'+(demo?'Simular compra':'Comprar')+' · '+pretty(cost)+'</button>')+'</div></div></div>');
  const confirm=panel.querySelector('.pqs-confirm');
  if(!confirm)return;
  confirm.onclick=async()=>{
   if(busy)return;
   busy=true;confirm.disabled=true;const back=panel.querySelector('.pqs-cancel');back.disabled=true;
   confirm.textContent='Confirmando…';
   try{
    const next=demo?{...wallet,balance:rest,spent:wallet.spent+cost,owned:{...wallet.owned,[sku]:cost}}:await exchange(sku,cost);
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
