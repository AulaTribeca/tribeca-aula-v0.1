/* La cabeza conserva su escala. Las alturas comparten una línea de suelo.
   El pecho, la cintura, la cadera y los brazos tienen proporciones independientes. */
;(()=>{
'use strict';
const path=(d,c,o=1)=>'<path d="'+d+'" fill="'+c+'" opacity="'+o+'"/>',
 line=(d,c,w=1,o=1)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none" opacity="'+o+'"/>',
 group=(t,a)=>'<g transform="'+t+'">'+a+'</g>',
 pair=a=>a+group('translate(200 0) scale(-1 1)',a),
 across=(scale,svg)=>group('translate(100 0) scale('+scale+' 1) translate(-100 0)',svg),
 dark='#25192d',ivory='#fff4e8';
const types=[
 [1,1,55,1],[.86,.85,51,.88],[1.21,.97,44,1.1],
 [1,1.21,62,1.06],[1.19,1.25,77,1.19],[1.38,1.39,88,1.26]
];
const heights=[.80,.90,1,1.08,1.16];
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
function arm(skin,c,second,size,length,sport,span,hips){
 // El ancho de manga se calcula aparte de la distancia entre hombros.
 // Así el puño cae por fuera de la cadera sin ensanchar también los dedos.
 const shoulder=100-82*span;
 const wrist=100-Math.max(99*hips,82*span);
 const slant=(wrist-shoulder+12*size)/202,dx=shoulder-18*size-168*slant;
 const hand=path('M-3 355L17 358L22 378L29 396Q30 407 23 400L17 391L16 409Q17 421 10 418Q6 425 1 420Q-7 420-7 410L-10 387Z',skin)+
  path('M14 374Q10 389 16 393L21 400L17 391L16 412L11 418Q18 386 10 381Z',dark,.14)+
  line('M-3 398L-2 418M4 401L5 420M11 403L11 417',dark,1.6,.38);
 const arm=path('M46 164Q18 156 7 191Q0 226 -2 267C-12 303-6 335-3 369L17 370Q29 328 30 277L48 206Z',skin)+
 path('M34 205L22 272Q25 311 9 370H17Q29 328 30 277L48 206Z',dark,.17)+
 line('M5 273Q14 280 23 277',dark,1.7,.18)+line('M3 294L2 334',ivory,4,.26);
 const cuff=length===2?'M-4 344Q6 350 22 348L19 370L-5 369Z':'M0 213L39 219L37 229L-2 222Z';
 const sleeve=length===2?'M60 151Q13 155 6 191L-4 269Q-15 301-7 324L-10 337L-4 353L23 355L31 347L27 336L35 293L35 274L48 228Z':'M58 151Q10 157 5 188L-3 219L39 228L54 191Z';
 const detail=length===2?path('M-4 268L13 253L5 269L25 282L1 276ZM29 302L13 337L25 330L5 349L24 348Z',dark,.12)+line('M10 203L1 258M1 281L-1 312',ivory,3,.18):line('M12 190L7 210',ivory,3,.25);
 return group('matrix('+size+' 0 '+slant+' 1 '+dx+' 0)',hand+arm+(!length?'':path(sleeve,c)+detail+
  path(cuff,c)+path(cuff,dark,.19)+(sport?line(length===2?'M21 179Q4 219 5 267L0 328':'M22 179L12 211',second,5):'')+line(length===2?'M-4 351L21 354':'M1 218L37 224',ivory,2,.48)));
}
function topLayer(i,c,a,waist,upper,id){
 const left=100-waist;
 const torso='M37 173H163Q173 203 '+(199-left)+' 278L'+(202-left)+' 306Q100 317 '+(left-2)+' 306L'+(left+1)+' 278Q27 203 37 173Z';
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
 return s+'<g mask="url(#'+cut+'bib)">'+upper+'</g>'
}
window.piqueFigure=(v,ctx)=>{
 const [build,tall,bottom,bc,ba,dress,dc,da,shoe,sc,sa,stock,tc]=v.slice(56);
 const {prefix,neck,upper,hood,back,face,pet,skin,base,accent,full}=ctx;
 const hex=PiqueLooks.hex;
 const [chest,hips,waist,arms]=types[build],h=heights[tall];
 const over=[1,2,3,4,11].includes(dress);
 const length=dress?(over||[8,13,14].includes(dress)?1:dress===9?2:0):
   [69,70,71,7].includes(v[13])?0:[0,4,5,12,13,14,16,17,18,19,20,21,22,23,24,32,35,36,39,42,44,46,48,49,56,57,58,66,68].includes(v[13])?1:2;
 const c=dress?(over?hex(da):hex(dc)):base;
 const shirt=dress?piqueDresses(dress,hex(dc),hex(da)):upper;
 const skinTop=path('M80 140L120 140Q164 151 177 166L155 218H45L23 166Q36 151 80 140Z',over?hex(da):skin);
 if(!full)return back+(!dress?hood:'')+neck+(dress?skinTop+shirt:shirt)+face+pet;
 const neckAt=140,dy=(1-h)*(730-neckAt),tallGroup='translate(0 '+(730*(1-h))+') scale(1 '+h+')';
 const hasLegs=dress?![2,13].includes(dress):[2,3,15,16,17,18,19,20,21,22].includes(bottom);
 const legs=tights(stock,hex(tc),skin,prefix);
 let lower=hasLegs?legs+group('translate(200 0) scale(-1 1)',legs.replaceAll(prefix+'hosiery',prefix+'sock')):pair(path('M42 640H66V700H42Z',skin));
 const feet=piqueFootwear(shoe,hex(sc),hex(sa),[2,3,4,7].includes(stock)&&hasLegs?hex(tc):skin);
 const pants=dress?'':piqueBottoms(bottom,hex(bc),hex(ba));
 lower+=hasLegs||[6,7].includes(bottom)?pants+feet:feet+pants;
 const span=dress?hips*.88+chest*.12:chest;
 const raglan=!dress&&[2,59].includes(v[13]);
 const shoulders=pair(arm(skin,raglan?accent:c,raglan?c:accent,arms,length,!dress&&v[13]===2,span,hips));
 let torso=across(hips,lower)+shoulders;
 if(dress){
  const under=over?path('M38 165H162Q168 223 157 299H43Q32 223 38 165Z',hex(da)):'';
  torso+=across(hips,skinTop+under)+neck+across(hips,shirt);
 }else{
  const hem=Math.min(71*hips/chest,Math.max(waist,54*hips/chest));
  torso+=across(chest,hood)+neck+across(chest,topLayer(v[13],base,accent,hem,shirt,prefix))
 }
 const floor='<ellipse cx="100" cy="727" rx="'+(85*hips)+'" ry="9" fill="#06071b" opacity=".35"/>';
 const rise=part=>group('translate(0 '+dy+')',part);
 const friend=group('translate('+((span-1)*50)+' 0)',pet);
 return floor+rise(back)+group(tallGroup,torso)+rise(face+friend)
};
})();
