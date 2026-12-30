/* Maniquí articulado de Pique. El origen horizontal es 100 y las suelas se apoyan en 730.
   Los 6 primeros patrones mantienen la correspondencia con los avatares guardados. */
;(()=>{
'use strict';
const path=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 line=(d,c,w=1,o=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" opacity="'+o+'"/>',
 group=(t,a)=>'<g transform="'+t+'">'+a+'</g>',
 pair=a=>a+group('translate(200 0) scale(-1 1)',a),
 across=(scale,svg)=>group('translate(100 0) scale('+scale+' 1) translate(-100 0)',svg),
 dark='#25192d',ivory='#fff4e8',
 cap=(v,l,h)=>Math.max(l,Math.min(v,h)),
 rnd=n=>Math.round(n*100)/100;
 // Hombro, tórax, cintura, caderas, rodilla, brazo, entalle, cuello y definición muscular.
const types=[
 [1.00,1.00,56,1.00,1.00,1.00,.24,1,0],
 [ .87, .83,46, .83, .83, .80,.13,.90,0],
 [1.22,1.19,54, .96, .99,1.23,.32,1.23,.9],
 [ .96, .99,48,1.18,1.06, .94,.88,.90,0],
 [1.13,1.18,70,1.23,1.20,1.22,.47,1.11,0],
 [1.22,1.34,87,1.35,1.29,1.30,.06,1.31,0],
 [ .86, .93,41, .96, .89, .78,.99,.83,0],
 [1.12,1.05,62, .92, .91,1.03,0,1.16,.22],
 [1.04,1.19,56,1.30,1.18,1.08,1,.95,0],
 [1.27,1.32,68,1.08,1.14,1.38,.26,1.35,1],
 [ .90, .91,52,1.24,1.04, .91,.59,.91,0],
 [1.02,1.16,77,1.04, .98,1.11,0,1.16,0]
];
const heights=[.835,.89,.95,1.005,1.06];
// Patronaje en los puntos de corte. El tejido se adapta al cuerpo y el bajo conserva
// el ancho del tobillo aunque se ensanchen las caderas. También encajan los estampados.
function pattern(shape,stance){
 const [span,chest,waist,hips,knee,,curve]=shape;
 const belt=waist/57;
 const knots=[[115,1],[165,span],[215,chest],[260,(chest+belt)/2-.09*curve],[283,belt-.05*curve],[304,belt],[330,(belt+hips)/2],[365,hips],[427,hips*.69+knee*.31],[520,knee],[587,.76*knee+.24],[657,1],[760,1]];
 const widths=new Map();
 function width(y){
  if(y<=115||y>=657)return 1;
  if(!widths.has(y)){
   const i=knots.findIndex(point=>point[0]>=y);
   const [y0,a]=knots[i-1],[y1,b]=knots[i];
   widths.set(y,a+(b-a)*(y-y0)/(y1-y0))
  }
  return widths.get(y)
 }
 // El desplazamiento llega progresivamente al tobillo. Cada pie mantiene la
 // anchura y el largo originales, incluso con las posturas más abiertas.
 const X=(x,y)=>rnd(100+(x-100)*width(y)+
  Math.sign(x-100)*stance*cap((y-438)/215,0,1)*cap(Math.abs(x-100)/15,0,1));
 const args={L:2,M:2,Q:4,C:6,T:2,H:1,V:1};
 // Los patrones de Pique emplean curvas y segmentos poligonales. Los grupos de
 // botones y bolsillos conservan sus coordenadas locales.
 function refit(_,d){
  if(!/[1-7]\d\d/.test(d))return _;
  const tokens=d.match(/[a-z]|-?(?:\d*\.)?\d+/ig);
  if(!tokens)return _;
  let s='',x=0,y=0,i=0,command;
  while(i<tokens.length){
   if(/[a-z]/i.test(tokens[i]))command=tokens[i++];
   const op=command?.toUpperCase();
   if(op==='Z'){s+='Z';command=null;continue}
   const n=args[op];
   if(!n||i+n>tokens.length)return _;
   const rel=command!==op;
   if(op==='V'||op==='H'){
    if(op==='V')y=(rel?y:0)+Number(tokens[i++]);
    else x=(rel?x:0)+Number(tokens[i++]);
    s+='L'+X(x,y)+' '+y
   }else{
    s+=op;
    const dx=rel?x:0,dy=rel?y:0;
    for(let k=0;k<n;k+=2){
     x=dx+Number(tokens[i++]);y=dy+Number(tokens[i++]);
     s+=(k?' ':'')+X(x,y)+' '+y
    }
    if(op==='M')command=rel?'l':'L'
   }
  }
  return ' d="'+s+'"'
 }
 return piece=>piece.replace(/ d="([^"]+)"/g,refit)
   .replace(/(translate\(|cx=")(-?[.\d]+)( |" cy=")([.\d]+)/g,(_,p,x,sep,y)=>p+X(+x,+y)+sep+y)
}
function tights(i,c,skin,prefix){
 const leg='M35 360Q30 389 35 420L45 515Q39 552 42 580Q47 621 42 675L41 697H65Q64 634 79 581Q85 558 83 517L98 387L96 365Z';
 let parts=path(leg,skin)+path('M87 395Q86 484 75 521Q83 580 59 673L62 696H67Q63 640 79 581Q86 550 83 517L98 387Z',dark,.14)+
 path('M39 407Q41 449 50 501L52 440ZM48 541L50 603Q58 552 48 541',ivory,.18);
 if(i){
  const y=[0,351,351,467,526,351,351,430][i],id=prefix+'hosiery';
  const lines=i===5?line('M0 0L14 18M14 0L0 18',c,1.55):i===6?'<circle cx="7" cy="8" r="2.9" fill="'+c+'"/>':'';
  parts+='<defs><clipPath id="'+id+'">'+path(leg,'white')+'</clipPath>'+
    (lines?'<pattern id="'+id+'p" patternUnits="userSpaceOnUse" width="14" height="18">'+lines+'</pattern>':'')+'</defs>';
  parts+='<g clip-path="url(#'+id+')">'+path('M25 '+y+'h80V710H25Z',lines?'url(#'+id+'p)':c,[0,.57,.97,.93,.97,1,1,.92][i])+
   (y>400?line('M30 '+(y+5)+'h70',c,10)+line('M30 '+(y+16)+'h70',i===4?ivory:dark,4,.65):'')+
   line('M80 433L72 514Q80 564 62 643',dark,8,.1)+line('M47 534L50 594',ivory,4,.14)+'</g>';
 }
 return parts;
}
// Cada lado usa su propio hombro, codo y muñeca. Se dibujan en dos planos para
// que las manos puedan pasar sobre la ropa sin tapar las costuras de la sisa.
function arm(skin,c,second,size,length,sport,muscle){
 const hand=path('M-9-5L9-5L13 8L22 23C24 28 20 31 16 28L11 21L11 42Q11 47 7 45L6 48Q3 52 0 48Q-4 49-6 44Q-11 45-11 38L-14 19Z',skin)+
   path('M7 6L10 15L17 24L21 28L16 28L11 21L11 42L7 45Q10 26 7 22Z',dark,.22)+
   line('M-6 28L-6 44M0 26V48M6 28L7 45',dark,1.5,.4)+line('M-9 13L-9 22',ivory,2,.25);
 const open=path('M-9-4L9-4L16 9L25 20Q27 26 21 25L14 19L13 47Q11 53 7 48L6 27L4 53Q1 58-2 53L-2 26L-6 47Q-9 52-12 46L-9 24L-16 39Q-20 41-21 36L-16 15Z',skin)+
   path('M11 7L22 22L15 18L13 23L6 20L8 16Z',dark,.13)+line('M-11 14Q-3 10 5 18M-9 19L4 22',dark,1.5,.25);
 
 const deltoid=muscle*(length===2?.22:1);
 const capD='M-14-16C-31 1 -18 33 '+(-17-9*deltoid)+' 55Q-20 69 -15 91Q-10 110 12 104C20 101 13 84 '+(17+7*deltoid)+' 63Q23 40 22 17Q26-9 15-21Q0-31-14-16Z';
 const biceps=path(capD,length===2?c:skin)+path('M10 15Q15 45 4 82L13 100L18 76L22 50Q26 26 10 15Z',dark,.17)+
  line('M-13 12Q-17 42-11 62',ivory,4,.2)+path('M-15 58Q-2 64 7 36Q5 64-12 70Z',dark,.15*deltoid);
 const sleeve=length===2?'M-14-17Q-24-11-22 26L-18 68L-22 84L-15 102Q0 115 18 105L21 90L19 67L25 10Q23-20 11-25Q-5-26-14-17Z':
  'M-14-17Q-22-9 -22 5L-24 47L22 48L27 6Q25-20 11-25Q-4-27-14-17Z';
 const detail=length===2?path('M-19 79L1 64L-9 80L16 86L-9 85ZM17 55L9 73L22 87Z',dark,.15):
   path('M-24 39L22 41V48L-24 47Z',dark,.14)+line('M-22 41L20 43',ivory,1.3,.52);
 const shoulder=biceps+(!length?'':path(sleeve,c)+detail+
  path('M16-12L4 31L21 17L21-5Z',dark,.12)+line('M-13-7L-16 28',ivory,3,.18)+
  (sport?line(length===2?'M-14-9L-13 89':'M-14-9L-13 43',second,5):''));
 const long=length===2;
 const fore=long?'M-17-7Q-8-20 16-10L20 17L16 43L20 54L14 70L15 80L-13 81L-20 69L-17 50Q-24 17-17-7Z':
  'M-15-6Q-2-17 15-6C23 17 10 61 10 91L-10 91C-10 65 -24 22 -15-6Z';
 const forearm=path(fore,long?c:skin)+path('M8-7Q15 14 2 76L10 86Q20 29 15 0Z',dark,.17)+line('M-11 15L-10 53',ivory,3.8,.22)+
  (long?path('M-16 54L9 62L-12 63L4 71L-14 70ZM20 16L4 38L18 31Z',dark,.15)+
   (sport?line('M-13 4L-9 67',second,5):'')+path('M-14 75H14L13 92H-12Z',c)+path('M-14 75H14L13 92H-12Z',dark,.14)+line('M-12 79H13',ivory,1.6,.38):
  line('M-9 7Q0 12 11 7',dark,1.6,.22)+line('M-6 81L6 82',dark,1.4,.15));
 return [group('scale('+size+' 1)',shoulder),group('scale('+size+' 1)',forearm),
  group('scale('+(1+(size-1)*.52)+')','<g data-palm="rest">'+hand+'</g><g data-palm="open">'+group('scale(-1 1)',open)+'</g>')]
}
// Posición de pelvis, inclinación de tronco y cabeza y rotación de cada articulación.
// Los ángulos del brazo, antebrazo y mano se miden desde el eje vertical local.
function positions(body,n){
 const [span,,,hips]=types[body],s=70*span;
 const atSide=Math.asin(cap((84*hips-s)/102,.04,.48))*180/Math.PI;
 const low=cap(atSide*.42-7,-9,6);
 const blouse=types[body][2];
 const toHip=cap(46+(s-blouse-16)*.36,37,50);
 const inwards=-Math.asin(cap((s+95*Math.sin(toHip*Math.PI/180)-blouse-6)/91,.52,.925))*180/Math.PI;
 return [
  [5,-1,-2,atSide+3,low,-7,atSide+6,low-9,-14,0],
  [-12,3,7,toHip,inwards,-22,atSide+9,low-12,-11,0],
  [10,-3,6,40,-177,-175,toHip,inwards,-24,1],
  [0,0,-1,toHip,inwards,-23,toHip,inwards,-23,0],
  [12,-4,-7,atSide+4,low-8,-10,11,-119,-125,0]
 ][n]
}
const radians=Math.PI/180;
function joints(body,values){
 const [pelvis,tilt,head,...arms]=values;
 const lean=pelvis/426;
 const tor='translate('+pelvis+' 0) rotate('+tilt+' 100 304)';
 const neck='rotate('+head+' 100 135)';
 const result={legs:'matrix(1 0 '+(-lean)+' 1 '+730*lean+' 0)',tor,neck};
 for(let side=0;side<2;side++){
  const [a,b,c]=arms.slice(side*3,side*3+3);
  const x=70*types[body][0],anchor=100-x;
  const base=(side?'translate(200 0) scale(-1 1) ':'')+'translate('+anchor+' 182) ';
  // Los codos de una figura corpulenta se proyectan ligeramente hacia el visor.
  // El antebrazo vuelve desde el pecho para saludar y conserva el largo de la mano.
  const bias=(side?-1:1)*pelvis;
  const outer=141+bias-7*values[9]*(1-side);
  const reach=95*Math.sin(a*radians),ey=95*Math.cos(a*radians);
  const ex=Math.min(outer-x,reach);
  const wx=91*Math.sin(b*radians),wy=91*Math.cos(b*radians);
  const fx=wx+cap((reach-ex)*(1-values[9]*(1-side)),0,28);
  const pos='translate('+rnd(-ex-fx)+' '+rnd(ey+wy)+') ';
  const rotate=(w,h,size)=>'rotate('+rnd(Math.atan2(w,h)/radians)+') scale(1 '+rnd(Math.hypot(w,h)/size)+')';
  result['arm'+side]=base+rotate(ex,ey,95);
  result['fore'+side]=base+'translate('+rnd(-ex)+' '+rnd(ey)+') '+rotate(fx,wy,91);
  result['palm'+side]=base+pos+'rotate('+c+')'
 }
 return result
}
// Se gira la muñeca antes de mostrar la palma. Una mano permanece opaca
// durante la transición incluso cuando se ve sobre una manga oscura.
const palmOpacity=(mode,progress)=>mode==='open'?cap((progress-.58)*10,0,1):cap((.78-progress)*10,0,1);
const poses=new WeakMap();
window.piquePose=(svg,n,animate=true)=>{
 const rig=svg?.querySelector('[data-pq-rig]');
 if(!rig||!Number.isInteger(n)||n<0||n>4)return false;
 const body=Number(rig.dataset.pqRig),last=poses.get(rig);
 if(last)cancelAnimationFrame(last.frame);
 const start=last?.values||positions(body,Number(rig.dataset.pose));
 const end=positions(body,n),parts=Array.from(rig.querySelectorAll('[data-j]'));
 const palms=rig.querySelectorAll('[data-j="palm0"] [data-palm]');
 const state={values:start,frame:0};
 poses.set(rig,state);
 rig.dataset.pose=n;
 const motion=animate&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const began=performance.now();
 function step(now){
  const u=motion?cap((now-began)/480,0,1):1;
  const t=u*u*(3-2*u);
  state.values=end.map((x,k)=>rnd(start[k]+(x-start[k])*t));
  const map=joints(body,state.values);
  for(const p of parts)p.setAttribute('transform',map[p.dataset.j]);
  for(const p of palms)p.setAttribute('opacity',palmOpacity(p.dataset.palm,state.values[9]));
  if(u!==1&&rig.isConnected)state.frame=requestAnimationFrame(step);
 }
 step(began);
 return true
}
function topLayer(i,c,a,body,upper,id){
 const [span,chest,waist,,,,curve,neck,muscle]=body;
 const shoulder=rnd(70*span),rib=rnd(62*chest),flare=3+curve*5;
 const left=100-waist;
 // Costuras trazadas desde la sisa a la cadera con curvas independientes.
 const side=(sign)=>{
  const X=w=>rnd(100+sign*w);
  return 'M'+X(19*neck)+' 146Q'+X(shoulder*.81)+' 151 '+X(shoulder)+' 164Q'+X(shoulder+3)+' 189 '+X(rib)+' 211'+
   'C'+X(rib+3*curve)+' 240 '+X(waist-flare)+' 254 '+X(waist-2*curve)+' 281L'+X(waist+3)+' 307'
 };

 const torso=side(1)+'Q100 316 '+(left-3)+' 307L'+rnd(left+2*curve)+' 281C'+rnd(left+flare)+' 254 '+rnd(100-rib-3*curve)+' 240 '+(100-rib)+' 211Q'+(97-shoulder)+' 189 '+(100-shoulder)+' 164Q'+rnd(100-shoulder*.81)+' 151 '+rnd(100-19*neck)+' 146L100 170Z';
 const split=[2,4,6,8,10,24,25,26,27,28,62,63,64,65,66,67,68,72,73,74,75,76,77,78,79].includes(i);
 const hoodie=[1,15,31,33,34,37,41,43].includes(i);
 const cut=id+'top';
 let s=path(torso,c)+'<defs><clipPath id="'+cut+'">'+path(torso,'white')+'</clipPath>'+
  '<linearGradient id="'+cut+'fold">'+
  '<stop offset="0" stop-color="#211229" stop-opacity=".24"/><stop offset=".26" stop-color="#ffefe0" stop-opacity=".1"/>'+
  '<stop offset=".58" stop-color="#ffefe0" stop-opacity="0"/><stop offset="1" stop-color="#25162b" stop-opacity=".25"/></linearGradient>'+
  '<linearGradient id="'+cut+'blend" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="187" y2="209">'+
  '<stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>'+
  '<mask id="'+cut+'bib" maskUnits="userSpaceOnUse" x="-40" y="106" width="280" height="104">'+
  '<rect x="-40" y="106" width="280" height="104" fill="url(#'+cut+'blend)"/></mask></defs>';
 s+='<g clip-path="url(#'+cut+')">'+pair(path('M24 205Q44 218 49 245L56 277L47 262L40 290L27 300Z',dark,.16)+path('M70 221Q80 267 67 294L71 256Z',ivory,.12));
 s+=path(torso,'url(#'+cut+'fold)');
 s+=pair(path('M100 217Q'+(71-curve*10)+' 227 '+(100-rib)+' 212Q53 '+(230+curve*14)+' 100 217Z',dark,.04+.115*curve)+line('M55 203L74 216L99 214',dark,2.1,.19*muscle));
 s+=line(side(-1),ivory,2.5,.23)+line(side(1),dark,3,.18);
 if(i===2||i===59){
  // La manga raglán en dos tonos se prolonga hasta la sisa.
  const seam=i===2?'M61 185Q60 208 33 230':'M53 183Q51 206 33 230';
  s+=pair(path(seam+'L20 185Z',a)+line(seam,dark,1.8,.26))
 }
 if(hoodie)s+=path('M70 251H130L148 285Q100 293 52 285Z',dark,.14)+line('M70 251L52 285M130 251L148 285',ivory,2,.46);
 if(split)s+=line('M100 183V311',dark,4,.56)+line('M102 183V311',a,1.8,.85)+
   pair(line('M56 251L71 270',dark,5,.44)+line('M54 251L70 271',a,2));
 if([2,4,24,25,26,27,28,65,66,67,68,72,73,74,75,76].includes(i))s+=[218,251,284].map(y=>'<circle cx="100" cy="'+y+'" r="3.1" fill="'+a+'"/>').join('');
 s+=line('M-4 286Q100 309 204 286',dark,3.8,.25)+line('M-4 290Q100 313 204 290',ivory,1.4,.4)+'</g>';
 // El canesú usa el mismo patrón, bordado y cuello de la vista de busto.
 return s+'<g mask="url(#'+cut+'bib)">'+across(span,upper)+'</g>'
}
window.piqueFigure=(v,ctx)=>{
 const [build,tall,bottom,bc,ba,dress,dc,da,shoe,sc,sa,stock,tc]=v.slice(56);
 const {prefix,neck,upper,hood,back,face,pet,skin,base,accent,full}=ctx;
 const hex=PiqueLooks.hex;
 const body=types[build]||types[0];
 const [span,,,,,arms,,neckScale,muscle]=body;
 const over=[1,2,3,4,11].includes(dress);
 const length=dress?(over||[8,13,14].includes(dress)?1:dress===9?2:0):
   [69,70,71,7].includes(v[13])?0:[0,4,5,12,13,14,16,17,18,19,20,21,22,23,24,32,35,36,39,42,44,46,48,49,56,57,58,66,68].includes(v[13])?1:2;
 const c=dress?(over?hex(da):hex(dc)):base;
 const shirt=dress?piqueDresses(dress,hex(dc),hex(da)):upper;
 const skinTop=path('M80 140L120 140Q164 151 177 166L155 214H45L23 166Q36 151 80 140Z',over?hex(da):skin);
 const collar=across(neckScale,neck);
 if(!full)return back+(!dress?hood:'')+collar+across(1+(span-1)*.52,dress?skinTop+shirt:shirt)+face+pet;
 const pose=Number.isInteger(ctx.pose)&&ctx.pose>=0&&ctx.pose<5?ctx.pose:0;
 const values=positions(build,pose),map=joints(build,values);
 const moving=(key,piece)=>'<g data-j="'+key+'" transform="'+map[key]+'">'+piece+'</g>';
 const stance=[0,-4,9,-3,6,8,-6,5,0,12,-2,3][build];
 const fit=pattern(body,stance);
 const hasLegs=dress?![2,13].includes(dress):[2,3,15,16,17,18,19,20,21,22].includes(bottom);
 const legs=tights(stock,hex(tc),skin,prefix);
 let lower=fit(hasLegs?legs+group('translate(200 0) scale(-1 1)',legs.replaceAll(prefix+'hosiery',prefix+'sock')):pair(path('M42 640H66V700H42Z',skin)));
 const shoes=piqueFootwear(shoe,hex(sc),hex(sa),[2,3,4,7].includes(stock)&&hasLegs?hex(tc):skin);
 // El zapato derecho refleja al izquierdo respecto al centro de la figura.
 const feet=group('translate('+(-stance)+' 0)',shoes.replace('translate(200 0) scale(-1 1)','translate('+(200+2*stance)+' 0) scale(-1 1)'));
 const pants=dress?'':fit(piqueBottoms(bottom,hex(bc),hex(ba)));
 lower+=hasLegs||[6,7].includes(bottom)?pants+feet:feet+pants;
 const raglan=!dress&&[2,59].includes(v[13]);
 const [shoulder,fore,palm]=arm(skin,raglan?accent:c,raglan?c:accent,arms,length,!dress&&v[13]===2,muscle);
 const shirtSupport=fit(skinTop);
 let top='';
 if(dress){
  const under=over?fit(path('M38 165H162Q168 223 157 299H43Q32 223 38 165Z',hex(da))):'';
  top+=shirtSupport+under+collar;
 }else{
  top+=across(span,hood)+collar+topLayer(v[13],base,accent,body,shirt,prefix)
 }
 const floor='<ellipse cx="100" cy="727" rx="'+(87+stance)+'" ry="9" fill="#292049" opacity=".23"/>';
 const friend=group('translate('+((span-1)*54)+' 0)',pet);
 const upperArm=moving('arm0',shoulder)+moving('arm1',shoulder);
 const hands=[0,1].map(side=>{
  const fingers=palm.replace(/data-palm="(rest|open)"/g,(attr,mode)=>attr+' opacity="'+palmOpacity(mode,side?0:values[9])+'"');
  return moving('palm'+side,fingers)+moving('fore'+side,fore)
 }).join('');
 // Escala uniforme sobre la línea del suelo. La cabeza crece algo menos
 // que el resto del cuerpo y se articula en la base del cráneo.
 const rise=heights[tall];
 const skull=piece=>moving('neck',group('translate(100 135) scale('+(1+.39*(.95-rise))+') translate(-100 -135)',piece));
 const behind=moving('tor',skull(back)+upperArm);
 const front=moving('tor',skull(face)+friend+hands);
 const costume=dress?moving('legs',fit(shirt)):'';
 return '<g data-pq-rig="'+build+'" data-pose="'+pose+'">'+
  group('translate(100 730) scale('+rise+') translate(-100 -730)',
    floor+behind+moving('legs',lower)+moving('tor',top)+costume+front)+'</g>'
};
})();
